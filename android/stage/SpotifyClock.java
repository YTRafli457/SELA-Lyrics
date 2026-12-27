package studio.rafli.sela.android;

// While backgrounded, Android can defer delivery. Order events using timeSent, then
// use the monotonic clock for the running playhead. Keep metadata in memory only.
final class SpotifyClock {
    private static final long MAX_AGE=6*60*60*1000L;
    String title="", artist="", album="";
    long duration;
    private boolean playing;
    private long metaTime, stateTime, anchor, position;
    static long durationMs(long value){
        if(value<=0||value>24*60*60*1000L)return 0;
        // The published contract is seconds. Some clients report milliseconds.
        return value<10000 ? value*1000 : value;
    }
    static boolean recent(long sent,long wall){
        return sent>0 && sent<=wall+2000 && sent>=wall-MAX_AGE;
    }
    boolean metadata(String song,String by,String record,long length,long sent,long wall,long now){
        if(song.isEmpty()||!recent(sent,wall)||sent<=metaTime)return false;
        title=song;artist=by;album=record;duration=durationMs(length);metaTime=sent;
        // An adjacent play/pause or seek may arrive first. Do not lose its position.
        if(stateTime<sent-1200){
            position=Math.max(0,wall-sent);
            playing=true;
            anchor=now;
        }
        return true;
    }
    void state(boolean active,long pos,long sent,long wall,long now){
        if(!recent(sent,wall)||sent<stateTime||sent<metaTime-1200||pos<0||pos>86400000L)return;
        stateTime=sent;
        position=pos+(active?Math.max(0,wall-sent):0);
        anchor=now;playing=active;
    }
    long at(long now){return SessionClock.position(position,anchor,now,playing?1:0,duration);}
    boolean running(long now){return playing && (duration<=0 || at(now)<duration);}
    boolean available(long wall){
        return !title.isEmpty() && recent(Math.max(metaTime,stateTime),wall);
    }
}
