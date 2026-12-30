package studio.rafli.sela.android;

import android.content.*;
import org.json.*;
import java.util.*;
import java.util.concurrent.*;

// Restoring the queue must not start audio, contact a provider or save signed stream URLs.
final class QueueStore {
    private static final ExecutorService writer=Executors.newSingleThreadExecutor();
    private static SharedPreferences prefs(Context ctx){return ctx.getSharedPreferences("play_queue",0);}
    static void clear(Context ctx){
        Context app=ctx.getApplicationContext();
        writer.execute(()->prefs(app).edit().remove("queue").remove("position").apply());
    }
    static void save(Context ctx,List<String> order,List<String> original,String id,int time,boolean shuffle,int repeat){
        Context app=ctx.getApplicationContext();
        List<String> list=new ArrayList<>(order),base=new ArrayList<>(original);
        writer.execute(()->{
            try{
                Catalog catalog=Catalog.get(app);
                Set<String> ids=new LinkedHashSet<>(list);ids.addAll(base);
                JSONArray refs=new JSONArray();
                int size=0;
                for(String key:ids){
                    JSONObject ref=catalog.temporary(key);
                    if(ref!=null){
                        size+=ref.toString().length();
                        if(size>1800000)break;
                        refs.put(ref);
                    }
                }
                JSONObject saved=new JSONObject().put("id",id).put("shuffle",shuffle).put("repeat",repeat)
                    .put("ids",new JSONArray(list)).put("original",new JSONArray(base)).put("refs",refs);
                prefs(app).edit().putString("queue",saved.toString()).putInt("position",time).apply();
            }catch(Exception ignored){}
        });
    }
    static void progress(Context ctx,int time){
        Context app=ctx.getApplicationContext();
        writer.execute(()->prefs(app).edit().putInt("position",time).apply());
    }
    static JSONObject read(Context ctx){
        if(!new PlayerSettings(ctx).remember)return null;
        SharedPreferences db=prefs(ctx);
        String raw=db.getString("queue",null);
        if(raw==null)return null;
        try{
            Catalog catalog=Catalog.get(ctx);
            JSONObject saved=new JSONObject(raw);
            JSONArray refs=saved.getJSONArray("refs");
            for(int i=0;i<refs.length();i++)catalog.restoreTemporary(refs.getJSONObject(i));
            saved.remove("refs");
            String id=saved.getString("id");
            if(catalog.find(id)==null)return null;
            for(String field:new String[]{"ids","original"}){
                JSONArray old=saved.getJSONArray(field),valid=new JSONArray();
                for(int i=0;i<old.length();i++)if(catalog.find(old.optString(i))!=null)valid.put(old.optString(i));
                saved.put(field,valid);
            }
            return saved.put("position",db.getInt("position",0)).put("items",catalog.describe(saved.getJSONArray("ids")));
        }catch(Exception e){return null;}
    }
}
