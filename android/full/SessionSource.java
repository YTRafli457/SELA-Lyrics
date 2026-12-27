package studio.rafli.sela.android;

import android.app.Activity;
import android.app.NotificationManager;
import android.content.*;
import android.media.MediaMetadata;
import android.media.session.*;
import android.os.SystemClock;
import android.provider.Settings;
import org.json.JSONObject;

final class SessionSource {
    private final Activity activity;
    private final ComponentName access;
    private final MediaSessionManager sessions;

    SessionSource(Activity activity) {
        this.activity=activity;
        sessions=activity.getSystemService(MediaSessionManager.class);
        access=new ComponentName(activity,MediaAccess.class);
    }
    boolean broadcastOnly(){return false;}
    void settings(){
        try{activity.startActivity(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS));}
        catch(ActivityNotFoundException e){activity.startActivity(new Intent(Settings.ACTION_SETTINGS));}
    }
    private android.graphics.Bitmap art;
    android.graphics.Bitmap cover(){return art;}
    void close(){art=null;}
    private String text(MediaMetadata meta,String key) {
        CharSequence raw=meta.getText(key);
        if(raw==null)return "";
        return raw.subSequence(0,Math.min(raw.length(),256)).toString().trim();
    }
    JSONObject readSession() throws Exception {
        art=null;
        JSONObject data=new JSONObject();
        if(!activity.getSystemService(NotificationManager.class).isNotificationListenerAccessGranted(access))
            return data.put("access",false);
        data.put("access",true);
        int best=-1;
        for(MediaController c:sessions.getActiveSessions(access)){
            if(activity.getPackageName().equals(c.getPackageName()))continue;
            PlaybackState p=c.getPlaybackState();
            MediaMetadata m=c.getMetadata();
            if(p==null||m==null)continue;
            boolean playing=p.getState()==PlaybackState.STATE_PLAYING;
            if(!playing&&p.getState()!=PlaybackState.STATE_PAUSED&&p.getState()!=PlaybackState.STATE_BUFFERING)continue;
            String title=text(m,MediaMetadata.METADATA_KEY_TITLE);
            if(title.isEmpty())title=text(m,MediaMetadata.METADATA_KEY_DISPLAY_TITLE);
            int score=SessionClock.priority(c.getPackageName(),playing);
            if(title.isEmpty()||score<=best)continue;
            best=score;
            String artist=text(m,MediaMetadata.METADATA_KEY_ARTIST);
            if(artist.isEmpty())artist=text(m,MediaMetadata.METADATA_KEY_ALBUM_ARTIST);
            if(artist.isEmpty())artist=text(m,MediaMetadata.METADATA_KEY_DISPLAY_SUBTITLE);
            long duration=m.getLong(MediaMetadata.METADATA_KEY_DURATION);
            float speed=playing?p.getPlaybackSpeed():0;
            art=m.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART);
            if(art==null)art=m.getBitmap(MediaMetadata.METADATA_KEY_ART);
            if(art==null)art=m.getBitmap(MediaMetadata.METADATA_KEY_DISPLAY_ICON);
            String id=Artwork.trackId(text(m,MediaMetadata.METADATA_KEY_MEDIA_ID));
            data.put("trackId",id).put("hasCover",art!=null);
            data.put("app",c.getPackageName()).put("title",title).put("artist",artist)
                .put("album",text(m,MediaMetadata.METADATA_KEY_ALBUM)).put("playing",playing)
                .put("duration",Math.max(0,duration)).put("speed",speed)
                .put("position",SessionClock.position(p.getPosition(),p.getLastPositionUpdateTime(),
                    SystemClock.elapsedRealtime(),speed,duration));
        }
        return data;
    }

}
