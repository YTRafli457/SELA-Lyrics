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
import org.json.JSONObject;

public final class MainActivity extends Activity {
    private static final String HOME = "https://appassets.androidplatform.net/";
    private static final int OPEN_LRC = 16, OPEN_PHOTO = 17;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final ExecutorService io = Executors.newFixedThreadPool(2);
    private WebView view;
    private boolean live, ready;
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
        android.widget.FrameLayout frame=new android.widget.FrameLayout(this);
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
                    if(file.matches("[A-Za-z0-9_/-]+[.](html|js|css|woff|svg)")){
                        String mime=file.endsWith(".js")?"application/javascript":file.endsWith(".css")?"text/css":
                            file.endsWith(".woff")?"font/woff":file.endsWith(".svg")?"image/svg+xml":"text/html";
                        try {return new WebResourceResponse(mime,file.endsWith(".woff")?null:"utf-8",getAssets().open(file));}
                        catch(IOException ignored){}
                    }
                }
                return new WebResourceResponse("text/plain","utf-8",null);
            }
            @Override public void onPageFinished(WebView v,String url){
                if(url.equals(HOME+"index.html")){ready=true;refresh();}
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
                JSONObject data=source.readSession();
                trackId=data.optString("trackId");
                queryTitle=data.optString("title");queryArtist=data.optString("artist");
                send("session",data);
            }catch(Exception e){send("session",new JSONObject());}
            main.postDelayed(this,650);
        }
    };
    private void refresh(){main.removeCallbacks(poll);if(live&&ready)main.post(poll);}
    @Override protected void onResume(){super.onResume();live=true;view.onResume();refresh();}
    @Override protected void onPause(){live=false;main.removeCallbacks(poll);view.onPause();super.onPause();}
    @Override protected void onDestroy(){
        source.close();io.shutdownNow();ready=false;main.removeCallbacksAndMessages(null);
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
        HttpURLConnection conn=null;
        try{
            Uri u=Uri.parse("https://lrclib.net/api/search").buildUpon()
                .appendQueryParameter("track_name",title).appendQueryParameter("artist_name",artist).build();
            conn=(HttpURLConnection)new URL(u.toString()).openConnection();
            conn.setConnectTimeout(6000);conn.setReadTimeout(8000);conn.setInstanceFollowRedirects(false);
            conn.setRequestProperty("User-Agent","SELA Lyrics Android/0.2.1 (https://github.com/YTRafli457/SELA-Lyrics)");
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
    private final class Bridge {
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
