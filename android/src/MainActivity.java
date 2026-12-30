package studio.rafli.sela.android;

import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import java.io.*;
import java.net.*;
import java.util.concurrent.*;
import java.util.ArrayList;
import org.json.JSONObject;

public final class MainActivity extends Activity {
    private static final String HOME = "https://appassets.androidplatform.net/";
    private static final int OPEN_LRC = 16, OPEN_PHOTO = 17, SONGS=18, FOLDER=19, EXTENSION=20;
    private final ExecutorService additions=Executors.newSingleThreadExecutor();
    private final Handler main = new Handler(Looper.getMainLooper());
    private final ExecutorService io = Executors.newFixedThreadPool(2);
    private WebView view;
    private android.widget.FrameLayout frame;
    private Future<?> catalogRequest;
    private boolean live, ready, firstCollection=true;
    private SessionSource source;
    private int importId, photoId;
    private String trackId="";
    private Future<?> artwork;
    private Future<?> search;
    private String queryTitle, queryArtist;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        source = new SessionSource(this);
        view = new WebView(this);
        view.setBackgroundColor(0xff100f19);
        if(Build.VERSION.SDK_INT>=30)getWindow().setDecorFitsSystemWindows(false);
        frame=new android.widget.FrameLayout(this);
        frame.setBackgroundColor(0xff100f19);
        frame.addView(view);
        frame.setOnApplyWindowInsetsListener((v,insets)->{
            v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),
                insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());
            return insets.consumeSystemWindowInsets();
        });
        setContentView(frame);
        WebSettings s = view.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setBlockNetworkLoads(true);
        view.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){
                String url=req.getUrl().toString();
                if (url.startsWith(HOME)) {
                    String file=url.substring(HOME.length());
                    if(file.matches("covers/[0-9a-f-]{36}[.]jpg")){
                        try{return new WebResourceResponse("image/jpeg",null,
                            Artwork.picture(MainActivity.this,file.substring(7,43)));}
                        catch(Exception ignored){}
                    }
                    if(file.matches("[A-Za-z0-9_/-]+[.](html|js|css|woff|svg)")){
                        String mime=file.endsWith(".js")?"application/javascript":file.endsWith(".css")?"text/css":
                            file.endsWith(".woff")?"font/woff":file.endsWith(".svg")?"image/svg+xml":"text/html";
                        try {return new WebResourceResponse(mime,file.endsWith(".woff")?null:"utf-8",getAssets().open(file));}
                        catch(Exception ignored){}
                    }
                }
                return new WebResourceResponse("text/plain","utf-8",null);
            }
            @Override public void onPageFinished(WebView v,String url){
                if(url.equals(HOME+"index.html")){ready=true;collection("");refresh();}
            }
        });
        view.addJavascriptInterface(new Bridge(),"Sela");
        view.loadUrl(HOME+"index.html");
    }

    private void send(String method,JSONObject payload){
        if(view!=null&&ready)view.evaluateJavascript("window."+method+"("+payload.toString()+")",null);
    }
    private final Runnable poll=new Runnable(){
        public void run(){
            if(!live||!ready)return;
            try{
                JSONObject data=Playback.current==null?source.readSession():Playback.current.snapshot();
                trackId=data.optString("trackId");
                queryTitle=data.optString("title");queryArtist=data.optString("artist");
                send("session",data);
                String error=Playback.takeError();
                if(error!=null)send("musicEvent",new JSONObject().put("message",error));
            }catch(Exception e){send("session",new JSONObject());}
            main.postDelayed(this,650);
        }
    };
    private void refresh(){main.removeCallbacks(poll);if(live&&ready)main.post(poll);}
    @Override protected void onResume(){super.onResume();live=true;view.onResume();refresh();}
    @Override protected void onPause(){live=false;main.removeCallbacks(poll);view.onPause();super.onPause();}
    @Override protected void onDestroy(){
        source.close();additions.shutdownNow();io.shutdownNow();ready=false;main.removeCallbacksAndMessages(null);
        view.removeJavascriptInterface("Sela");view.destroy();view=null;super.onDestroy();
    }
    @Override public void onBackPressed(){
        if(!ready){moveTaskToBack(true);return;}
        view.evaluateJavascript("window.closeSheet && window.closeSheet()",value->{
            if(!"true".equals(value))moveTaskToBack(true);
        });
    }
    private static String read(InputStream stream,int limit) throws IOException {
        try(InputStream in=stream;ByteArrayOutputStream out=new ByteArrayOutputStream()){
            byte[] buf=new byte[8192];int n;
            while((n=in.read(buf))!=-1){
                if(out.size()+n>limit||Thread.currentThread().isInterrupted())throw new IOException();
                out.write(buf,0,n);
            }
            return out.toString("UTF-8");
        }
    }
    private void result(int id,String type,String text){
        main.post(()->{
            try{send("response",new JSONObject().put("id",id).put("type",type).put("text",text));}
            catch(Exception ignored){}
        });
    }
    private void fetch(int id,String title,String artist){
        if(ExtensionInfo.installed(this,"lyrics")){
            try{
                ExtensionInfo.ensure(this,"lyrics");
                String timed=Host.lyrics(title,artist);
                if(!timed.isEmpty()){result(id,"echo",timed);return;}
            }catch(Exception|LinkageError ignored){}
            if(Thread.currentThread().isInterrupted())return;
        }
        HttpURLConnection conn=null;
        try{
            Uri u=Uri.parse("https://lrclib.net/api/search").buildUpon()
                .appendQueryParameter("track_name",title).appendQueryParameter("artist_name",artist).build();
            conn=(HttpURLConnection)new URL(u.toString()).openConnection();
            conn.setConnectTimeout(6000);conn.setReadTimeout(8000);conn.setInstanceFollowRedirects(false);
            conn.setRequestProperty("User-Agent","SELA Lyrics Android/0.7.0 (https://github.com/YTRafli457/SELA-Lyrics)");
            if(conn.getResponseCode()!=200)throw new IOException();
            result(id,"remote",read(conn.getInputStream(),2097152));
        }catch(Exception e){result(id,"network","");}
        finally{if(conn!=null)conn.disconnect();}
    }
    private void picture(int token,String kind,String jpeg){
        main.post(()->{
            try{send("artwork",new JSONObject().put("token",token).put("kind",kind).put("jpeg",jpeg));}
            catch(Exception ignored){}
        });
    }
    private void notifyUI(String name,String message,JSONObject detail){
        main.post(()->{
            try{send(name,new JSONObject().put("message",message).put("detail",detail));}
            catch(Exception ignored){}
        });
    }
    private void collection(String message){
        io.execute(()->{
            try{
                JSONObject data=new JSONObject().put("songs",Catalog.get(this).all()).put("message",message);
                JSONObject saved=firstCollection?QueueStore.read(this):null;
                main.post(()->{
                    if(firstCollection&&Playback.current==null&&saved!=null)try{data.put("saved",saved);}catch(Exception ignored){}
                    firstCollection=false;send("collection",data);
                });
            }catch(Exception e){notifyUI("musicEvent","Koleksi tidak dapat dibaca.",null);}
        });
    }
    private void chooseFile(String kind){
        if(!live)return;
        boolean folder="folder".equals(kind),extension="extension".equals(kind);
        Intent intent=new Intent(folder?Intent.ACTION_OPEN_DOCUMENT_TREE:Intent.ACTION_OPEN_DOCUMENT);
        intent.putExtra(Intent.EXTRA_LOCAL_ONLY,!"cloud".equals(kind)).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        if(!extension)intent.addFlags(Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
        if("downloads".equals(kind))intent.putExtra(android.provider.DocumentsContract.EXTRA_INITIAL_URI,
            android.provider.DocumentsContract.buildRootUri("com.android.providers.downloads.documents","downloads"));
        if(!folder)intent.addCategory(Intent.CATEGORY_OPENABLE).setType(extension?"*/*":"audio/*")
            .putExtra(Intent.EXTRA_ALLOW_MULTIPLE,!extension);
        try{startActivityForResult(intent,folder?FOLDER:extension?EXTENSION:SONGS);}
        catch(ActivityNotFoundException e){notifyUI("musicEvent","Pemilih berkas tidak tersedia.",null);}
    }
    private void importFiles(int request,int code,Intent data){
        if(code!=RESULT_OK||data==null)return;
        Uri first=data.getData();
        if(request==EXTENSION){
            if(first==null||!"content".equals(first.getScheme())){notifyUI("musicEvent","Berkas tidak valid.",null);return;}
            additions.execute(()->{
                try{
                    JSONObject detail=ExtensionInfo.inspect(this,getContentResolver().openInputStream(first));
                    notifyUI("musicEvent","",detail);
                }catch(Exception e){notifyUI("musicEvent","Ekstensi tidak dikenali. Pilih .eapk yang valid, maksimal 20 MB.",null);}
            });
            return;
        }
        ArrayList<Uri> selected=new ArrayList<>();
        ClipData clips=data.getClipData();
        if(first!=null)selected.add(first);
        if(clips!=null&&request==SONGS){
            for(int i=0;i<clips.getItemCount()&&selected.size()<Catalog.BATCH;i++){
                Uri uri=clips.getItemAt(i).getUri();
                if(uri!=null&&!selected.contains(uri))selected.add(uri);
            }
        }
        notifyUI("musicEvent","Membaca lagu…",null);
        additions.execute(()->{
            try{
                String result=Catalog.get(this).importSelection(selected,request==FOLDER,
                    (n,total)->notifyUI("musicEvent","Membaca lagu "+n+" / "+total,null));
                if(!io.isShutdown())collection(result);
            }catch(Exception e){notifyUI("musicEvent","Impor gagal. Pilih file dari penyimpanan HP.",null);}
        });
    }
    private final class Bridge {
        @JavascriptInterface public String playerSettings(){return new PlayerSettings(MainActivity.this).json();}
        @JavascriptInterface public void preference(String key,String value){
            if(key==null||key.length()>26||value==null||value.length()>20)return;
            new PlayerSettings(MainActivity.this).update(key,value);
            main.post(()->{
                if("remember".equals(key)&&!"true".equals(value))QueueStore.clear(MainActivity.this);
                if(Playback.current!=null)Playback.current.preference(key);
                refresh();
            });
        }
        @JavascriptInterface public void resumeQueue(){main.post(()->{
            if(!live||Playback.current!=null)return;
            io.execute(()->{
                JSONObject saved=QueueStore.read(MainActivity.this);
                main.post(()->{
                    if(!live||Playback.current!=null)return;
                    if(saved==null){notifyUI("musicEvent","Antrean tidak tersedia lagi.",null);return;}
                    Playback.beginSaved(MainActivity.this,saved);
                });
            });
        });}
        @JavascriptInterface public void retainList(int token,String raw){
            if(raw==null||raw.length()>18000)return;
            additions.execute(()->{
                JSONObject reply=new JSONObject();
                try{
                    reply.put("token",token).put("ok",Catalog.get(MainActivity.this).rememberAll(new org.json.JSONArray(raw)));
                }catch(Exception ignored){}
                main.post(()->send("playlistResult",reply));
            });
        }
        @JavascriptInterface public void equalizer(){main.post(()->{
            if(!live)return;
            if(Playback.current==null){notifyUI("musicEvent","Putar lagu di SELA terlebih dahulu.",null);return;}
            int id=Playback.current.sessionId();
            if(id<=0){notifyUI("musicEvent","Tunggu sampai audio siap.",null);return;}
            try{
                startActivity(new Intent(android.media.audiofx.AudioEffect.ACTION_DISPLAY_AUDIO_EFFECT_CONTROL_PANEL)
                    .putExtra(android.media.audiofx.AudioEffect.EXTRA_AUDIO_SESSION,id)
                    .putExtra(android.media.audiofx.AudioEffect.EXTRA_PACKAGE_NAME,getPackageName())
                    .putExtra(android.media.audiofx.AudioEffect.EXTRA_CONTENT_TYPE,android.media.audiofx.AudioEffect.CONTENT_TYPE_MUSIC));
            }catch(RuntimeException e){notifyUI("musicEvent","Panel equaliser sistem tidak tersedia di HP ini.",null);}
        });}
        @JavascriptInterface public void aboutLink(String key){main.post(()->{
            if(!live)return;
            String address="donation".equals(key)?"https://trakteer.id/rafli_firdaus11":
                "source".equals(key)?"https://github.com/YTRafli457/SELA-Lyrics/tree/dev/android-motion-0.7/android":null;
            if(address!=null)try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(address)));}
                catch(RuntimeException e){notifyUI("musicEvent","Tautan tidak bisa dibuka.",null);}
        });}
        @JavascriptInterface public boolean installed(String key){
            return key!=null&&ExtensionInfo.installed(MainActivity.this,key);
        }
        @JavascriptInterface public boolean retain(String id){
            return id!=null&&Catalog.get(MainActivity.this).remember(id);
        }
        @JavascriptInterface public void extension(String key,String hash,boolean enable){
            main.post(()->{
                if(!live||key==null||hash==null)return;
                if(catalogRequest!=null)catalogRequest.cancel(true);
                if(!enable&&Playback.current!=null&&Playback.current.uses(key))Playback.current.command("stop",0);
                additions.execute(()->{
                    JSONObject reply=new JSONObject();
                    try{
                        reply.put("key",key);
                        if(enable)ExtensionInfo.activate(MainActivity.this,key,hash);
                        else ExtensionInfo.remove(MainActivity.this,key);
                        reply.put("ok",true);
                    }catch(Exception|LinkageError ignored){}
                    main.post(()->send("extensionResult",reply));
                });
            });
        }
        @JavascriptInterface public void feed(int token,String key,String mode,String text){
            main.post(()->{
                if(!live||mode==null||text==null||text.length()>200||
                   !("ytmusic".equals(key)||"spotify".equals(key)))return;
                if(catalogRequest!=null)catalogRequest.cancel(true);
                catalogRequest=io.submit(()->{
                    JSONObject payload=new JSONObject();
                    try{
                        payload.put("token",token).put("source",key);
                        ExtensionInfo.ensure(MainActivity.this,key);
                        org.json.JSONArray sections=Host.browse(key,mode,text);
                        if(Thread.currentThread().isInterrupted())return;
                        Catalog.get(MainActivity.this).register(sections);
                        payload.put("sections",sections);
                    }catch(Exception|LinkageError ignored){}
                    main.post(()->send("feedResult",payload));
                });
            });
        }
        @JavascriptInterface public void library(){main.post(()->{if(live)collection("");});}
        @JavascriptInterface public void choose(String kind){main.post(()->chooseFile(kind));}
        @JavascriptInterface public void streamFile(String url,String title,String artist){main.post(()->{
            if(!live)return;
            try{
                String id=Catalog.get(MainActivity.this).addStream(url,title,artist);
                send("streamSaved",new JSONObject().put("id",id));
                collection("");
                Playback.begin(MainActivity.this,id,new org.json.JSONArray().put(id).toString());
            }catch(IllegalStateException full){notifyUI("musicEvent","Koleksi sudah penuh.",null);}
            catch(Exception e){notifyUI("musicEvent","Isi judul dan tautan HTTPS langsung ke file audio tanpa parameter.",null);}
        });}
        @JavascriptInterface public void remote(int generation,String cmd,int value){main.post(()->{
            if(!live||Playback.current!=null)return;
            if(!source.command(generation,cmd,value))
                notifyUI("musicEvent","Kontrol belum tersedia atau lagu sudah berubah.",null);
            main.postDelayed(MainActivity.this::refresh,160);
        });}
        @JavascriptInterface public void begin(String id,String ids){main.post(()->{
            if(live)Playback.begin(MainActivity.this,id,ids);
        });}
        @JavascriptInterface public void control(String action,int value){main.post(()->{
            if(!live)return;
            if(Playback.current!=null)Playback.current.command(action,value);
            refresh();
        });}
        @JavascriptInterface public void queue(){main.post(()->{
            try{if(live&&Playback.current!=null)send("musicQueue",new JSONObject().put("ids",Playback.current.queue())
                .put("items",Catalog.get(MainActivity.this).describe(Playback.current.queue())));}
            catch(Exception ignored){}
        });}
        @JavascriptInterface public void removeSong(String id){main.post(()->{
            if(!live)return;
            if(Playback.current!=null)Playback.current.drop(id);
            additions.execute(()->{
                if(Catalog.get(MainActivity.this).remove(id)&&!io.isShutdown())collection("Dihapus dari koleksi. File asli tetap ada.");
            });
            refresh();
        });}
        @JavascriptInterface public void paired(int token,String id){main.post(()->{
            if(Playback.current==null||!Playback.current.id().equals(id)){result(token,"paired","");return;}
            io.execute(()->{
                try{
                    Uri lrc=Uri.parse(Catalog.get(MainActivity.this).find(id).getString("lrc"));
                    if(!"content".equals(lrc.getScheme()))throw new IOException();
                    result(token,"paired",read(getContentResolver().openInputStream(lrc),262144));
                }catch(Exception ex){result(token,"paired","");}
            });
        });}
        @JavascriptInterface public void spotify(){main.post(()->{
            if(!live||trackId.isEmpty())return;
            try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(Artwork.link(trackId))));}
            catch(ActivityNotFoundException ignored){}
        });}
        @JavascriptInterface public void cover(int token,boolean online,String expected){main.post(()->{
            if(artwork!=null)artwork.cancel(true);
            android.graphics.Bitmap bitmap=source.cover();
            if(!live||!trackId.equals(expected)||(bitmap==null&&(!online||expected.isEmpty()))){
                picture(token,"missing","");return;
            }
            artwork=io.submit(()->{
                try{picture(token,"auto",bitmap!=null?Artwork.encode(bitmap):Artwork.thumbnail(expected));}
                catch(Exception ex){picture(token,"missing","");}
            });
        });}
        @JavascriptInterface public void photo(int token){main.post(()->{
            if(!live)return;
            photoId=token;
            try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"),OPEN_PHOTO);}
            catch(ActivityNotFoundException e){picture(token,"bad","");}
        });}

        @JavascriptInterface public boolean broadcastOnly(){return source.broadcastOnly();}
        @JavascriptInterface public void settings(){main.post(()->{if(live)source.settings();});}
        @JavascriptInterface public void fullscreen(boolean active){main.post(()->{
            if(view==null)return;
            Window window=getWindow();
            if(active)window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            if(Build.VERSION.SDK_INT>=30){
                WindowInsetsController bars=window.getInsetsController();
                if(bars==null)return;
                bars.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                if(active)bars.hide(WindowInsets.Type.systemBars());
                else bars.show(WindowInsets.Type.systemBars());
            }else{
                window.getDecorView().setSystemUiVisibility(active ?
                    View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN |
                    View.SYSTEM_UI_FLAG_HIDE_NAVIGATION : View.SYSTEM_UI_FLAG_VISIBLE);
            }
        });}
        @JavascriptInterface public void lookup(int id,String title,String artist){main.post(()->{
            if(!live||title==null||artist==null||!title.equals(queryTitle)||!artist.equals(queryArtist)){result(id,"network","");return;}
            if(search!=null)search.cancel(true);
            search=io.submit(()->fetch(id,title,artist));
        });}
        @JavascriptInterface public void open(int id){main.post(()->{
            if(!live)return;
            importId=id;
            try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),OPEN_LRC);}
            catch(ActivityNotFoundException e){result(id,"bad","");}
        });}
    }
    @Override protected void onActivityResult(int request,int code,Intent data){
        super.onActivityResult(request,code,data);
        if(request==SONGS||request==FOLDER||request==EXTENSION){importFiles(request,code,data);return;}
        if(request==OPEN_PHOTO){
            int token=photoId;
            Uri photo=data==null?null:data.getData();
            if(code!=RESULT_OK||photo==null){picture(token,"cancel","");return;}
            if(!"content".equals(photo.getScheme())){picture(token,"bad","");return;}
            io.execute(()->{
                try{picture(token,"photo",Artwork.local(getContentResolver().openInputStream(photo)));}
                catch(Exception e){picture(token,"bad","");}
            });
            return;
        }
        if(request!=OPEN_LRC)return;
        int id=importId;Uri uri=data==null?null:data.getData();
        if(code!=RESULT_OK||uri==null){result(id,"cancel","");return;}
        if(!"content".equals(uri.getScheme())){result(id,"bad","");return;}
        io.execute(()->{
            try{result(id,"local",read(getContentResolver().openInputStream(uri),262144));}
            catch(Exception e){result(id,"bad","");}
        });
    }
}
