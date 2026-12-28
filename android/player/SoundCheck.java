package studio.rafli.sela.android;

import android.media.*;
import android.os.Handler;

// Explicit, short local media check. No recording, focus takeover, network, volume
// adjustment or routing changes. The output clock cannot tell us what a person hears.
final class SoundCheck {
    private AudioTrack track;
    private final Handler handler;
    private final java.util.function.Consumer<String> report;
    private final Runnable finish=this::complete;
    private void complete(){
        boolean advanced=false;
        try{advanced=track!=null&&track.getPlaybackHeadPosition()>8000;}
        catch(RuntimeException ignored){}
        close();
        report.accept(advanced?"advanced":"stopped");
    }
    SoundCheck(Handler handler,java.util.function.Consumer<String> report){
        this.handler=handler;this.report=report;
    }
    void close(){
        handler.removeCallbacks(finish);
        if(track!=null){track.release();track=null;}
    }
    void start(){
        if(track!=null)return;
        int rate=16000;
        short[] samples=new short[rate*2];
        for(int i=0;i<samples.length;i++){
            double edge=Math.min(1.0,Math.min(i,samples.length-1-i)/800.0);
            samples[i]=(short)(2100*edge*Math.sin(2*Math.PI*440*i/rate));
        }
        try{
            track=new AudioTrack.Builder()
                .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build())
                .setAudioFormat(new AudioFormat.Builder().setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                    .setSampleRate(rate).setEncoding(AudioFormat.ENCODING_PCM_16BIT).build())
                .setTransferMode(AudioTrack.MODE_STATIC).setBufferSizeInBytes(samples.length*2).build();
            if(track.write(samples,0,samples.length)!=samples.length)throw new IllegalStateException();
            track.play();
            report.accept("started");
            handler.postDelayed(finish,2150);
        }catch(RuntimeException err){close();report.accept("stopped");}
    }
}
