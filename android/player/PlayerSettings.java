package studio.rafli.sela.android;

import android.content.*;
import android.net.ConnectivityManager;
import org.json.*;
import java.util.*;

final class PlayerSettings {
    private final SharedPreferences prefs;
    final int speed, bass, pitch;
    final boolean linkPitch, remember, stopOnExit, skipSilence, extraBuffer, autoRadio;
    final String quality, wifi;

    PlayerSettings(Context ctx) {
        prefs=ctx.getSharedPreferences("player_settings",Context.MODE_PRIVATE);
        speed=prefs.getInt("speed",100);
        bass=prefs.getInt("bass",0);
        pitch=prefs.getInt("pitch",0);
        linkPitch=prefs.getBoolean("linkPitch",false);
        remember=prefs.getBoolean("remember",true);
        stopOnExit=prefs.getBoolean("stopOnExit",false);
        skipSilence=prefs.getBoolean("skipSilence",false);
        extraBuffer=prefs.getBoolean("extraBuffer",false);
        autoRadio=prefs.getBoolean("autoRadio",false);
        quality=prefs.getString("quality","auto");
        wifi=prefs.getString("wifi","off");
    }
    float rate(){return speed/100f;}
    float tone(){return linkPitch?rate():(float)Math.pow(2,pitch/12.0);}
    String target(Context c){
        try{
            if(!wifi.equals("off")&&!c.getSystemService(ConnectivityManager.class).isActiveNetworkMetered())return wifi;
        }catch(RuntimeException ignored){}
        return quality;
    }
    String json(){
        try{return new JSONObject().put("speed",speed).put("bass",bass).put("pitch",pitch)
            .put("linkPitch",linkPitch).put("remember",remember).put("stopOnExit",stopOnExit)
            .put("skipSilence",skipSilence).put("extraBuffer",extraBuffer).put("autoRadio",autoRadio)
            .put("quality",quality).put("wifi",wifi).toString();}
        catch(JSONException e){return "{}";}
    }
    void update(String key,String value){
        if(key==null||value==null)return;
        SharedPreferences.Editor e=prefs.edit();
        switch(key){
            case "speed":case "bass":case "pitch":
                int n;
                try{n=Integer.parseInt(value);}catch(NumberFormatException bad){return;}
                int lo="speed".equals(key)?50:"pitch".equals(key)?-12:0;
                int hi="speed".equals(key)?200:"pitch".equals(key)?12:100;
                e.putInt(key,Math.min(hi,Math.max(lo,n)));break;
            case "linkPitch":case "remember":case "stopOnExit":case "skipSilence":case "extraBuffer":case "autoRadio":
                e.putBoolean(key,"true".equals(value));break;
            case "wifi":case "quality":
                if(!Arrays.asList("low","medium","high","auto").contains(value)&&!("wifi".equals(key)&&"off".equals(value)))return;
                e.putString(key,value);break;
            case "resetAudio":e.remove("speed").remove("pitch").remove("bass").remove("linkPitch");break;
            default:return;
        }
        e.apply();
    }
}
