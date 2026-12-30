package studio.rafli.sela.android;

import android.content.Context;
import android.content.SharedPreferences;
import org.json.*;
import java.util.*;

final class RadioQueue {
    private final Context ctx;
    private final Catalog catalog;
    private final LinkedList<String> history=new LinkedList<>();
    private final SharedPreferences store;
    RadioQueue(Context ctx){
        this.ctx=ctx;
        catalog=Catalog.get(ctx);
        store=ctx.getSharedPreferences("radio",0);
        try{
            JSONArray heard=new JSONArray(store.getString("heard","[]"));
            for(int i=0;i<Math.min(heard.length(),60);i++)history.add(heard.getString(i));
        }catch(JSONException ignored){}
    }
    private static Listening.Song info(JSONObject row){
        return new Listening.Song(row.optString("id"),row.optString("title"),row.optString("artist"),row.optString("album"));
    }
    void heard(JSONObject row){
        if(!"ytmusic".equals(row.optString("extension")))return;
        Listening.Song song=info(row);
        for(String key:new String[]{song.id,song.name}){
            history.remove(key);history.addFirst(key);
        }
        while(history.size()>60)history.removeLast();
        store.edit().putString("heard",new JSONArray(history).toString()).apply();
    }
    Set<String> blocked(List<String> queued){
        Set<String> blocked=new HashSet<>(history);
        for(String id:queued){
            blocked.add(id);
            JSONObject row=catalog.find(id);
            if(row!=null)blocked.add(info(row).name);
        }
        return blocked;
    }
    static final class Result {
        final List<String> ids;
        final boolean local;
        Result(List<String> ids,boolean local){this.ids=ids;this.local=local;}
    }
    Result request(JSONObject seed,Set<String> blocked,List<String> base){
        Listening.Song origin=info(seed);
        List<Listening.Song> pool=new ArrayList<>();
        Random random=new Random();
        try{
            ExtensionInfo.ensure(ctx,"ytmusic");
            catalog.restore(origin.id);
            JSONArray shelves=Host.radio(origin.id);
            if(Thread.currentThread().isInterrupted())return new Result(Collections.emptyList(),false);
            catalog.register(shelves);
            JSONArray items=shelves.getJSONObject(0).getJSONArray("items");
            for(int i=0;i<items.length();i++)pool.add(info(items.getJSONObject(i)));
        }catch(Exception|LinkageError ignored){}
        List<String> related=Listening.mix(origin,pool,blocked,random,8);
        if(!related.isEmpty())return new Result(related,false);

        // If the service cannot supply a radio, only use matching artists or albums.
        pool.clear();
        try{
            JSONArray items=catalog.all();
            for(String key:base){
                JSONObject row=catalog.find(key);
                if(row!=null)items.put(row);
            }
            for(int i=0;i<items.length();i++){
                JSONObject row=items.getJSONObject(i);
                if(!"ytmusic".equals(row.optString("extension")))continue;
                Listening.Song s=info(row);
                if(s.related(origin))pool.add(s);
            }
        }catch(JSONException ignored){}
        Collections.shuffle(pool,random);
        return new Result(Listening.mix(origin,pool,blocked,random,8),true);
    }
}
