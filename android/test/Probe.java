package studio.rafli.sela.android;

import android.app.*;
import android.content.*;
import android.net.Uri;
import android.os.Bundle;
import android.graphics.Bitmap;
import android.provider.MediaStore;
import android.webkit.WebView;
import android.view.ViewGroup;
import java.io.*;
import java.nio.*;
import java.util.concurrent.*;
import org.json.*;

public final class Probe extends Instrumentation {
    private Context ctx;
    private Activity screen;
    private JSONObject state;
    private final StringBuilder notes=new StringBuilder();
    private String revision;
    @Override public void onCreate(Bundle bundle){super.onCreate(bundle);revision=bundle.getString("revision");start();}
    private void check(boolean ok,String msg){
        if(!ok)throw new AssertionError(msg+" "+state);
        notes.append(msg).append(" OK\n");
    }
    private Uri file(String title,boolean audio) throws Exception {
        ContentValues info=new ContentValues();
        info.put("_display_name",title+(audio?".wav":".lrc"));
        info.put("mime_type",audio?"audio/wav":"text/plain");
        Uri uri=ctx.getContentResolver().insert(audio?MediaStore.Audio.Media.EXTERNAL_CONTENT_URI:MediaStore.Downloads.EXTERNAL_CONTENT_URI,info);
        try(OutputStream out=ctx.getContentResolver().openOutputStream(uri)){
            if(audio){
                // 30 seconds of a low-level synthetic diagnostic signal.
                int length=30*8000*2;
                ByteBuffer h=ByteBuffer.allocate(44).order(ByteOrder.LITTLE_ENDIAN);
                h.put("RIFF".getBytes()).putInt(length+36).put("WAVEfmt ".getBytes()).putInt(16);
                h.putShort((short)1).putShort((short)1).putInt(8000).putInt(16000).putShort((short)2).putShort((short)16);
                h.put("data".getBytes()).putInt(length);
                out.write(h.array());
                ByteBuffer samples=ByteBuffer.allocate(length).order(ByteOrder.LITTLE_ENDIAN);
                for(int i=0;i<length/2;i++)samples.putShort((short)(2100*Math.sin(2*Math.PI*i*440/8000)));
                out.write(samples.array());
            }else out.write("[00:00.00]Langit mulai ungu\n[00:05.00]Lampu kota menyala\n[00:15.00]Tes posisi".getBytes("UTF-8"));
        }
        return uri;
    }
    private void advance(String cmd,int value,long time) throws Exception {
        if(cmd!=null)runOnMainSync(()->{if(Playback.current!=null)Playback.current.command(cmd,value);});
        Thread.sleep(time);
        runOnMainSync(()->{
            try{state=Playback.current==null?new JSONObject():Playback.current.snapshot();}
            catch(Exception e){throw new RuntimeException(e);}
        });
    }
    private String js(String script) throws Exception{
        CompletableFuture<String> result=new CompletableFuture<>();
        runOnMainSync(()->{
            ViewGroup root=screen.findViewById(android.R.id.content);
            WebView view=(WebView)((ViewGroup)root.getChildAt(0)).getChildAt(0);
            view.evaluateJavascript(script,value->result.complete(value));
        });
        return result.get(5,TimeUnit.SECONDS);
    }
    private boolean until(String expression,int retries) throws Exception{
        for(int i=0;i<retries;i++){
            if("true".equals(js(expression)))return true;
            Thread.sleep(200);
        }
        return false;
    }
    private void snap(String name) throws Exception{
        Bitmap photo=getUiAutomation().takeScreenshot();
        try(FileOutputStream out=new FileOutputStream(new File(ctx.getExternalFilesDir(null),name+".png"))){
            photo.compress(Bitmap.CompressFormat.PNG,95,out);
        }
        photo.recycle();
    }
    @Override public void onStart(){
        Bundle status=new Bundle();int code=Activity.RESULT_CANCELED;
        try{
            ctx=getTargetContext();
            Catalog cat=Catalog.get(ctx);
            Uri first=file("Langit",true),second=file("Malam",true),lrc=file("Langit",false);
            check(cat.add(new Catalog.Entry(first,first,"Rafli Studio - Langit.wav",lrc)),"Read WAV");
            check(cat.add(new Catalog.Entry(second,second,"Rafli Studio - Malam.wav",null)),"Second WAV");
            check(!cat.add(new Catalog.Entry(first,first,"Dup.wav",null)),"Duplicate blocked");
            cat.save();
            JSONArray all=cat.all();
            check(all.length()==2&&!all.toString().contains("content://"),"Only public metadata");
            String id=all.getJSONObject(0).getString("id"),other=all.getJSONObject(1).getString("id");
            screen=startActivitySync(new Intent(ctx,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            Thread.sleep(6500);
            check("true".equals(js("track?.app==='studio.rafli.fixture' && !$('remoteKeys').hidden")),"External session actions");
            snap("remote");
            CompletableFuture<Boolean> match=new CompletableFuture<>();
            runOnMainSync(()->{
                SessionSource source=new SessionSource(screen);
                Intent request=Streaming.request("spotify","play","SELA fixture");
                boolean rejected=!source.playMatch(request);
                match.complete(rejected&&source.playMatch(request.setPackage("studio.rafli.fixture")));
                source.close();
            });
            check(match.get(4,TimeUnit.SECONDS),"Route search only to selected app");
            Thread.sleep(1650);
            check("true".equals(js("track.position>33000 && track.playing")),"Session play from search");
            // Bind only this in-memory test observer to the CI player. Keep the
            // provider package allowlist and actual Android permissions unchanged.
            js("window.trial=Handoff.begin('spotify','session',null,'SELA fixture',Date.now());trial.pkg='studio.rafli.fixture';Handoff.observe(trial,track,{},Date.now())");
            check(until("Handoff.observe(trial,track,{},Date.now())==='progress'",13),"Progress from Android session clock in WebView");
            CompletableFuture<Boolean> linked=new CompletableFuture<>();
            runOnMainSync(()->{
                SessionSource source=new SessionSource(screen);
                Intent request=Streaming.request("ytmusic","link","https://youtu.be/abcdefghijk");
                linked.complete(!source.playMatch(request)&&source.playMatch(request.setPackage("studio.rafli.fixture")));
                source.close();
            });
            check(linked.get(4,TimeUnit.SECONDS),"Session link dispatch to selected player only");
            Thread.sleep(1700);
            check("true".equals(js("track.position>55000 && track.playing")),"Session play from URI");
            for(String cmd:new String[]{"pause","seek","next","prev","play"}){
                js("Sela.remote(track.generation,'"+cmd+"',23000)");
                long expected=cmd.equals("pause")?16000:cmd.equals("seek")?23000:cmd.equals("next")?44000:4000;
                String condition="play".equals(cmd)?"track.playing":"!track.playing && track.position==="+expected;
                boolean passed=false;
                for(int i=0;i<10&&!passed;i++){Thread.sleep(300);passed="true".equals(js(condition));}
                check(passed,"Remote "+cmd);
            }
            Thread.sleep(1100);
            js("Sela.remote(track.generation,'pause',0)");
            Thread.sleep(900);
            check("true".equals(js("!track.playing")),"Fixture paused for local tests");
            check("true".equals(js("JSON.parse(Sela.inspectPlayer('spotify')).access && JSON.parse(Sela.inspectPlayer('ytmusic')).maxVolume>0")),"Native access and volume diagnostics");
            js("$('goHome').click();document.querySelector('[data-page=plugin]').click();document.querySelector('[aria-label=\"Tes suara\"]').click();document.querySelector('[aria-label=\"Putar nada uji\"]').click()");
            Thread.sleep(2800);
            snap("sound");
            check("true".equals(js("document.getElementById('toneResult')?.textContent.includes('Waktu audio maju')")),"On-device AudioTrack tone via UI");
            js("document.querySelector('#popCard .action').click();document.querySelector('[data-page=home]').click()");
            Thread.sleep(600);
            snap("library");
            check("2".equals(js("document.querySelectorAll('#hub .songRow').length")),"WebView library");
            js("document.querySelectorAll('#hub .songRow .item')[1].click()");
            advance(null,0,3000);
            check(id.equals(state.optString("localId"))&&state.optBoolean("playing")&&state.optInt("position")>100,"Playing from library");
            snap("playing");
            check("true".equals(js("origin==='local' && lines.length===3 && !$('transport').hidden")),"Attached LRC");
            advance("pause",0,450);
            int at=state.getInt("position");
            advance(null,0,400);
            check(!state.getBoolean("playing")&&Math.abs(state.getInt("position")-at)<120,"Pause");
            advance("seek",8700,1000);
            check(Math.abs(state.getInt("position")-8700)<500,"Seek");
            advance("play",0,900);
            check(state.getInt("position")>9000,"Resume");
            advance("next",0,1500);
            check(other.equals(state.optString("localId"))&&state.optBoolean("playing"),"Queue next");
            advance("prev",0,1200);
            check(id.equals(state.optString("localId")),"Previous");
            advance("shuffle",0,60);advance("repeat",0,60);advance("sleep",15,60);
            check(state.optBoolean("shuffle")&&state.optInt("repeat")==1&&state.optLong("sleep")>850000,"Shuffle repeat timer");
            advance("stop",0,450);
            check(Streaming.request("spotify","play","Langit & Malam").getPackage().equals(Streaming.SP),"Spotify intent");
            check(Streaming.request("ytmusic","search","A & B").getData().getQueryParameter("q").equals("A & B"),"Music search");
            check(Streaming.link("spotify","https://open.spotify.com/track/1234567890123456789012?si=demo")
                .toString().equals("https://open.spotify.com/track/1234567890123456789012"),"Spotify link without tracking");
            check(Streaming.link("ytmusic","https://youtu.be/abcdefghijk").getHost().equals("music.youtube.com"),"YouTube Music link");
            boolean mismatch=false;
            try{Streaming.link("spotify","https://open.spotify.com.example.org/track/1234567890123456789012");}
            catch(IllegalArgumentException expected){mismatch=true;}
            check(mismatch,"Wrong link rejected");
            for(String url:new String[]{"http://example.org/a.mp3","https://user@example.org/a.mp3",
                "https://open.spotify.com/a.mp3","https://example.org/a.mp3?token=private","file:///a.mp3"}){
                boolean refused=false;
                try{Streaming.audio(url);}catch(IllegalArgumentException e){refused=true;}
                check(refused,"Invalid personal URL rejected");
            }
            check(revision!=null&&revision.matches("[0-9a-f]{40}"),"Fixture revision");
            String url="https://raw.githubusercontent.com/YTRafli457/SELA-Lyrics/"+revision+"/android/test/check.wav";
            js("Sela.streamFile('"+url+"','Tes nada','Rafli Studio')");
            for(int attempt=0;attempt<40;attempt++){
                advance(null,0,400);
                if(state.optBoolean("stream")&&state.optBoolean("playing")&&state.optInt("position")>100)break;
            }
            check(state.optBoolean("stream")&&state.optBoolean("playing")&&state.optInt("duration")==6000,"HTTPS 440 Hz WAV playback");
            check(!cat.all().toString().contains("https://"),"Private stream location");
            check(until("track?.stream && track.playing && !track.loading && !track.buffering && track.position>=1000 && "+
                "$('hub').hidden && $('clock').textContent.endsWith(' / 0:06') && !$('clock').textContent.startsWith('0:00') && "+
                "!$('line').textContent.includes('Menyiapkan') && !$('source').textContent.includes('Menghubungkan') && "+
                "!document.querySelector('#transport .primaryPlay').disabled",17),"Stream WebView cleared loading and enabled controls");
            notes.append("WebView clock ").append(js("$('clock').textContent")).append("\n");
            Thread.sleep(300);
            snap("stream");
            int before=state.getInt("position");
            runOnMainSync(()->screen.moveTaskToBack(true));
            advance(null,0,1500);
            check(state.optBoolean("playing")&&state.optInt("position")>before+300,"Background playback");
            advance("stop",0,600);
            check(state.length()==0,"Playback stopped");
            JSONObject result=ExtensionInfo.inspect(ctx,getContext().getAssets().open("lrc.eapk"));
            notes.append(result).append("\n");
            check(result.getBoolean("supported"),"Exact LRCLIB file");
            for(String provider:new String[]{"spotify","ytmusic"}){
                JSONObject info=ExtensionInfo.inspect(ctx,getContext().getAssets().open(provider+".eapk"));
                notes.append(info).append("\n");
                check(info.optBoolean("supported")&&provider.equals(info.getString("adapter")),"Exact "+provider+" package");
            }
            boolean bad=false;
            try{ExtensionInfo.inspect(ctx,new ByteArrayInputStream(new byte[]{1,2,3}));}
            catch(IOException e){bad=true;}
            check(bad,"Invalid file rejected");
            check(cat.remove(id),"Remove entry");
            try(InputStream stream=ctx.getContentResolver().openInputStream(first)){
                check(stream!=null&&stream.read()=='R',"Original preserved");
            }
            code=Activity.RESULT_OK;notes.append("PLAYER_OK");
        }catch(Throwable t){notes.append(android.util.Log.getStackTraceString(t));}
        status.putString("stream","\n"+notes+"\n");finish(code,status);
    }
}
