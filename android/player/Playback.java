package studio.rafli.sela.android;

import android.app.*;
import android.content.*;
import android.media.*;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.net.Uri;
import android.os.*;
import android.widget.Toast;
import org.json.*;
import java.util.*;
import java.util.concurrent.*;
import dev.brahmkshatriya.echo.common.models.NetworkRequest;

// One owner for the decoder and the playback clock, independent of WebView visibility.
// All mutations, including media key callbacks, are serialized on the main looper.
public final class Playback extends Service {
    static Playback current;
    static final String CHANNEL="music";
    private final Handler main=new Handler(Looper.getMainLooper());
    private final ArrayList<String> order=new ArrayList<>(),original=new ArrayList<>();
    private final AudioAttributes attributes=new AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build();
    private AudioFocusRequest request;
    private AudioManager audio;
    private MediaSession session;
    private MediaPlayer player;
    private AudioWindow window;
    private PlayerSettings prefs;
    private RadioQueue radio;
    private Future<?> fetching;
    private int generation;
    private boolean waitingNext, waitingCompletion;
    private String radioState="";
    private float actualSpeed=1f,actualPitch=1f;
    private android.media.audiofx.BassBoost bass;
    private boolean bassWarning,speedWarning;
    private SilenceScan silence;
    private int resumePoint;
    private final Runnable checkpoint=new Runnable(){
        @Override public void run(){
            if(current!=Playback.this||!running)return;
            if(prefs.remember)QueueStore.progress(Playback.this,position());
            main.postDelayed(this,6000);
        }
    };
    private void remember(){
        if(current!=this||!prefs.remember||song==null)return;
        QueueStore.save(this,order,original,id(),finished?0:ready?position():restoreMs,shuffled,repeat);
    }
    private void cancelRadio(){
        generation++;
        if(fetching!=null)fetching.cancel(true);
        fetching=null;waitingNext=false;radioState="";
    }
    private boolean usesRadio(){
        return uses("ytmusic")&&(shuffled||prefs.autoRadio);
    }
    private void askRadio(){
        if(current!=this||!usesRadio()||fetching!=null||order.size()-index>2||!radioState.isEmpty())return;
        int serial=++generation;
        JSONObject seed=song;
        Set<String> blocked=radio.blocked(order);
        List<String> base=new ArrayList<>(original);
        radioState="loading";
        fetching=resolver.submit(()->{
            RadioQueue.Result result=radio.request(seed,blocked,base);
            main.post(()->{
                if(current!=this||generation!=serial||song!=seed||!usesRadio())return;
                fetching=null;
                for(String key:result.ids)if(!order.contains(key)&&order.size()<Catalog.LIMIT)order.add(key);
                radioState=result.ids.isEmpty()?"empty":result.local?"local":"ready";
                remember();
                if(waitingNext){waitingNext=false;step(1,waitingCompletion);}
            });
        });
    }
    int sessionId(){return ready&&player!=null?player.getAudioSessionId():0;}
    private void dropBass(){
        if(bass!=null){try{bass.release();}catch(RuntimeException ignored){}bass=null;}
    }
    private void applyBass(){
        if(!ready||sessionId()==0||prefs.bass<=0){dropBass();return;}
        try{
            if(bass==null)bass=new android.media.audiofx.BassBoost(0,sessionId());
            if(bass.getStrengthSupported())bass.setStrength((short)(prefs.bass*10));
            if(bass.setEnabled(true)!=0)throw new IllegalStateException();
            if(!bass.getStrengthSupported()&&!bassWarning){
                bassWarning=true;lastError="Perangkat ini hanya mendukung bass aktif atau mati.";
            }
        }catch(RuntimeException e){
            dropBass();
            if(!bassWarning)lastError="Penguat bass tidak tersedia di perangkat ini.";
            bassWarning=true;
        }
    }
    private void applySpeed(){
        // setPlaybackParams with non-zero speed can start a paused MediaPlayer.
        if(!ready||!running)return;
        try{
            if(actualSpeed!=prefs.rate()||Math.abs(actualPitch-prefs.tone())>.001f){
                player.setPlaybackParams(new PlaybackParams().allowDefaults()
                    .setSpeed(prefs.rate()).setPitch(prefs.tone()));
                actualSpeed=player.getPlaybackParams().getSpeed();
                actualPitch=player.getPlaybackParams().getPitch();
            }
        }catch(RuntimeException e){
            if(!speedWarning)lastError="Kecepatan atau nada ini tidak didukung dekoder.";
            speedWarning=true;
        }
    }
    private void stopScan(){
        if(silence!=null){silence.close();silence=null;}
    }
    private void setupScan(){
        stopScan();
        if(!prefs.skipSilence||!ready||song==null)return;
        if(window==null&&song.optBoolean("stream")&&!song.optBoolean("matched"))return;
        silence=new SilenceScan(this,window,Uri.parse(song.optString("uri")),player.getDuration());
    }
    void preference(String key){
        prefs=new PlayerSettings(this);
        if("quality".equals(key)||"wifi".equals(key)){
            if(!choices.isEmpty())command("quality",preferred());
        }else if("autoRadio".equals(key)){
            if(usesRadio())askRadio();else cancelRadio();
        }else if("remember".equals(key))remember();
        else if("skipSilence".equals(key))setupScan();
        else if(!"extraBuffer".equals(key)&&!"stopOnExit".equals(key)){
            applySpeed();applyBass();publish();
        }
    }
    private int preferred(){
        int[] rates=new int[choices.size()];
        for(int i=0;i<rates.length;i++)rates[i]=choices.get(i).getBitrate();
        return Listening.source(prefs.target(this),rates);
    }
    @Override public void onTaskRemoved(Intent root){
        if(current==this){
            remember();
            if(prefs.stopOnExit)close();
        }
        super.onTaskRemoved(root);
    }
    private final List<String> problems=new ArrayList<>();
    private void discard(){
        main.removeCallbacks(checkpoint);
        stopScan();dropBass();actualSpeed=actualPitch=1f;
        AudioWindow w=window;window=null;
        if(w!=null)w.close();
        MediaPlayer old=player;player=null;
        if(old!=null)old.release();
    }
    private final ExecutorService resolver=Executors.newFixedThreadPool(2);
    private Future<?> resolving;
    private static String lastError;
    static String takeError(){String msg=lastError;lastError=null;return msg;}
    private boolean buffering,ready,running,resume,focused,shuffled,foreground,finished;
    private int index,repeat;
    private long deadline;
    private JSONObject song;
    private List<Host.Choice> choices=Collections.emptyList();
    private final Set<Integer> tried=new LinkedHashSet<>();
    private int selected=-1,restoreMs,lastMs;
    private long lastProgress;
    private final Runnable watch=new Runnable(){
        @Override public void run(){
            if(current!=Playback.this||!running||!ready||selected<0)return;
            int ms=position();
            long now=SystemClock.elapsedRealtime();
            if(ms!=lastMs){lastMs=ms;lastProgress=now;}
            else if(now-lastProgress>=9500){fallback("Audio berhenti merespons");return;}
            main.postDelayed(this,1000);
        }
    };
    private void watchProgress(){
        main.removeCallbacks(watch);
        if(selected>=0){
            lastProgress=SystemClock.elapsedRealtime();
            main.postDelayed(watch,1000);
        }
    }
    private void fallback(String reason){
        if(current!=this)return;
        if(selected<0){failure();return;}
        if(window!=null&&!window.problem.isEmpty())reason=window.problem;
        problems.add(reason);
        if(ready&&lastMs>0)restoreMs=lastMs;
        boolean playAfter=running||resume;
        for(int i=0;i<choices.size();i++)if(!tried.contains(i)){
            attempt(i,playAfter);return;
        }
        fail("Audio gagal ("+tried.size()+"). "+String.join(" · ",new LinkedHashSet<>(problems)));
    }
    private void attempt(int index,boolean playAfter){
        main.removeCallbacks(timeout);main.removeCallbacks(watch);
        discard();
        selected=index;tried.add(index);
        ready=running=buffering=finished=false;resume=playAfter;
        try{
            configurePlayer();
            NetworkRequest request=choices.get(index).getRequest();
            Uri uri=Uri.parse(request.getUrl());
            if(new PrivacyFilter(true).block(uri.getHost()))throw new IllegalArgumentException();
            publish();
            main.postDelayed(timeout,16000);
            AudioWindow source=new AudioWindow(request,prefs.extraBuffer);
            window=source;
            resolver.execute(()->{
                boolean ok;
                try{ok=source.readAt(0,new byte[1],0,1)==1;}catch(Exception e){ok=false;}
                final boolean opened=ok;
                main.post(()->{
                    if(current!=this||window!=source)return;
                    if(!opened){fallback("Gagal membaca audio");return;}
                    try{player.setDataSource(source);player.prepareAsync();}
                    catch(Exception e){fallback("Dekoder gagal dibuka");}
                });
            });
        }catch(Exception e){fallback("Sumber audio gagal dibuka");}
    }
    private final Runnable timeout=()->{
        if(current!=this||ready)return;
        if(!choices.isEmpty())fallback("Timeout "+(window==null?"persiapan":window.phase));
        else if(song!=null&&song.has("extension"))fail("Ekstensi tidak merespons dalam 23 detik. Coba lagi.");
        else failure();
    };
    private final Runnable sleep=()->{deadline=0;pause(false);};
    private final BroadcastReceiver noisy=new BroadcastReceiver(){
        @Override public void onReceive(Context c,Intent i){
            if(AudioManager.ACTION_AUDIO_BECOMING_NOISY.equals(i.getAction()))pause(false);
        }
    };
    static void begin(Context context,String id,String ids) {
        if(ids==null||ids.length()>65536||Catalog.get(context).find(id)==null)return;
        try{
            context.startForegroundService(new Intent(context,Playback.class).setAction("open")
                .putExtra("id",id).putExtra("ids",ids));
        }catch(RuntimeException e){Toast.makeText(context,"Buka SELA Lyrics untuk mulai memutar.",Toast.LENGTH_SHORT).show();}
    }
    static void beginSaved(Context c,JSONObject data){
        try{
            c.startForegroundService(new Intent(c,Playback.class).setAction("open")
                .putExtra("id",data.getString("id")).putExtra("ids",data.getJSONArray("ids").toString())
                .putExtra("base",data.getJSONArray("original").toString()).putExtra("position",data.optInt("position"))
                .putExtra("shuffle",data.optBoolean("shuffle")).putExtra("repeat",data.optInt("repeat")));
        }catch(Exception ignored){Toast.makeText(c,"Gagal memulihkan antrean.",Toast.LENGTH_SHORT).show();}
    }
    @Override public IBinder onBind(Intent i){return null;}
    @Override public void onCreate(){
        super.onCreate();
        prefs=new PlayerSettings(this);radio=new RadioQueue(this);
        getSystemService(NotificationManager.class).createNotificationChannel(
            new NotificationChannel(CHANNEL,"Musik",NotificationManager.IMPORTANCE_LOW));
        audio=getSystemService(AudioManager.class);
        request=new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN).setAudioAttributes(attributes)
            .setOnAudioFocusChangeListener(change->{
                if(change==AudioManager.AUDIOFOCUS_GAIN){
                    if(player!=null)player.setVolume(1,1);
                    if(resume)play();
                }else if(change==AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK){
                    if(player!=null)player.setVolume(.2f,.2f);
                }else pause(change==AudioManager.AUDIOFOCUS_LOSS_TRANSIENT);
            },main).build();
        session=new MediaSession(this,"SELA Lyrics");
        session.setCallback(new MediaSession.Callback(){
            @Override public void onPlay(){play();}
            @Override public void onPause(){pause(false);}
            @Override public void onSkipToNext(){step(1,false);}
            @Override public void onSkipToPrevious(){command("prev",0);}
            @Override public void onSeekTo(long value){command("seek",(int)value);}
            @Override public void onStop(){close();}
        },main);
        IntentFilter filter=new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY);
        if(Build.VERSION.SDK_INT>=33)registerReceiver(noisy,filter,Context.RECEIVER_NOT_EXPORTED);
        else registerReceiver(noisy,filter);
    }
    @Override public int onStartCommand(Intent intent,int flags,int startId){
        if(intent==null){close();return START_NOT_STICKY;}
        if("open".equals(intent.getAction())){
            try{
                LinkedHashSet<String> keys=new LinkedHashSet<>();
                JSONArray ids=new JSONArray(intent.getStringExtra("ids"));
                for(int i=0;i<Math.min(ids.length(),Catalog.LIMIT);i++){
                    String key=ids.optString(i);
                    if(Catalog.get(this).find(key)!=null)keys.add(key);
                }
                String id=intent.getStringExtra("id");
                keys.add(id);
                order.clear();order.addAll(keys);original.clear();original.addAll(order);
                resumePoint=0;
                if(intent.hasExtra("base")){
                    original.clear();
                    JSONArray base=new JSONArray(intent.getStringExtra("base"));
                    for(int i=0;i<base.length();i++)original.add(base.getString(i));
                    shuffled=intent.getBooleanExtra("shuffle",false);repeat=intent.getIntExtra("repeat",0);
                    resumePoint=Math.max(0,intent.getIntExtra("position",0));
                }else if(shuffled){
                    order.remove(id);
                    if("ytmusic".equals(Catalog.get(this).find(id).optString("extension")))order.clear();
                    else Collections.shuffle(order);
                    order.add(0,id);
                }
                current=this;
                session.setActive(true);
                load(order.indexOf(id));
            }catch(Exception e){failure();}
        }else if(current==this)command(intent.getAction(),0);
        else stopSelf();
        return START_NOT_STICKY;
    }
    boolean uses(String source){return song!=null&&source.equals(song.optString("extension"));}
    String id(){return song==null?"":song.optString("id");}
    JSONArray queue(){return new JSONArray(order);}
    int position(){return ready&&player!=null?player.getCurrentPosition():0;}
    boolean advancing(){return ready&&running&&!buffering&&current==this;}
    void skipTo(int ms){if(advancing())command("seek",ms);}
    JSONObject snapshot() throws JSONException {
        JSONObject out=new JSONObject();
        if(song==null)return out;
        for(String k:new String[]{"title","artist","album","duration","hasCover","paired","stream","extension","matched"})out.put(k,song.opt(k));
        if(selected>=0){
            JSONArray labels=new JSONArray();
            for(Host.Choice c:choices)labels.put(c.getLabel());
            out.put("qualities",labels).put("quality",selected);
        }
        return out.put("localId",id()).put("app",song.optBoolean("stream")?"stream":"local").put("position",position())
            .put("speed",actualSpeed).put("pitch",actualPitch).put("radio",radioState).put("playing",running&&!buffering).put("loading",!ready).put("buffering",buffering).put("started",running)
            .put("repeat",repeat).put("shuffle",shuffled).put("finished",finished)
            .put("sleep",Math.max(0,deadline-SystemClock.elapsedRealtime()));
    }
    private void releasePlayer(){
        main.removeCallbacks(watch);
        choices=Collections.emptyList();tried.clear();problems.clear();selected=-1;lastMs=restoreMs=0;
        main.removeCallbacks(timeout);
        if(resolving!=null){resolving.cancel(true);resolving=null;}
        buffering=running=ready=resume=finished=false;
        discard();
    }
    private String reason(int code){
        switch(code){
            case MediaPlayer.MEDIA_ERROR_IO:return "Koneksi ke sumber audio gagal (IO)";
            case MediaPlayer.MEDIA_ERROR_MALFORMED:return "Data audio tidak valid";
            case MediaPlayer.MEDIA_ERROR_UNSUPPORTED:return "Format audio tidak didukung perangkat";
            case MediaPlayer.MEDIA_ERROR_TIMED_OUT:return "Koneksi audio melewati batas waktu";
            default:return "Android gagal memutar audio ("+code+")";
        }
    }
    private void configurePlayer(){
            player=new MediaPlayer();
            player.setAudioAttributes(attributes);
            player.setOnErrorListener((p,what,extra)->{if(p==player)fallback(reason(extra));return true;});
            player.setOnPreparedListener(p->{
                if(p!=player)return;
                main.removeCallbacks(timeout);ready=true;buffering=false;
                if(song.optBoolean("stream")){
                    if(p.getDuration()>0)try{song.put("duration",p.getDuration());}catch(JSONException ignored){}
                    Catalog.get(this).duration(id(),p.getDuration());metadata();
                }
                if(restoreMs>0&&p.getDuration()>restoreMs)p.seekTo(restoreMs,MediaPlayer.SEEK_CLOSEST);
                restoreMs=0;
                applyBass();setupScan();
                if(resume)play();else publish();
            });
            player.setOnInfoListener((p,what,extra)->{
                if(p!=player||!ready)return false;
                if(what==MediaPlayer.MEDIA_INFO_BUFFERING_START)buffering=true;
                else if(what==MediaPlayer.MEDIA_INFO_BUFFERING_END)buffering=false;
                else return false;
                publish();return true;
            });
            player.setOnCompletionListener(p->{if(p==player)step(1,true);});
    }
    private void load(int slot){
        cancelRadio();releasePlayer();
        restoreMs=resumePoint;resumePoint=0;
        index=slot;
        Catalog catalog=Catalog.get(this);
        song=catalog.find(order.get(slot));
        if(song!=null&&song.has("extension")){
            JSONObject match=catalog.localMatch(song);
            if(match!=null){
                try{
                    JSONObject local=new JSONObject(song.toString()).put("uri",match.getString("uri"))
                        .put("matched",true).put("duration",match.getLong("duration"));
                    song=local;
                }catch(JSONException invalid){failure();return;}
            }else if("spotify".equals(song.optString("extension"))){
                fail("Spotify hanya menyediakan katalog di versi ini. Tambahkan file audio dengan judul dan artis yang sama.");return;
            }
        }
        if(song==null){failure();return;}
        metadata();publish();remember();
        try{
            configurePlayer();
            if(song.has("extension")&&!song.optBoolean("matched")){
                final String source=song.getString("extension"),key=id();
                final MediaPlayer expected=player;
                resume=true;
                main.postDelayed(timeout,23000);
                resolving=resolver.submit(()->{
                    try{
                        ExtensionInfo.ensure(this,source);
                        catalog.restore(key);
                        List<Host.Choice> options=Host.resolve(key);
                        main.post(()->{
                            if(player!=expected||current!=this)return;
                            if(options.isEmpty()){fail("Ekstensi tidak menyediakan audio yang didukung untuk lagu ini.");return;}
                            choices=options;
                            attempt(preferred(),resume);
                        });
                    }catch(Exception|LinkageError e){
                        String code=e.getClass().getSimpleName();
                        main.post(()->{
                            if(expected==player&&current==this)
                                fail("Ekstensi gagal menyiapkan sumber audio ("+code+"). Coba lagi.");
                        });
                    }
                });
                return;
            }
            String raw=song.getString("uri");
            if(song.optBoolean("stream")&&!song.optBoolean("matched")){
                player.setDataSource(Streaming.audio(raw).toString());
            }else{
                Uri uri=Uri.parse(raw);
                if(!"content".equals(uri.getScheme()))throw new IllegalArgumentException();
                player.setDataSource(this,uri);
            }
            resume=true;player.prepareAsync();main.postDelayed(timeout,30000);
        }catch(Exception e){failure();}
    }
    private void metadata(){
        session.setMetadata(new MediaMetadata.Builder()
            .putString(MediaMetadata.METADATA_KEY_TITLE,song.optString("title"))
            .putString(MediaMetadata.METADATA_KEY_ARTIST,song.optString("artist"))
            .putString(MediaMetadata.METADATA_KEY_ALBUM,song.optString("album"))
            .putLong(MediaMetadata.METADATA_KEY_DURATION,song.optLong("duration")).build());
    }
    private void fail(String message){
        lastError=message;
        close();
    }
    private void failure(){
        if(song!=null&&song.has("extension")){
            fail("Pemutar Android gagal memulai audio. Coba putar lagi.");return;
        }
        Toast.makeText(this,song!=null&&song.optBoolean("stream")?"Stream gagal. Cek koneksi dan tautan audio langsung.":"Lagu tidak dapat dibuka. Periksa file atau pilih folder lagi.",Toast.LENGTH_LONG).show();
        close();
    }
    private void play(){
        if(current!=this)return;
        if(finished)waitingNext=false;
        if(!ready){resume=true;return;}
        if(running)return;
        if(!foreground)startForeground(45,notification());
        foreground=true;
        if(!focused&&audio.requestAudioFocus(request)!=AudioManager.AUDIOFOCUS_REQUEST_GRANTED){
            Toast.makeText(this,"Audio sedang digunakan aplikasi lain.",Toast.LENGTH_SHORT).show();
            pause(false);return;
        }
        focused=true;resume=false;
        try{
            player.setVolume(1,1);
            if(finished)player.seekTo(0);
            finished=false;player.start();running=true;applySpeed();watchProgress();publish();
            radio.heard(song);askRadio();
            main.removeCallbacks(checkpoint);main.postDelayed(checkpoint,6000);
        }catch(RuntimeException e){failure();}
    }
    private void pause(boolean temporary){
        if(current!=this)return;
        resume=temporary&&(running||resume);
        try{if(running)player.pause();}catch(RuntimeException e){failure();return;}
        running=false;waitingNext=false;
        main.removeCallbacks(checkpoint);
        if(prefs.remember&&ready)QueueStore.progress(this,finished?0:position());
        if(!temporary&&focused){audio.abandonAudioFocusRequest(request);focused=false;}
        publish();
    }
    private void step(int dir,boolean completed){
        if(completed&&repeat==2){player.seekTo(0);player.start();running=true;watchProgress();publish();return;}
        int next=index+dir;
        if(dir<0&&index==0&&usesRadio()){command("seek",0);return;}
        if(dir>0&&next>=order.size()&&usesRadio()&&repeat==0){
            askRadio();
            if(fetching!=null){
                if(completed){finished=true;pause(false);}
                waitingNext=true;waitingCompletion=completed;return;
            }
            if(!completed)lastError="Belum ada lagu terkait lainnya. Coba radio lagi.";
            if(shuffled||completed){
                if(completed){finished=true;pause(false);}
                return;
            }
        }
        if(completed&&next>=order.size()&&repeat==0){
            finished=true;pause(false);return;
        }
        load((next+order.size())%order.size());
    }
    void drop(String key){
        if(key.equals(id())){close();return;}
        String playing=id();
        original.remove(key);order.remove(key);index=order.indexOf(playing);remember();
    }
    void command(String action,int value){
        if(current!=this||action==null)return;
        switch(action){
            case "quality":
                if(value>=0&&value<choices.size()&&value!=selected){
                    if(ready)restoreMs=position();lastMs=0;
                    tried.clear();problems.clear();attempt(value,running||resume);
                }
                break;
            case "play": play();break;
            case "pause": pause(false);break;
            case "toggle": if(running)pause(false);else play();break;
            case "stop": close();break;
            case "prev": if(position()>3500)command("seek",0);else step(-1,false);break;
            case "next": step(1,false);break;
            case "seek":
                waitingNext=false;
                if(ready){finished=false;player.seekTo(Math.max(0,Math.min(value,player.getDuration())),MediaPlayer.SEEK_CLOSEST);
                    main.postDelayed(()->{if(ready&&current==this)publish();},180);}
                break;
            case "select": if(value>=0&&value<order.size())load(value);break;
            case "radio":
            case "shuffle":
                cancelRadio();
                shuffled="radio".equals(action)||!shuffled;
                order.clear();order.addAll(original);
                if(shuffled){
                    order.remove(id());
                    if(uses("ytmusic"))order.clear();else Collections.shuffle(order);
                    order.add(0,id());
                }else if(!order.contains(id()))order.add(0,id());
                index=order.indexOf(id());remember();askRadio();break;
            case "repeat": repeat=(repeat+1)%3;remember();break;
            case "sleep":
                main.removeCallbacks(sleep);
                long delay=Math.max(0,Math.min(180,value))*60000L;
                deadline=delay==0?0:SystemClock.elapsedRealtime()+delay;
                if(delay>0)main.postDelayed(sleep,delay);
                break;
        }
    }
    private Notification.Action button(String cmd,int icon,String name){
        Intent i=new Intent(this,Playback.class).setAction(cmd);
        return new Notification.Action.Builder(icon,name,PendingIntent.getService(this,0,i,
            PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT)).build();
    }
    private Notification notification(){
        Intent open=new Intent(this,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return new Notification.Builder(this,CHANNEL).setSmallIcon(android.R.drawable.ic_media_play)
            .setContentIntent(PendingIntent.getActivity(this,0,open,PendingIntent.FLAG_IMMUTABLE))
            .setContentTitle(song.optString("title")).setContentText(song.optString("artist"))
            .setOnlyAlertOnce(true).setOngoing(running).setCategory(Notification.CATEGORY_TRANSPORT)
            .addAction(button("prev",android.R.drawable.ic_media_previous,"Sebelumnya"))
            .addAction(button("toggle",running?android.R.drawable.ic_media_pause:android.R.drawable.ic_media_play,running?"Jeda":"Putar"))
            .addAction(button("next",android.R.drawable.ic_media_next,"Berikutnya"))
            .addAction(button("stop",android.R.drawable.ic_menu_close_clear_cancel,"Berhenti"))
            .setStyle(new Notification.MediaStyle().setMediaSession(session.getSessionToken()).setShowActionsInCompactView(0,1,2)).build();
    }
    private void publish(){
        if(current!=this||song==null)return;
        int state=!ready||buffering&&running?PlaybackState.STATE_BUFFERING:running?PlaybackState.STATE_PLAYING:PlaybackState.STATE_PAUSED;
        session.setPlaybackState(new PlaybackState.Builder().setActions(PlaybackState.ACTION_PLAY|
            PlaybackState.ACTION_PAUSE|PlaybackState.ACTION_PLAY_PAUSE|PlaybackState.ACTION_SEEK_TO|
            PlaybackState.ACTION_SKIP_TO_PREVIOUS|PlaybackState.ACTION_SKIP_TO_NEXT|PlaybackState.ACTION_STOP)
            .setState(state,position(),running?actualSpeed:0).build());
        if(!ready||running||resume){
            startForeground(45,notification());foreground=true;
        }else{
            if(foreground)stopForeground(STOP_FOREGROUND_DETACH);
            foreground=false;getSystemService(NotificationManager.class).notify(45,notification());
        }
    }
    private void close(){
        if(current==this){remember();current=null;}
        cancelRadio();
        main.removeCallbacksAndMessages(null);releasePlayer();
        if(focused){audio.abandonAudioFocusRequest(request);focused=false;}
        session.setActive(false);stopForeground(STOP_FOREGROUND_REMOVE);
        getSystemService(NotificationManager.class).cancel(45);
        stopSelf();
    }
    @Override public void onDestroy(){
        if(current==this){remember();current=null;}
        cancelRadio();
        main.removeCallbacksAndMessages(null);releasePlayer();
        if(focused)audio.abandonAudioFocusRequest(request);
        resolver.shutdownNow();session.release();unregisterReceiver(noisy);
        getSystemService(NotificationManager.class).cancel(45);
        super.onDestroy();
    }
}
