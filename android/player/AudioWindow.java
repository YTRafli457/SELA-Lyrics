package studio.rafli.sela.android;

import android.media.MediaDataSource;
import dev.brahmkshatriya.echo.common.models.NetworkRequest;
import java.io.*;
import java.net.*;
import java.util.Map;
import javax.net.ssl.SSLException;

// One small, transient window per active source. Only the host's validated HTTPS GETs.
final class AudioWindow extends MediaDataSource {
    private final NetworkRequest request;
    private final byte[] data;
    private static final class Block {
        final long start;
        final byte[] bytes;
        Block(long start,byte[] bytes){this.start=start;this.bytes=bytes;}
    }
    private final java.util.ArrayDeque<Block> previous=new java.util.ArrayDeque<>();
    private long start;
    private int count;
    private volatile long length=-1;
    private volatile HttpURLConnection connection;
    private volatile boolean closed;
    volatile String problem="";
    volatile String phase="koneksi";
    AudioWindow(NetworkRequest r,boolean extra){request=r;data=new byte[(extra?384:128)*1024];}
    @Override public long getSize(){return length;}
    @Override public void close(){
        closed=true;
        HttpURLConnection c=connection;
        if(c!=null)new Thread(c::disconnect,"audio-close").start();
    }
    private IOException error(String msg){problem=msg;return new IOException(msg);}
    private void fill(long pos)throws IOException{
        phase="koneksi";
        HttpURLConnection c=(HttpURLConnection)new URL(request.getUrl()).openConnection();
        connection=c;
        try{
            if(closed)throw new IOException();
            c.setInstanceFollowRedirects(false);
            c.setUseCaches(false);
            c.setConnectTimeout(6000);c.setReadTimeout(7000);
            for(Map.Entry<String,String> h:request.getHeaders().entrySet())
                c.setRequestProperty(h.getKey(),h.getValue());
            c.setRequestProperty("Accept-Encoding","identity");
            c.setRequestProperty("Range","bytes="+pos+"-"+(pos+data.length-1));
            int status=c.getResponseCode();
            if(status!=206&&status!=200)throw error("HTTP "+status);
            if(status==206){
                String range=c.getHeaderField("Content-Range");
                if(range==null||!range.startsWith("bytes "+pos+"-"))throw error("Rentang data salah");
                String total=range.substring(range.lastIndexOf('/')+1);
                if(total.matches("[0-9]{1,16}"))length=Long.parseLong(total);
            }else{
                if(pos!=0)throw error("Server tanpa dukungan seek");
                length=c.getContentLengthLong();
            }
            phase="baca";
            start=pos;count=0;
            try(InputStream in=c.getInputStream()){
                while(count<data.length&&!closed){
                    int n=in.read(data,count,data.length-count);
                    if(n<0)break;
                    count+=n;
                }
            }
            if(count==0||closed)throw error("Data kosong");
            if(length<0&&status==200&&count<data.length)length=count;
            phase="dekoder";
        }catch(UnknownHostException e){throw error("DNS");}
        catch(SSLException e){throw error("TLS");}
        catch(SocketTimeoutException e){throw error("Timeout "+phase);}
        catch(IOException e){if(problem.isEmpty())problem="I/O "+phase;throw e;}
        finally{connection=null;c.disconnect();}
    }
    @Override public synchronized int readAt(long pos,byte[] dst,int offset,int size)throws IOException{
        if(closed||pos<0)throw new IOException();
        if(size==0)return 0;
        if(length>=0&&pos>=length)return -1;
        if(pos<start||pos>=start+count){
            for(Block block:previous)if(pos>=block.start&&pos<block.start+block.bytes.length){
                int at=(int)(pos-block.start),n=Math.min(size,block.bytes.length-at);
                System.arraycopy(block.bytes,at,dst,offset,n);
                return n;
            }
            if(count>0){
                if(previous.size()>=3)previous.removeFirst();
                previous.addLast(new Block(start,java.util.Arrays.copyOf(data,count)));
            }
            fill(pos);
        }
        int from=(int)(pos-start),n=Math.min(size,count-from);
        System.arraycopy(data,from,dst,offset,n);
        return n;
    }
}
