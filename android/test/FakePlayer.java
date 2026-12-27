package studio.rafli.fixture;

import android.app.Activity;
import android.os.Bundle;
import android.media.MediaMetadata;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;

// Separate emulator-only app, publishing a synthetic timeline with no audio.
public class FakePlayer extends Activity {
    private MediaSession session;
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
        session.setPlaybackState(new PlaybackState.Builder().setState(PlaybackState.STATE_PLAYING,17000,1f).build());
        session.setActive(true);
    }
    @Override public void onDestroy(){
        session.release();
        super.onDestroy();
    }
}
