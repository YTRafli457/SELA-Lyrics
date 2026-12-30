package studio.rafli.sela.android;

import android.content.*;
import android.database.Cursor;
import android.media.MediaMetadataRetriever;
import android.net.Uri;
import android.provider.DocumentsContract;
import android.provider.DocumentsContract.Document;
import android.provider.OpenableColumns;
import android.util.Base64;

import java.io.*;
import java.util.*;
import org.json.*;

// SAF grants are scoped to the files or folder chosen by the user. The WebView sees
// opaque keys, not the content URIs. This class never edits or deletes a source file.
final class Catalog {
    static final int LIMIT=1200, BATCH=300;
    private static final String DB="library";
    private final Context app;
    private final SharedPreferences prefs;
    private final Map<String,JSONObject> items=new LinkedHashMap<>();
    private final Map<String,JSONObject> results=new LinkedHashMap<String,JSONObject>(){
        protected boolean removeEldestEntry(Map.Entry<String,JSONObject> e){return size()>1800;}
    };
    private final Map<String,String> seen=new HashMap<>();
    private static Catalog instance;
    static synchronized Catalog get(Context context){
        if(instance==null)instance=new Catalog(context.getApplicationContext());
        return instance;
    }
    private Catalog(Context c){
        app=c;
        prefs=c.getSharedPreferences(DB,0);
        try{
            JSONArray saved=new JSONArray(prefs.getString("songs","[]"));
            for(int i=0;i<saved.length()&&i<LIMIT;i++){
                JSONObject song=saved.getJSONObject(i);
                if(song.has("extension")){
                    try{Host.restore(song);}catch(Exception invalid){continue;}
                }else seen.put(identity(Uri.parse(song.getString("uri"))),song.getString("id"));
                items.put(song.getString("id"),song);
            }
        }catch(JSONException ignored){}
    }
    // A document can be picked both directly and under a tree grant.
    private String identity(Uri uri){
        try{
            if(DocumentsContract.isDocumentUri(app,uri))
                return DocumentsContract.buildDocumentUri(uri.getAuthority(),DocumentsContract.getDocumentId(uri)).toString();
        }catch(RuntimeException ignored){}
        return uri.toString();
    }
    synchronized String addStream(String raw,String name,String artist) throws JSONException {
        String url=Streaming.audio(raw).toString(),title=clean(name);
        if(title.isEmpty())throw new IllegalArgumentException();
        if(seen.containsKey(url))return seen.get(url);
        if(items.size()>=LIMIT)throw new IllegalStateException();
        String id=UUID.randomUUID().toString();
        JSONObject item=new JSONObject().put("id",id).put("title",title).put("artist",clean(artist))
            .put("album","").put("duration",0).put("hasCover",false).put("paired",false)
            .put("uri",url).put("stream",true);
        items.put(id,item);seen.put(url,id);save();return id;
    }
    synchronized void duration(String id,int ms){
        JSONObject item=items.get(id);
        if(ms<1||item==null||!item.optBoolean("stream")||item.optInt("duration")==ms)return;
        try{item.put("duration",ms);save();}catch(JSONException ignored){}
    }
    synchronized void register(JSONArray shelves) throws JSONException {
        for(int i=0;i<shelves.length();i++){
            JSONArray rows=shelves.getJSONObject(i).getJSONArray("items");
            for(int j=0;j<rows.length();j++){
                JSONObject row=rows.getJSONObject(j);
                if("track".equals(row.getString("kind")))results.put(row.getString("id"),row);
            }
        }
    }
    synchronized JSONObject find(String id){
        return items.containsKey(id)?items.get(id):results.get(id);
    }
    synchronized JSONObject temporary(String id){
        if(items.containsKey(id)||!results.containsKey(id))return null;
        try{return Host.record(id);}catch(Exception ignored){return null;}
    }
    synchronized void restoreTemporary(JSONObject ref){
        try{
            if(items.containsKey(ref.getString("id")))return;
            Host.restore(ref);
            results.put(ref.getString("id"),ref);
        }catch(Exception ignored){}
    }
    synchronized boolean rememberAll(JSONArray ids){
        if(ids.length()<1||ids.length()>BATCH)return false;
        Map<String,JSONObject> add=new LinkedHashMap<>();
        for(int i=0;i<ids.length();i++){
            String id=ids.optString(i);
            if(items.containsKey(id)||add.containsKey(id))continue;
            JSONObject ref=temporary(id);
            if(ref==null||ref.toString().length()>16384||items.size()+add.size()>=LIMIT)return false;
            add.put(id,ref);
        }
        items.putAll(add);save();return true;
    }
    synchronized boolean remember(String id){
        if(items.containsKey(id))return true;
        if(!results.containsKey(id)||items.size()>=LIMIT)return false;
        try{
            JSONObject record=Host.record(id);
            if(record==null||record.toString().length()>16384)return false;
            items.put(id,record);save();return true;
        }catch(Exception e){return false;}
    }
    synchronized JSONObject localMatch(JSONObject ref){
        String artist=ref.optString("artist").trim(),name=ref.optString("title").trim();
        if(artist.isEmpty()||name.isEmpty())return null;
        for(JSONObject item:items.values()){
            if(item.optBoolean("stream")||!artist.equalsIgnoreCase(item.optString("artist").trim())||
                !name.equalsIgnoreCase(item.optString("title").trim()))continue;
            long duration=ref.optLong("duration");
            if(duration==0||Math.abs(item.optLong("duration")-duration)<3500)return item;
        }
        return null;
    }
    synchronized void restore(String id) {
        JSONObject item=find(id);
        if(item!=null&&item.has("reference"))Host.restore(item);
    }
    synchronized JSONArray all() throws JSONException {
        return describe(new JSONArray(items.keySet()));
    }
    synchronized JSONArray describe(JSONArray ids) throws JSONException {
        JSONArray list=new JSONArray();
        for(int i=0;i<ids.length();i++){
            JSONObject song=find(ids.optString(i));
            if(song==null)continue;
            JSONObject publicData=new JSONObject();
            for(String name:new String[]{"id","title","artist","album","duration","hasCover","paired","stream","extension","kind"})
                publicData.put(name,song.opt(name));
            list.put(publicData);
        }
        return list;
    }
    synchronized void save(){
        prefs.edit().putString("songs",new JSONArray(items.values()).toString()).apply();
    }
    private void releaseIfUnused(String grant){
        for(JSONObject row:items.values())if(grant.equals(row.optString("grant")))return;
        try{app.getContentResolver().releasePersistableUriPermission(Uri.parse(grant),Intent.FLAG_GRANT_READ_URI_PERMISSION);}
        catch(RuntimeException ignored){}
    }
    synchronized boolean remove(String id){
        JSONObject song=items.remove(id);
        if(song==null)return false;
        if(!song.has("extension"))seen.remove(identity(Uri.parse(song.optString("uri"))));
        if(!song.optBoolean("stream"))releaseIfUnused(song.optString("grant"));
        cover(app,id).delete();
        save();return true;
    }
    static File cover(Context c,String id){
        if(id==null||!id.matches("[0-9a-f-]{36}"))throw new IllegalArgumentException();
        return new File(c.getFilesDir(),id+".jpg");
    }
    private static String clean(String s){
        return s==null?"":s.substring(0,Math.min(200,s.length())).replaceAll("[\\p{Cntrl}]"," ").trim();
    }
    private String filename(Uri uri){
        try(Cursor c=app.getContentResolver().query(uri,new String[]{OpenableColumns.DISPLAY_NAME},null,null,null)){
            if(c!=null&&c.moveToFirst())return clean(c.getString(0));
        }catch(RuntimeException ignored){}
        return "";
    }
    private static String stem(String name){return name.replaceFirst("[.][^.]+$","");}
    static final class Entry {
        final Uri uri,grant;
        final String name;
        final Uri lyrics;
        Entry(Uri u,Uri g,String n,Uri l){uri=u;grant=g;name=n;lyrics=l;}
    }
    private void folder(Uri root,String parent,List<Entry> files,Set<String> visited,int depth) throws Exception {
        if(depth>8||files.size()>=BATCH||visited.size()>=120||!visited.add(parent))return;
        ArrayList<String> sub=new ArrayList<>();
        Map<String,Uri> lyrics=new HashMap<>();
        List<Entry> songs=new ArrayList<>();
        String[] cols={Document.COLUMN_DOCUMENT_ID,Document.COLUMN_DISPLAY_NAME,Document.COLUMN_MIME_TYPE};
        Uri children=DocumentsContract.buildChildDocumentsUriUsingTree(root,parent);
        try(Cursor c=app.getContentResolver().query(children,cols,null,null,null)){
            for(int n=0;c!=null&&n<5000&&c.moveToNext();n++){
                String docId=c.getString(0),name=clean(c.getString(1)),mime=c.getString(2);
                if(Document.MIME_TYPE_DIR.equals(mime)){sub.add(docId);continue;}
                Uri uri=DocumentsContract.buildDocumentUriUsingTree(root,docId);
                if(name.toLowerCase(Locale.ROOT).endsWith(".lrc"))lyrics.put(stem(name).toLowerCase(Locale.ROOT),uri);
                else if((mime!=null&&mime.startsWith("audio/"))||name.matches("(?i).+[.](mp3|flac|wav|m4a|ogg|opus|aac)"))
                    songs.add(new Entry(uri,root,name,null));
            }
        }
        for(Entry e:songs){
            if(files.size()>=BATCH)return;
            files.add(new Entry(e.uri,root,e.name,lyrics.get(stem(e.name).toLowerCase(Locale.ROOT))));
        }
        for(String child:sub){
            if(files.size()>=BATCH||Thread.currentThread().isInterrupted())return;
            folder(root,child,files,visited,depth+1);
        }
    }
    interface Progress {void at(int loaded,int total);}
    String importSelection(List<Uri> selected,boolean tree,Progress progress){
        List<Entry> files=new ArrayList<>();
        int skipped=0,added=0;
        Set<String> grants=new HashSet<>();
        for(Uri uri:selected){
            if(files.size()>=BATCH)break;
            try{
                if(!"content".equals(uri.getScheme()))throw new IOException();
                app.getContentResolver().takePersistableUriPermission(uri,Intent.FLAG_GRANT_READ_URI_PERMISSION);
                grants.add(uri.toString());
                if(tree)folder(uri,DocumentsContract.getTreeDocumentId(uri),files,new HashSet<>(),0);
                else files.add(new Entry(uri,uri,filename(uri),null));
            }catch(Exception e){skipped++;}
        }
        int done=0;
        for(Entry e:files){
            if(Thread.currentThread().isInterrupted())break;
            if(add(e))added++;else skipped++;
            if(++done%5==0)progress.at(done,files.size());
        }
        synchronized(this){save();for(String uri:grants)releaseIfUnused(uri);}
        return added+" lagu ditambahkan atau diperbarui"+(skipped>0?" · "+skipped+" duplikat atau tidak terbaca":"")+
            (files.size()>=BATCH?" · Maksimal 300 per impor":"");
    }
    boolean add(Entry e){
        String uri=e.uri.toString(),identity=identity(e.uri);
        synchronized(this){
            JSONObject old=items.get(seen.get(identity));
            if(old!=null){
                if(e.lyrics!=null&&!old.optBoolean("paired")){
                    try{
                        String grant=old.getString("grant");
                        old.put("uri",uri).put("grant",e.grant.toString()).put("paired",true).put("lrc",e.lyrics.toString());
                        releaseIfUnused(grant);
                        return true;
                    }catch(JSONException ignored){}
                }
                return false;
            }
            if(items.size()>=LIMIT)return false;
        }
        MediaMetadataRetriever meta=new MediaMetadataRetriever();
        String id=UUID.randomUUID().toString();
        try{
            if(!"content".equals(e.uri.getScheme()))return false;
            meta.setDataSource(app,e.uri);
            if(!"yes".equals(meta.extractMetadata(MediaMetadataRetriever.METADATA_KEY_HAS_AUDIO)))return false;
            String title=clean(meta.extractMetadata(MediaMetadataRetriever.METADATA_KEY_TITLE));
            String artist=clean(meta.extractMetadata(MediaMetadataRetriever.METADATA_KEY_ARTIST));
            String album=clean(meta.extractMetadata(MediaMetadataRetriever.METADATA_KEY_ALBUM));
            if(title.isEmpty())title=stem(e.name);
            if(artist.isEmpty()&&title.contains(" - ")){
                String[] parts=title.split(" - ",2);artist=parts[0];title=parts[1];
            }
            long duration=Long.parseLong(meta.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION));
            if(duration<1||duration>Integer.MAX_VALUE||title.isEmpty())return false;
            File file=cover(app,id);
            try{
                byte[] picture=meta.getEmbeddedPicture();
                if(picture!=null&&picture.length<=8388608){
                    byte[] data=Base64.decode(Artwork.image(picture),Base64.NO_WRAP);
                    try(FileOutputStream out=new FileOutputStream(file)){out.write(data);}
                }
            }catch(Exception ignored){file.delete();}
            JSONObject song=new JSONObject().put("id",id).put("uri",uri).put("grant",e.grant.toString())
                .put("title",title).put("artist",artist).put("album",album).put("duration",duration)
                .put("hasCover",file.isFile()).put("paired",e.lyrics!=null)
                .put("lrc",e.lyrics==null?"":e.lyrics.toString());
            synchronized(this){items.put(id,song);seen.put(identity,id);if(items.size()%20==0)save();}
            return true;
        }catch(Exception ignored){return false;}
        finally{try{meta.release();}catch(Exception ignored){}}
    }
}
