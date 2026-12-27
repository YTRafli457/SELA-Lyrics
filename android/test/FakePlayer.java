package studio.rafli.fixture;

import android.app.Activity;
import android.os.Bundle;
import android.media.MediaMetadata;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;

// Separate emulator-only app, publishing a synthetic timeline with no audio.
public class FakePlayer extends Activity {
    private MediaSession session;
    private void publish(boolean playing,long at){
        session.setPlaybackState(new PlaybackState.Builder()
            .setActions(PlaybackState.ACTION_PLAY|PlaybackState.ACTION_PAUSE|PlaybackState.ACTION_SEEK_TO|
                PlaybackState.ACTION_PLAY_FROM_SEARCH|PlaybackState.ACTION_SKIP_TO_PREVIOUS|PlaybackState.ACTION_SKIP_TO_NEXT)
            .setState(playing?PlaybackState.STATE_PLAYING:PlaybackState.STATE_PAUSED,at,playing?1f:0f).build());
    }
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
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
                if("SELA fixture".equals(query))publish(false,33000);
            }
            @Override public void onPlay(){publish(true,10000);}
            @Override public void onPause(){publish(false,16000);}
            @Override public void onSeekTo(long t){publish(false,t);}
            @Override public void onSkipToNext(){publish(false,44000);}
            @Override public void onSkipToPrevious(){publish(false,4000);}
        });
        publish(true,17000);
        session.setActive(true);
    }
    @Override public void onDestroy(){
        session.release();
        super.onDestroy();
    }
}
