package studio.rafli.sela.android;

import android.content.Context;
import android.content.pm.*;
import android.os.Bundle;
import java.io.*;
import java.security.MessageDigest;
import java.util.*;
import java.util.zip.*;
import org.json.JSONObject;

// Inspect data only. Never install an APK, load DEX/native code, request permissions
// for extensions, extract archive paths, or contact URLs found inside a package.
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
    static JSONObject inspect(Context c,InputStream stream) throws Exception {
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
            return new JSONObject().put("name",name.isEmpty()?id:name)
                .put("kind",kind).put("version",version.isEmpty()?clean(p.versionName):version)
                .put("id",id).put("author",field(meta,"author")).put("adapter",adapter)
                .put("supported",!adapter.isEmpty()).put("hash",hash);
        }finally{apk.delete();}
    }
}
