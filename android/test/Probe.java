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
    @Override public void onCreate(Bundle bundle){super.onCreate(bundle);start();}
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
                // 30 seconds of digital silence. No music, network or microphone.
                int length=30*8000*2;
                ByteBuffer h=ByteBuffer.allocate(44).order(ByteOrder.LITTLE_ENDIAN);
                h.put("RIFF".getBytes()).putInt(length+36).put("WAVEfmt ".getBytes()).putInt(16);
                h.putShort((short)1).putShort((short)1).putInt(8000).putInt(16000).putShort((short)2).putShort((short)16);
                h.put("data".getBytes()).putInt(length);
                out.write(h.array());out.write(new byte[length]);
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
            int before=state.getInt("position");
            runOnMainSync(()->screen.moveTaskToBack(true));
            advance(null,0,1500);
            check(state.optBoolean("playing")&&state.optInt("position")>before+300,"Background playback");
            advance("stop",0,600);
            check(state.length()==0,"Playback stopped");
            JSONObject result=ExtensionInfo.inspect(ctx,getContext().getAssets().open("lrc.eapk"));
            notes.append(result).append("\n");
            check(result.getBoolean("supported"),"Exact LRCLIB file");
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
