package studio.rafli.sela.android;
import android.content.Context;

import android.graphics.*;
import android.util.Base64;
import java.io.*;
import java.net.*;
import org.json.JSONObject;

// No audio, embedded HTML, executable data, arbitrary hosts or redirects.
final class Artwork {
    private static final String BASE="https://open.spotify.com/track/";
    static String trackId(String uri){
        return uri!=null&&uri.matches("spotify:track:[A-Za-z0-9]{22}")?uri.substring(14):"";
    }
    static String link(String id){return BASE+id;}
    private static byte[] bytes(InputStream stream,int max) throws IOException {
        if(stream==null)throw new IOException();
        try(InputStream in=stream;ByteArrayOutputStream out=new ByteArrayOutputStream()){
            byte[] buf=new byte[8192];int size;
            while((size=in.read(buf))!=-1){
                if(out.size()+size>max||Thread.currentThread().isInterrupted())throw new IOException();
                out.write(buf,0,size);
            }
            return out.toByteArray();
        }
    }
    private static byte[] get(String url,int limit,String type) throws IOException{
        HttpURLConnection c=(HttpURLConnection)new URL(url).openConnection();
        try{
            c.setInstanceFollowRedirects(false);c.setUseCaches(false);
            c.setConnectTimeout(4500);c.setReadTimeout(6000);
            if(c.getResponseCode()!=200||c.getContentType()==null||!c.getContentType().startsWith(type))throw new IOException();
            return bytes(c.getInputStream(),limit);
        }finally{c.disconnect();}
    }
    static InputStream picture(Context context,String id) throws IOException {
        File local=Catalog.cover(context,id);
        if(local.isFile())return new FileInputStream(local);
        Catalog.get(context).restore(id);
        String url=Host.imageUrl(id);
        if(url==null||url.length()>4096)throw new IOException();
        URL u=new URL(url);
        String domain=u.getHost().toLowerCase(java.util.Locale.ROOT);
        if(new PrivacyFilter(true).block(domain))throw new IOException();
        if(!"https".equals(u.getProtocol())||u.getUserInfo()!=null||u.getPort()!=-1||
            !(domain.endsWith(".ytimg.com")||domain.endsWith(".googleusercontent.com")||
            domain.endsWith(".scdn.co")||domain.endsWith(".spotifycdn.com")||
            domain.endsWith(".ggpht.com")))throw new IOException();
        File recent=new File(context.getCacheDir(),"art-"+id+".jpg");
        if(recent.isFile())return new FileInputStream(recent);
        byte[] jpeg=Base64.decode(image(get(url,2097152,"image/")),Base64.NO_WRAP);
        File tmp=File.createTempFile("art-",".tmp",context.getCacheDir());
        try{
            try(FileOutputStream out=new FileOutputStream(tmp)){out.write(jpeg);}
            if(tmp.renameTo(recent)){
                File[] files=context.getCacheDir().listFiles((d,name)->name.startsWith("art-")&&name.endsWith(".jpg"));
                if(files!=null&&files.length>300){
                    java.util.Arrays.sort(files,java.util.Comparator.comparingLong(File::lastModified));
                    for(int i=0;i<files.length-240;i++)files[i].delete();
                }
            }
        }finally{tmp.delete();}
        return new ByteArrayInputStream(jpeg);
    }
    static String thumbnail(String id) throws Exception{
        if(id==null||!id.matches("[a-zA-Z0-9]{22}"))throw new IOException();
        String query="https://open.spotify.com/oembed?url="+URLEncoder.encode(link(id),"UTF-8");
        JSONObject data=new JSONObject(new String(get(query,32768,"application/json"),"UTF-8"));
        String src=data.getString("thumbnail_url");
        if(!src.matches("https://i[.]scdn[.]co/image/[a-fA-F0-9]{40}"))throw new IOException();
        return image(get(src,2097152,"image/"));
    }
    static String local(InputStream stream) throws IOException{return image(bytes(stream,12582912));}
    static String image(byte[] encoded) throws IOException {
        BitmapFactory.Options opts=new BitmapFactory.Options();
        opts.inJustDecodeBounds=true;
        BitmapFactory.decodeByteArray(encoded,0,encoded.length,opts);
        if(opts.outWidth<1||opts.outHeight<1||(long)opts.outWidth*opts.outHeight>50000000L)throw new IOException();
        opts.inJustDecodeBounds=false;
        opts.inSampleSize=1;
        while(Math.max(opts.outWidth,opts.outHeight)/opts.inSampleSize>1024)opts.inSampleSize*=2;
        Bitmap bitmap=BitmapFactory.decodeByteArray(encoded,0,encoded.length,opts);
        try{return encode(bitmap);}
        finally{if(bitmap!=null)bitmap.recycle();}
    }
    static String encode(Bitmap b) throws IOException{
        if(b==null||b.isRecycled())throw new IOException();
        float scale=Math.min(1f,640f/Math.max(b.getWidth(),b.getHeight()));
        Bitmap thumb=Bitmap.createScaledBitmap(b,Math.max(1,Math.round(scale*b.getWidth())),
            Math.max(1,Math.round(scale*b.getHeight())),true);
        try(ByteArrayOutputStream out=new ByteArrayOutputStream()){
            if(!thumb.compress(Bitmap.CompressFormat.JPEG,90,out))throw new IOException();
            return Base64.encodeToString(out.toByteArray(),Base64.NO_WRAP);
        }finally{if(thumb!=b)thumb.recycle();}
    }
}
