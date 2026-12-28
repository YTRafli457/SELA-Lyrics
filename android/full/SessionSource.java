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
    private long preferredUntil;
    void prefer(String pkg){preferred=pkg;preferredUntil=SystemClock.elapsedRealtime()+90000;}
    private boolean allowed(){
        return activity.getSystemService(NotificationManager.class).isNotificationListenerAccessGranted(access);
    }
    private static String status(PlaybackState p){
        if(p==null)return "none";
        switch(p.getState()){
            case PlaybackState.STATE_PLAYING:return "playing";
            case PlaybackState.STATE_BUFFERING:
            case PlaybackState.STATE_CONNECTING:return "buffering";
            case PlaybackState.STATE_ERROR:return "error";
            case PlaybackState.STATE_PAUSED:return "paused";
            default:return "stopped";
        }
    }
    // Also report sessions that have not published title/artist yet. They cannot
    // drive timed lyrics, but distinguish buffering from a missing connection.
    void inspect(String pkg,JSONObject out) throws org.json.JSONException {
        out.put("mode","session").put("access",allowed());
        if(!out.optBoolean("access"))return;
        int best=-1;
        try{
            for(MediaController c:sessions.getActiveSessions(access)){
                if(!pkg.equals(c.getPackageName()))continue;
                PlaybackState p=c.getPlaybackState();
                String state=status(p);
                int score="playing".equals(state)?4:"buffering".equals(state)?3:"paused".equals(state)?2:1;
                if(score<=best)continue;
                best=score;
                MediaController.PlaybackInfo info=c.getPlaybackInfo();
                out.put("state",state).put("external",info!=null&&info.getPlaybackType()==MediaController.PlaybackInfo.PLAYBACK_TYPE_REMOTE);
            }
        }catch(SecurityException refused){out.put("access",false);}
    }
    // Prefer a capable session in the chosen app. Otherwise let Android
    // deliver the search intent or open that service's search page.
    boolean playMatch(Intent intent){
        String query=intent.getStringExtra(android.app.SearchManager.QUERY);
        boolean search=android.provider.MediaStore.INTENT_ACTION_MEDIA_PLAY_FROM_SEARCH.equals(intent.getAction());
        android.net.Uri uri=intent.getData();
        if(search){
            if(query==null||query.trim().isEmpty())return false;
        }else if(!Intent.ACTION_VIEW.equals(intent.getAction())||uri==null||!"https".equals(uri.getScheme()))return false;
        try{
            if(!allowed())return false;
            for(MediaController c:sessions.getActiveSessions(access)){
                if(!c.getPackageName().equals(intent.getPackage()))continue;
                PlaybackState s=c.getPlaybackState();
                if(s==null)continue;
                MediaMetadata m=c.getMetadata();
                if(m!=null&&s.getState()==PlaybackState.STATE_PAUSED){
                    String id=Artwork.trackId(text(m,MediaMetadata.METADATA_KEY_MEDIA_ID));
                    String title=text(m,MediaMetadata.METADATA_KEY_TITLE);
                    String artist=text(m,MediaMetadata.METADATA_KEY_ARTIST);
                    boolean same=search?query.equalsIgnoreCase(title)||query.equalsIgnoreCase(title+" "+artist)
                        :!id.isEmpty()&&Artwork.link(id).equals(uri.toString());
                    if(same&&transport(c,s,true))return true;
                }
                if(search&&(s.getActions()&PlaybackState.ACTION_PLAY_FROM_SEARCH)!=0){
                    c.getTransportControls().playFromSearch(query,intent.getExtras());
                    return true;
                }
                if(!search&&(s.getActions()&PlaybackState.ACTION_PLAY_FROM_URI)!=0){
                    c.getTransportControls().playFromUri(uri,null);
                    return true;
                }
            }
        }catch(RuntimeException ignored){}
        return false;
    }
    private static boolean transport(MediaController c,PlaybackState state,boolean play){
        long a=state.getActions();
        if((a&(play?PlaybackState.ACTION_PLAY:PlaybackState.ACTION_PAUSE))!=0){
            if(play)c.getTransportControls().play();else c.getTransportControls().pause();
            return true;
        }
        if((a&PlaybackState.ACTION_PLAY_PAUSE)==0||
           state.getState()!=(play?PlaybackState.STATE_PAUSED:PlaybackState.STATE_PLAYING))return false;
        int key=android.view.KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE;
        boolean down=c.dispatchMediaButtonEvent(new android.view.KeyEvent(android.view.KeyEvent.ACTION_DOWN,key));
        boolean up=c.dispatchMediaButtonEvent(new android.view.KeyEvent(android.view.KeyEvent.ACTION_UP,key));
        return down&&up;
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
                case "play":return transport(selected,state,true);
                case "pause":return transport(selected,state,false);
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
            boolean buffering="buffering".equals(status(p));
            if(!playing&&!buffering&&p.getState()!=PlaybackState.STATE_PAUSED)continue;
            String title=text(m,MediaMetadata.METADATA_KEY_TITLE);
            if(title.isEmpty())title=text(m,MediaMetadata.METADATA_KEY_DISPLAY_TITLE);
            boolean requested=c.getPackageName().equals(preferred)&&SystemClock.elapsedRealtime()<preferredUntil;
            int score=SessionClock.priority(c.getPackageName(),playing)+(playing?3:0)+(requested?2:0);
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
            data.put("trackId",id).put("hasCover",art!=null).put("buffering",buffering)
                .put("reportedPosition",p.getPosition()).put("reportedAt",p.getLastPositionUpdateTime());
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
