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
    private MediaController selected;
    private int revision;
    private String preferred="";
    private String currentItem="";
    void prefer(String pkg){preferred=pkg;}
    // Prefer a capable session in the chosen app. Otherwise let Android
    // deliver the search intent or open that service's search page.
    boolean playMatch(Intent intent){
        if(!android.provider.MediaStore.INTENT_ACTION_MEDIA_PLAY_FROM_SEARCH.equals(intent.getAction()))return false;
        String query=intent.getStringExtra(android.app.SearchManager.QUERY);
        if(query==null||query.trim().isEmpty())return false;
        try{
            if(!activity.getSystemService(NotificationManager.class).isNotificationListenerAccessGranted(access))return false;
            for(MediaController c:sessions.getActiveSessions(access)){
                if(!c.getPackageName().equals(intent.getPackage()))continue;
                PlaybackState s=c.getPlaybackState();
                if(s!=null&&(s.getActions()&PlaybackState.ACTION_PLAY_FROM_SEARCH)!=0){
                    c.getTransportControls().playFromSearch(query,null);
                    return true;
                }
            }
        }catch(RuntimeException ignored){}
        return false;
    }
    // Reject stale controls when an external player/track changed after the last WebView update.
    boolean command(int generation,String cmd,int value){
        if(generation!=revision||selected==null||cmd==null)return false;
        try{
            if(!activity.getSystemService(NotificationManager.class).isNotificationListenerAccessGranted(access))return false;
            PlaybackState state=selected.getPlaybackState();
            if(state==null)return false;
            MediaMetadata m=selected.getMetadata();
            if(m==null||!currentItem.equals(item(m)))return false;
            long a=state.getActions();
            MediaController.TransportControls t=selected.getTransportControls();
            switch(cmd){
                case "play":
                    if((a&(PlaybackState.ACTION_PLAY|PlaybackState.ACTION_PLAY_PAUSE))==0)return false;
                    t.play();return true;
                case "pause":
                    if((a&(PlaybackState.ACTION_PAUSE|PlaybackState.ACTION_PLAY_PAUSE))==0)return false;
                    t.pause();return true;
                case "next":
                    if((a&PlaybackState.ACTION_SKIP_TO_NEXT)==0)return false;
                    t.skipToNext();return true;
                case "prev":
                    if((a&PlaybackState.ACTION_SKIP_TO_PREVIOUS)==0)return false;
                    t.skipToPrevious();return true;
                case "seek":
                    if((a&PlaybackState.ACTION_SEEK_TO)==0||value<0||value>m.getLong(MediaMetadata.METADATA_KEY_DURATION))return false;
                    t.seekTo(value);return true;
            }
        }catch(RuntimeException ignored){}
        return false;
    }
    private String item(MediaMetadata m){
        return text(m,MediaMetadata.METADATA_KEY_MEDIA_ID)+"|"+text(m,MediaMetadata.METADATA_KEY_TITLE)
            +"|"+text(m,MediaMetadata.METADATA_KEY_DISPLAY_TITLE)+"|"+text(m,MediaMetadata.METADATA_KEY_ARTIST);
    }
    private android.graphics.Bitmap art;
    android.graphics.Bitmap cover(){return art;}
    void close(){art=null;selected=null;}
    private String text(MediaMetadata meta,String key) {
        CharSequence raw=meta.getText(key);
        if(raw==null)return "";
        return raw.subSequence(0,Math.min(raw.length(),256)).toString().trim();
    }
    JSONObject readSession() throws Exception {
        art=null;
        MediaController previous=selected;
        selected=null;
        String oldItem=currentItem;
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
            int score=SessionClock.priority(c.getPackageName(),playing)+(playing?2:0)+(c.getPackageName().equals(preferred)?2:0);
            if(title.isEmpty()||score<=best)continue;
            best=score;
            selected=c;currentItem=item(m);
            long a=p.getActions();
            data.put("remote",new JSONObject()
                .put("toggle",(a&(PlaybackState.ACTION_PLAY_PAUSE|(playing?PlaybackState.ACTION_PAUSE:PlaybackState.ACTION_PLAY)))!=0)
                .put("seek",(a&PlaybackState.ACTION_SEEK_TO)!=0)
                .put("next",(a&PlaybackState.ACTION_SKIP_TO_NEXT)!=0)
                .put("prev",(a&PlaybackState.ACTION_SKIP_TO_PREVIOUS)!=0));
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
        if(selected!=null){
            if(previous==null||!previous.getSessionToken().equals(selected.getSessionToken())||!oldItem.equals(currentItem))revision++;
            data.put("generation",revision);
        }
        return data;
    }

}
