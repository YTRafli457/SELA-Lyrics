package studio.rafli.sela.android;

import android.content.Context;
import android.content.pm.*;
import android.os.Bundle;
import java.io.*;
import java.security.MessageDigest;
import java.util.*;
import java.util.zip.*;
import org.json.JSONObject;

// Inspection never executes code. Activation requires a second, explicit consent action.
final class ExtensionInfo {
    private static final String LRCLIB="80d32f56a7ccc6ac82d9b51b0272a53d81688096cf428a11b4816776f20655c1";
    private static final String SPOTIFY="f1f8aed7fdf5c022c72d317420164659f82dd2f59c53f9fb468e122fbc81f6bf";
    private static final String YTM="a12efb320cbf09d33348699b14748a66ca614f360a3d6c2ea69de87c831ccdda";
    private static final String BASE="dev.brahmkshatriya.echo.extension.";
    private static String clean(String value){
        if(value==null)return "";
        return value.substring(0,Math.min(110,value.length())).replaceAll("[\\p{Cntrl}\\p{Cf}]","").trim();
    }
    private static String field(Bundle meta,String key){
        Object v=meta==null?null:meta.get(key);
        return v instanceof String?clean((String)v):"";
    }
    static synchronized JSONObject inspect(Context c,InputStream stream) throws Exception {
        File apk=File.createTempFile("extension-", ".apk",c.getCacheDir());
        try{
            MessageDigest sha=MessageDigest.getInstance("SHA-256");
            try(InputStream in=stream;OutputStream out=new FileOutputStream(apk)){
                byte[] buffer=new byte[16384];int total=0,n;
                while((n=in.read(buffer))!=-1){
                    total+=n;
                    if(total>20*1024*1024||Thread.currentThread().isInterrupted())throw new IOException();
                    sha.update(buffer,0,n);out.write(buffer,0,n);
                }
            }
            StringBuilder digest=new StringBuilder();
            for(byte b:sha.digest())digest.append(String.format(Locale.ROOT,"%02x",b&255));
            try(ZipFile zip=new ZipFile(apk)){
                if(zip.size()>2048||zip.getEntry("AndroidManifest.xml")==null)throw new IOException();
                Set<String> names=new HashSet<>();
                Enumeration<? extends ZipEntry> entries=zip.entries();
                long total=0;
                while(entries.hasMoreElements()){
                    ZipEntry item=entries.nextElement();
                    String path=item.getName();
                    long size=item.getSize();
                    if(size<0||size>32*1024*1024||path.startsWith("/")||path.contains("..")||path.contains("\\")
                        ||!names.add(path)||path.length()>512||(total+=size)>64*1024*1024||
                        (path.equals("AndroidManifest.xml")&&size>262144))throw new IOException();
                }
            }
            PackageInfo p=c.getPackageManager().getPackageArchiveInfo(apk.getPath(),
                PackageManager.GET_META_DATA|PackageManager.GET_CONFIGURATIONS);
            if(p==null||p.applicationInfo==null)throw new IOException();
            Bundle meta=p.applicationInfo.metaData;
            String id=field(meta,"id"),name=field(meta,"name"),kind="",version=field(meta,"version");
            String prefix="dev.brahmkshatriya.echo.";
            if(p.reqFeatures!=null)for(FeatureInfo f:p.reqFeatures){
                if(f.name!=null&&f.name.startsWith(prefix))kind=clean(f.name.substring(prefix.length()));
            }
            String hash=digest.toString(),adapter="";
            if(LRCLIB.equals(hash)&&(BASE+"lrclib_lyrics").equals(p.packageName)){
                adapter="lyrics";name="LRCLIB";kind="lyrics";id="lrclib_lyrics";
            }else if(SPOTIFY.equals(hash)&&(BASE+"spotify").equals(p.packageName)){
                adapter="spotify";name="Spotify";kind="music";id="spotify";
            }else if(YTM.equals(hash)&&(BASE+"Youtube_music").equals(p.packageName)){
                adapter="ytmusic";name="YouTube Music";kind="music";id="Youtube_music";
            }
            if(id.isEmpty()||kind.isEmpty())throw new IOException();
            if(!adapter.isEmpty()){
                File staged=file(c,adapter,true);
                if(!apk.renameTo(staged))throw new IOException("Cannot stage");
            }
            return new JSONObject().put("name",name.isEmpty()?id:name)
                .put("kind",kind).put("version",version.isEmpty()?clean(p.versionName):version)
                .put("id",id).put("author",field(meta,"author")).put("adapter",adapter)
                .put("supported",!adapter.isEmpty()).put("hash",hash);
        }finally{apk.delete();}
    }

    private static String expected(String source) throws IOException {
        switch(source){
            case "ytmusic": return YTM;
            case "spotify": return SPOTIFY;
            case "lyrics": return LRCLIB;
            default: throw new IOException("Unknown source");
        }
    }
    private static File file(Context c,String source,boolean staged) throws IOException {
        expected(source);
        return new File(staged?c.getCacheDir():c.getNoBackupFilesDir(),"source-"+source+".apk");
    }
    private static void verify(File file,String hash) throws Exception {
        if(!file.isFile()||file.length()>20*1024*1024)throw new IOException();
        MessageDigest sha=MessageDigest.getInstance("SHA-256");
        try(InputStream in=new FileInputStream(file)){
            byte[] buf=new byte[32768];int n;
            while((n=in.read(buf))!=-1)sha.update(buf,0,n);
        }
        StringBuilder value=new StringBuilder();
        for(byte b:sha.digest())value.append(String.format(Locale.ROOT,"%02x",b&255));
        if(!hash.equals(value.toString()))throw new IOException("Package changed");
    }
    static synchronized void activate(Context c,String source,String hash) throws Exception {
        if(!expected(source).equals(hash))throw new IOException();
        File staged=file(c,source,true),installed=file(c,source,false);
        File tmp=File.createTempFile("verified-", ".apk",c.getNoBackupFilesDir());
        try{
            try(OutputStream out=new FileOutputStream(tmp);InputStream in=new FileInputStream(staged)){
                if(!tmp.setReadOnly())throw new IOException();
                byte[] buf=new byte[32768];int n;
                while((n=in.read(buf))!=-1)out.write(buf,0,n);
            }
            verify(tmp,hash);
            if(!tmp.renameTo(installed))throw new IOException();
            try{ensure(c,source);}
            catch(Exception|LinkageError e){installed.delete();throw e;}
        }finally{tmp.delete();staged.delete();}
    }
    static synchronized void ensure(Context c,String source) throws Exception {
        if(Host.ready(source))return;
        File installed=file(c,source,false);
        verify(installed,expected(source));
        Host.open(c.getApplicationContext(),source,installed);
    }
    static synchronized void remove(Context c,String source) throws IOException {
        File installed=file(c,source,false);
        if(installed.exists()&&!installed.delete())throw new IOException();
        Host.close(source);
        file(c,source,true).delete();
        c.deleteSharedPreferences("echo_"+source);
    }
    static boolean installed(Context c,String source){
        try{return file(c,source,false).isFile();}catch(IOException e){return false;}
    }
}
