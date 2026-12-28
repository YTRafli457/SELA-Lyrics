package studio.rafli.fixture;

import android.app.Activity;
import android.os.Bundle;
import android.media.*;
import android.media.audiofx.Visualizer;
import android.os.Handler;
import android.util.Log;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;

// Only the emulator installs this package. No files or real music are captured.
// Measure the signal level on this app's own 440 Hz test track, never session 0.
public class FakePlayer extends Activity {
    private MediaSession session;
    private AudioTrack tone;
    private Visualizer meter;
    private final Handler clock=new Handler(android.os.Looper.getMainLooper());
    private void createTone(){
        int rate=48000;
        short[] pcm=new short[rate];
        for(int i=0;i<rate;i++)pcm[i]=(short)(2100*Math.sin(2*Math.PI*i*440/rate));
        tone=new AudioTrack.Builder()
            .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build())
            .setAudioFormat(new AudioFormat.Builder().setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                .setSampleRate(rate).setEncoding(AudioFormat.ENCODING_PCM_16BIT).build())
            .setTransferMode(AudioTrack.MODE_STATIC).setBufferSizeInBytes(rate*2).build();
        if(tone.write(pcm,0,rate)!=rate||tone.setLoopPoints(0,rate,-1)!=AudioTrack.SUCCESS)
            throw new IllegalStateException("Tone initialization failed");
        if(tone.getAudioSessionId()<=0)throw new IllegalStateException("Missing session");
        try{
            meter=new Visualizer(tone.getAudioSessionId());
            int mode=meter.setMeasurementMode(Visualizer.MEASUREMENT_MODE_PEAK_RMS);
            int enabled=meter.setEnabled(true);
            Log.i("SelaProbe","Fixture session "+tone.getAudioSessionId()+" meter "+mode+" enable "+enabled);
        }catch(RuntimeException ex){Log.w("SelaProbe","Meter unavailable",ex);}
    }
    private void measure(String command){
        int start=tone.getPlaybackHeadPosition();
        clock.postDelayed(()->{
            int delta=tone.getPlaybackHeadPosition()-start;
            Log.i("SelaProbe",command+" frames="+delta);
            if(meter==null)return;
            Visualizer.MeasurementPeakRms result=new Visualizer.MeasurementPeakRms();
            int rc=meter.getMeasurementPeakRms(result);
            Log.i("SelaProbe",command+" result="+rc+" peak="+result.mPeak+" rms="+result.mRms);
            if(delta>5000&&rc==Visualizer.SUCCESS&&result.mPeak<0&&result.mPeak>-7600&&result.mRms<0&&result.mRms>-8200)
                Log.i("SelaProbe",command+" SIGNAL_OK");
        },800);
    }
    private void publish(boolean playing,long at){
        if(playing)tone.play();else tone.pause();
        session.setPlaybackState(new PlaybackState.Builder()
            .setActions(PlaybackState.ACTION_PLAY|PlaybackState.ACTION_PAUSE|PlaybackState.ACTION_SEEK_TO|
                PlaybackState.ACTION_PLAY_FROM_SEARCH|PlaybackState.ACTION_PLAY_FROM_URI|PlaybackState.ACTION_SKIP_TO_PREVIOUS|PlaybackState.ACTION_SKIP_TO_NEXT)
            .setState(playing?PlaybackState.STATE_PLAYING:PlaybackState.STATE_PAUSED,at,playing?1f:0f).build());
    }
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        createTone();
        session=new MediaSession(this,"SELA device fixture");
        android.graphics.Bitmap fixture=android.graphics.Bitmap.createBitmap(96,96,android.graphics.Bitmap.Config.ARGB_8888);
        fixture.eraseColor(0xff2c2161);
        android.graphics.Canvas canvas=new android.graphics.Canvas(fixture);
        android.graphics.Paint paint=new android.graphics.Paint();
        paint.setColor(0xff73ecc2);
        canvas.drawCircle(48,48,32,paint);
        paint.setColor(0xff2c2161);
        canvas.drawCircle(48,48,8,paint);
        session.setMetadata(new MediaMetadata.Builder()
            .putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART,fixture)
            .putString(MediaMetadata.METADATA_KEY_TITLE,"Langit Ungu")
            .putString(MediaMetadata.METADATA_KEY_ARTIST,"Uji Android")
            .putLong(MediaMetadata.METADATA_KEY_DURATION,120000).build());
        session.setCallback(new MediaSession.Callback(){
            @Override public void onPlayFromSearch(String query,Bundle extras){
                if("SELA fixture".equals(query)){publish(true,33000);measure("search");}
            }
            @Override public void onPlayFromUri(android.net.Uri uri,Bundle extras){
                if("https://music.youtube.com/watch?v=abcdefghijk".equals(uri.toString())){
                    publish(true,55000);measure("link");
                }
            }
            @Override public void onPlay(){publish(true,10000);measure("resume");}
            @Override public void onPause(){publish(false,16000);}
            @Override public void onSeekTo(long t){publish(false,t);}
            @Override public void onSkipToNext(){publish(false,44000);}
            @Override public void onSkipToPrevious(){publish(false,4000);}
        });
        publish(true,17000);
        session.setActive(true);
    }
    @Override public void onDestroy(){
        clock.removeCallbacksAndMessages(null);
        if(meter!=null)meter.release();
        tone.release();
        session.release();
        super.onDestroy();
    }
}
