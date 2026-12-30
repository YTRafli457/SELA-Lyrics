package studio.rafli.sela.android;

import android.media.*;
import android.net.Uri;
import android.os.*;
import java.nio.*;
import java.util.concurrent.*;

// Opt-in analysis of decoded PCM on a background thread. No mic, no persisted audio.
// Read the same bounded source as playback, never a second stream URL.
final class SilenceScan implements AutoCloseable {
    private final Playback owner;
    private final Handler main=new Handler(Looper.getMainLooper());
    private final ConcurrentLinkedQueue<int[]> gaps=new ConcurrentLinkedQueue<>();
    private final Thread worker;
    private volatile boolean closed;
    private volatile int head;
    private int start=-1,until;
    private final Runnable poll=new Runnable(){
        public void run(){
            if(closed)return;
            if(owner.advancing()){
                int now=owner.position();head=now;
                for(int[] gap:gaps){
                    if(gap[0]>now)break;
                    if(now<gap[1]-300){owner.skipTo(gap[1]);head=gap[1];break;}
                }
            }
            main.postDelayed(this,110);
        }
    };
    SilenceScan(Playback service,AudioWindow shared,Uri uri,int duration){
        owner=service;
        worker=new Thread(()->{
            android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_BACKGROUND);
            try{decode(shared,uri,duration);}catch(Exception ignored){/* Unsupported codec: keep normal audio. */}
        },"sela-silence");
        worker.start();main.post(poll);
    }
    public void close(){closed=true;main.removeCallbacks(poll);worker.interrupt();}
    private void finishGap(){
        if(start>=0&&until-start>=1050&&gaps.size()<1000)gaps.add(new int[]{start+110,until-170});
        start=-1;
    }
    private void inspect(ByteBuffer pcm,int ms,int rate,int channels){
        pcm.order(ByteOrder.LITTLE_ENDIAN);
        int frames=Math.max(1,rate/50),at=0;
        while(pcm.remaining()>=channels*2){
            int n=Math.min(frames,pcm.remaining()/(channels*2));
            boolean quiet=true;
            for(int k=0;k<n*channels;k++)if(Math.abs((int)pcm.getShort())>48)quiet=false;
            int t=ms+at*1000/rate;
            if(!quiet||t>until+60)finishGap();
            if(quiet&&start<0)start=t;
            at+=n;until=ms+at*1000/rate;
        }
    }
    private void decode(AudioWindow shared,Uri uri,int duration)throws Exception {
        if(duration<1500||duration>3600000)return;
        MediaExtractor input=new MediaExtractor();
        MediaCodec codec=null;
        try{
            if(shared!=null){
                input.setDataSource(new MediaDataSource(){
                    public long getSize(){return shared.getSize();}
                    public int readAt(long pos,byte[] b,int off,int size)throws java.io.IOException{
                        if(closed)throw new java.io.IOException();
                        return shared.readAt(pos,b,off,size);
                    }
                    public void close(){}
                });
            }else if("content".equals(uri.getScheme()))input.setDataSource(owner,uri,null);
            else return;
            MediaFormat format=null;
            String mime=null;
            for(int i=0;i<input.getTrackCount();i++){
                MediaFormat f=input.getTrackFormat(i);
                String m=f.getString(MediaFormat.KEY_MIME);
                if(m!=null&&m.startsWith("audio/")){format=f;mime=m;input.selectTrack(i);break;}
            }
            if(format==null)return;
            int rate=format.getInteger(MediaFormat.KEY_SAMPLE_RATE),channels=format.getInteger(MediaFormat.KEY_CHANNEL_COUNT);
            boolean raw="audio/raw".equals(mime);
            if(raw&&format.getInteger(MediaFormat.KEY_PCM_ENCODING,2)!=AudioFormat.ENCODING_PCM_16BIT)return;
            ByteBuffer buffer=raw?ByteBuffer.allocateDirect(256*1024):null;
            if(!raw){
                codec=MediaCodec.createDecoderByType(mime);
                codec.configure(format,null,null,0);codec.start();
            }
            MediaCodec.BufferInfo info=new MediaCodec.BufferInfo();
            boolean end=false;
            int idle=0;
            while(!closed&&idle<250){
                if(until>head+16000){Thread.sleep(130);continue;}
                if(input.getSampleTime()>=0&&input.getSampleTime()/1000<head-2500){
                    input.seekTo(head*1000L,MediaExtractor.SEEK_TO_PREVIOUS_SYNC);
                    if(codec!=null)codec.flush();
                    start=-1;until=head;end=false;
                    // Sparse sync tables may land far behind the seek. Decode forward from there.
                    if(input.getSampleTime()/1000<head-2500)input.seekTo(head*1000L,MediaExtractor.SEEK_TO_NEXT_SYNC);
                }
                if(raw){
                    buffer.clear();
                    int size=input.readSampleData(buffer,0);
                    if(size<0)break;
                    buffer.position(0).limit(size);
                    inspect(buffer,(int)(input.getSampleTime()/1000),rate,channels);
                    if(!input.advance())break;
                    continue;
                }
                if(!end){
                    int idx=codec.dequeueInputBuffer(4500);
                    if(idx>=0){
                        ByteBuffer in=codec.getInputBuffer(idx);
                        int n=input.readSampleData(in,0);
                        if(n<0){codec.queueInputBuffer(idx,0,0,0,MediaCodec.BUFFER_FLAG_END_OF_STREAM);end=true;}
                        else{codec.queueInputBuffer(idx,0,n,input.getSampleTime(),0);input.advance();}
                    }
                }
                int out=codec.dequeueOutputBuffer(info,5500);
                if(out==MediaCodec.INFO_OUTPUT_FORMAT_CHANGED){
                    MediaFormat f=codec.getOutputFormat();
                    if(f.getInteger(MediaFormat.KEY_PCM_ENCODING,2)!=AudioFormat.ENCODING_PCM_16BIT)return;
                    rate=f.getInteger(MediaFormat.KEY_SAMPLE_RATE);channels=f.getInteger(MediaFormat.KEY_CHANNEL_COUNT);
                }else if(out>=0){
                    if(info.size>0)inspect(codec.getOutputBuffer(out),(int)(info.presentationTimeUs/1000),rate,channels);
                    codec.releaseOutputBuffer(out,false);idle=0;
                    if((info.flags&MediaCodec.BUFFER_FLAG_END_OF_STREAM)!=0)break;
                }else idle++;
            }
            // Do not classify a wholly silent recording as a track to skip.
            if(start>0&&until>=duration-200)finishGap();
        }finally{
            if(codec!=null)codec.release();
            input.release();
        }
    }
}
