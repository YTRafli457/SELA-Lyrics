package studio.rafli.sela.android;

import android.app.Activity;
import android.content.*;
import android.os.*;
import org.json.JSONObject;

// Spotify's optional Device Broadcast Status. No notification service, no media
// session privileges. Discard malformed input and never accept a URL or command.
final class SessionSource extends BroadcastReceiver {
    private static final String PLAYER="com.spotify.music";
    private static final String META=PLAYER+".metadatachanged", STATE=PLAYER+".playbackstatechanged";
    private final Activity activity;
    private final SpotifyClock clock=new SpotifyClock();
    private boolean registered;
    private String trackId="";

    SessionSource(Activity activity){
        this.activity=activity;
        IntentFilter filter=new IntentFilter(META);
        filter.addAction(STATE);
        try{
            if(Build.VERSION.SDK_INT>=33)activity.registerReceiver(this,filter,Context.RECEIVER_EXPORTED);
            else activity.registerReceiver(this,filter);
            registered=true;
        }catch(SecurityException ignored){} // The LRC timer does not require a broadcast.
    }
    boolean broadcastOnly(){return true;}
    void settings(){}
    void prefer(String pkg){}
    void inspect(String pkg,JSONObject state) throws org.json.JSONException {state.put("mode","broadcast");}
    boolean playMatch(Intent intent){return false;}
    boolean command(int generation,String cmd,int value){return false;}
    android.graphics.Bitmap cover(){return null;}
    void close(){if(registered)activity.unregisterReceiver(this);}

    private static String text(Intent i,String key){
        String s=i.getStringExtra(key);
        return s==null?"":s.substring(0,Math.min(s.length(),256)).trim();
    }
    private static long number(Bundle b,String key,long fallback){
        Object n=b.get(key);
        return n instanceof Integer || n instanceof Long ? ((Number)n).longValue() : fallback;
    }
    @Override public void onReceive(Context c,Intent i){
        try{
            if(Build.VERSION.SDK_INT>=34){
                String sender=getSentFromPackage();
                if(sender!=null && !PLAYER.equals(sender))return;
            }
            Bundle b=i.getExtras();
            if(b==null)return;
            long wall=System.currentTimeMillis(),now=SystemClock.elapsedRealtime();
            long sent=number(b,"timeSent",isInitialStickyBroadcast()?0:wall);
            if(META.equals(i.getAction())){
                if(clock.metadata(text(i,"track"),text(i,"artist"),text(i,"album"),number(b,"length",0),sent,wall,now))
                    trackId=Artwork.trackId(text(i,"id"));
            }else if(STATE.equals(i.getAction()) && b.get("playing") instanceof Boolean){
                clock.state(i.getBooleanExtra("playing",false),number(b,"playbackPosition",-1),sent,wall,now);
            }
        }catch(RuntimeException ignored){} // Bad extras must not crash the activity.
    }
    JSONObject readSession() throws Exception {
        JSONObject result=new JSONObject().put("access",true);
        long now=SystemClock.elapsedRealtime();
        if(!clock.available(System.currentTimeMillis()))return result;
        return result.put("app",PLAYER).put("trackId",trackId).put("title",clock.title).put("artist",clock.artist)
            .put("album",clock.album).put("duration",clock.duration).put("position",clock.at(now))
            .put("playing",clock.running(now)).put("speed",1);
    }
}
