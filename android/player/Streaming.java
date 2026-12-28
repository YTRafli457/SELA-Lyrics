package studio.rafli.sela.android;

import android.app.Activity;
import android.app.SearchManager;
import android.content.Intent;
import android.net.Uri;
import android.net.ConnectivityManager;
import android.net.NetworkCapabilities;
import android.media.AudioManager;
import android.provider.MediaStore;
import org.json.JSONObject;
import java.util.List;

// No code or endpoints from an extension. Only fixed packages, public Android
// playback requests, and freshly constructed HTTPS links to canonical pages.
final class Streaming {
    static final String SP="com.spotify.music",YT="com.google.android.apps.youtube.music";
    // Only a user-entered HTTPS file reference. No URL from a package, playlist,
    // notification or lyric can enter the decoder. Keep signed links out of storage.
    static Uri audio(String value) {
        if(value==null||value.length()>1800)throw new IllegalArgumentException();
        java.net.URI raw=java.net.URI.create(value.trim());
        String host=raw.getHost();
        if(!"https".equals(raw.getScheme())||host==null||!host.contains(".")||
            raw.getUserInfo()!=null||raw.getPort()!=-1||raw.getFragment()!=null||
            raw.getQuery()!=null||raw.getPath()==null||
            !raw.getPath().matches("(?i).+\\.(mp3|m4a|wav|ogg|opus|flac|aac)")||
            raw.getPath().matches("(?s).*\\p{Cntrl}.*")||
            host.matches("(?i)(.*\\.)?(youtube\\.com|youtu\\.be|spotify\\.com|soundcloud\\.com|localhost|local|internal)\\.?")||
            host.matches("[0-9.]+"))throw new IllegalArgumentException();
        return Uri.parse(raw.toASCIIString());
    }
    static String target(String key){
        if("spotify".equals(key))return SP;
        if("ytmusic".equals(key))return YT;
        throw new IllegalArgumentException();
    }
    static Uri link(String key,String text) {
        String app=target(key);
        Uri u=Uri.parse(text);
        if(!"https".equals(u.getScheme())||u.getUserInfo()!=null||u.getPort()!=-1||text.length()>1600)
            throw new IllegalArgumentException();
        String host=u.getEncodedAuthority();
        List<String> parts=u.getPathSegments();
        if(SP.equals(app)){
            if(!"open.spotify.com".equals(host))throw new IllegalArgumentException();
            int i=parts.size()==3&&parts.get(0).matches("intl-[a-zA-Z]{2,4}")?1:0;
            if(parts.size()==i+2&&parts.get(i).matches("track|album|playlist|artist|episode|show")
               &&parts.get(i+1).matches("[A-Za-z0-9]{22}"))
                return Uri.parse("https://open.spotify.com/"+parts.get(i)+"/"+parts.get(i+1));
        }else{
            String video=null,list=null;
            if("youtu.be".equals(host)&&parts.size()==1)video=parts.get(0);
            else if("music.youtube.com".equals(host)||"www.youtube.com".equals(host)||"youtube.com".equals(host)){
                if("/watch".equals(u.getPath()))video=u.getQueryParameter("v");
                if("/playlist".equals(u.getPath()))list=u.getQueryParameter("list");
            }
            if(video!=null&&video.matches("[a-zA-Z0-9_-]{11}"))
                return Uri.parse("https://music.youtube.com/watch?v="+video);
            if(list!=null&&list.matches("[a-zA-Z0-9_-]{8,100}"))
                return Uri.parse("https://music.youtube.com/playlist?list="+list);
        }
        throw new IllegalArgumentException();
    }
    static Intent request(String key,String mode,String term){
        String pkg=target(key);
        String q=term==null?"":term.trim();
        if(q.isEmpty()||q.matches("(?s).*\\p{Cntrl}.*"))throw new IllegalArgumentException();
        if("link".equals(mode))return new Intent(Intent.ACTION_VIEW,link(key,q)).setPackage(pkg);
        if(q.length()>180||q.contains("://"))throw new IllegalArgumentException();
        if("play".equals(mode))return new Intent(MediaStore.INTENT_ACTION_MEDIA_PLAY_FROM_SEARCH)
            .setPackage(pkg).putExtra(SearchManager.QUERY,q).putExtra(MediaStore.EXTRA_MEDIA_FOCUS,"vnd.android.cursor.item/*");
        if(!"search".equals(mode))throw new IllegalArgumentException();
        Uri url=SP.equals(pkg)?Uri.parse("https://open.spotify.com/search").buildUpon().appendPath(q).build()
            :Uri.parse("https://music.youtube.com/search").buildUpon().appendQueryParameter("q",q).build();
        return new Intent(Intent.ACTION_VIEW,url).setPackage(pkg);
    }
    static JSONObject inspect(Activity activity,SessionSource source,String key) throws Exception {
        String pkg=target(key);
        JSONObject state=new JSONObject().put("provider",key);
        try{
            state.put("installed",activity.getPackageManager().getApplicationInfo(pkg,0).enabled);
        }catch(android.content.pm.PackageManager.NameNotFoundException e){state.put("installed",false);}
        try{
            ConnectivityManager cm=activity.getSystemService(ConnectivityManager.class);
            android.net.Network net=cm.getActiveNetwork();
            NetworkCapabilities caps=net==null?null:cm.getNetworkCapabilities(net);
            String type=caps==null?"offline":caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)?"wifi":
                caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR)?"cellular":"other";
            state.put("network",type).put("validated",caps!=null&&caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED));
        }catch(RuntimeException ignored){}
        AudioManager am=activity.getSystemService(AudioManager.class);
        state.put("volume",am.getStreamVolume(AudioManager.STREAM_MUSIC))
            .put("maxVolume",am.getStreamMaxVolume(AudioManager.STREAM_MUSIC))
            .put("muted",am.isStreamMute(AudioManager.STREAM_MUSIC));
        source.inspect(pkg,state);
        return state;
    }
    private static boolean launch(Activity activity,Intent request){
        try{activity.startActivity(request);return true;}catch(RuntimeException e){return false;}
    }
    static JSONObject open(Activity activity,SessionSource source,String key,String mode,String term) throws Exception {
        String pkg=target(key);
        if("app".equals(mode)){
            Intent open=activity.getPackageManager().getLaunchIntentForPackage(pkg);
            if(open==null||!launch(activity,open))throw new IllegalStateException();
            return result(key,"app");
        }
        // A manual retry through Android can recover from a session which advertises
        // playFromSearch / playFromUri but ignores the call. Never retry on a timer.
        boolean direct="intent".equals(mode)||"openLink".equals(mode);
        if(direct)mode="intent".equals(mode)?"play":"link";
        Intent action=request(key,mode,term);
        if(!direct&&("play".equals(mode)||"link".equals(mode))&&source.playMatch(action))
            return result(key,"session");
        String route=mode;
        if(!launch(activity,action)){
            if("play".equals(mode)){
                route="search";action=request(key,"search",term);
                if(launch(activity,action))return result(key,route);
            }
            route="web";
            if(!launch(activity,new Intent(Intent.ACTION_VIEW,action.getData())))throw new IllegalStateException();
        }
        return result(key,route);
    }
    static JSONObject result(String key,String route) throws Exception{
        return new JSONObject().put("provider",key).put("route",route).put("pkg",target(key));
    }
}
