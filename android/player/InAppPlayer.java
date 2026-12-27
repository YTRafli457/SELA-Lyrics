package studio.rafli.sela.android;

import android.app.AlertDialog;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.*;
import android.graphics.drawable.*;
import android.net.Uri;
import android.os.*;
import android.text.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.ByteArrayInputStream;
import java.util.*;
import org.json.*;

/** Unprivileged, foreground-only browser. No app bridge or local-file access. */
final class InAppPlayer extends LinearLayout {
    private final MainActivity host;
    private final String key,source,base;
    private final SharedPreferences preferences;
    private final JSONObject options;
    private final ArrayList<String> playlists=new ArrayList<>();
    private final TextView title,save,mode,shield,step,notice;
    private final ProgressBar progress;
    private final FrameLayout surface;
    private final Handler ui=new Handler(Looper.getMainLooper());
    private volatile PrivacyFilter filter;
    private WebView web;
    private AlertDialog dialog;
    private Uri page,selected,embedded;
    private boolean dismissed;
    private String name="";
    private static final int PAPER=0xfff5f3ff, MINT=0xff9aecd2, MUTED=0xffc5bfdb, DARK=0xff14121e;
    private int dp(int n){return Math.round(getResources().getDisplayMetrics().density*n);}
    private TextView label(LinearLayout row,String text,int weight,int color,View.OnClickListener action){
        TextView b=new TextView(host);
        b.setTypeface(Typeface.create("sans-serif-medium",Typeface.NORMAL));
        b.setTextColor(color);b.setTextSize(14);b.setText(text);b.setSingleLine();
        b.setEllipsize(TextUtils.TruncateAt.END);b.setGravity(Gravity.CENTER);
        b.setPadding(dp(7),0,dp(7),0);
        if(action!=null){
            b.setMinWidth(dp(44));b.setOnClickListener(action);b.setFocusable(true);
            b.setBackgroundResource(android.R.drawable.list_selector_background);
        }
        row.addView(b,new LayoutParams(weight==0?LayoutParams.WRAP_CONTENT:0,dp(48),weight));
        return b;
    }
    private LinearLayout bar(){
        LinearLayout row=new LinearLayout(host);
        row.setGravity(Gravity.CENTER_VERTICAL);row.setPadding(dp(4),0,dp(4),0);
        addView(row,LayoutParams.MATCH_PARENT,dp(50));
        return row;
    }
    private void hint(String value){notice.setText(value);notice.setVisibility(value.isEmpty()?GONE:VISIBLE);}
    private void toast(String value){Toast.makeText(host,value,Toast.LENGTH_SHORT).show();}
    InAppPlayer(MainActivity activity,String key,String term,JSONObject opts){
        super(activity);
        host=activity;this.key=key;options=opts;
        source="spotify".equals(key)?"Spotify":"YouTube";
        base="https://"+host.getPackageName()+"/";
        preferences=host.getSharedPreferences("web-shields",Context.MODE_PRIVATE);
        JSONArray names=opts.optJSONArray("lists");
        if(names!=null)for(int i=0;i<names.length();i++)playlists.add(names.optString(i));
        setOrientation(VERTICAL);setBackgroundColor(DARK);setClickable(true);
        LinearLayout top=bar();
        TextView close=label(top,"×",0,PAPER,v->host.closePlayer());
        close.setTextSize(25);close.setContentDescription("Tutup pemutar");
        title=label(top,source,1,PAPER,null);title.setTextSize(16);title.setGravity(Gravity.START|Gravity.CENTER_VERTICAL);
        shield=label(top,"",0,MINT,v->privacy());
        shield.setCompoundDrawablePadding(dp(3));
        save=label(top,"＋ Playlist",0,0xffdac5ff,v->saveSelection());
        save.setContentDescription("Simpan ke playlist");
        progress=new ProgressBar(host,null,android.R.attr.progressBarStyleHorizontal);
        progress.setMax(100);addView(progress,LayoutParams.MATCH_PARENT,dp(2));
        surface=new FrameLayout(host);surface.setBackgroundColor(0xff101015);
        addView(surface,new LayoutParams(LayoutParams.MATCH_PARENT,0,1));
        notice=new TextView(host);notice.setTextSize(12);notice.setTextColor(MUTED);
        notice.setGravity(Gravity.CENTER);notice.setPadding(dp(10),dp(5),dp(10),dp(3));
        addView(notice,LayoutParams.MATCH_PARENT,LayoutParams.WRAP_CONTENT);
        LinearLayout bottom=bar();
        TextView back=label(bottom,"‹",0,PAPER,v->back());back.setTextSize(28);back.setContentDescription("Kembali");
        label(bottom,"Muat ulang",1,MUTED,v->reload());
        mode=label(bottom,"Pemutar",1,0xffdac5ff,v->switchView());
        step=label(bottom,"Lanjut ›",1,MINT,v->advance());
        step.setVisibility(opts.optBoolean("next")?VISIBLE:GONE);
        if(opts.optBoolean("previous")){
            TextView prev=label(bottom,"‹‹",0,MINT,v->host.playerStep(-1));
            prev.setContentDescription("Lagu sebelumnya");
            bottom.removeView(prev);bottom.addView(prev,bottom.indexOfChild(step));
        }
        Uri song=Streaming.selection(key,term);
        if(song!=null){name=opts.optString("title");embedded=song;selected=song;}
        else page=Streaming.searchPage(key,term);
        refreshButtons();
    }
    private void refreshButtons(){
        boolean has=selected!=null;
        save.setAlpha(has?1f:.55f);
        mode.setText(embedded!=null?"Situs":has?"Pemutar":("spotify".equals(key)?"Cari lagi":"Music"));
        title.setText(name.isEmpty()?source:name);
        title.setContentDescription(source+" · "+name);
    }
    private void shieldStatus(){
        if(dismissed)return;
        int c=filter.enabled()?MINT:MUTED;
        shield.setTextColor(c);
        shield.setText(filter.enabled()?String.valueOf(filter.count()):"Off");
        shield.setContentDescription("Perisai "+source+(filter.enabled()?", "+filter.count()+" diblokir":", nonaktif"));
        if(shield.getTag()!=null&&shield.getTag().equals(c))return;
        Path path=new Path();
        path.moveTo(10,1);path.lineTo(18,4);path.lineTo(18,10);path.quadTo(17,17,10,20);
        path.quadTo(3,17,2,10);path.lineTo(2,4);path.close();
        ShapeDrawable d=new ShapeDrawable(new android.graphics.drawable.shapes.PathShape(path,20,21));
        d.getPaint().setColor(c);d.setBounds(0,0,dp(17),dp(18));
        shield.setCompoundDrawables(d,null,null,null);shield.setTag(c);
    }
    private void privacy(){
        boolean active=filter.enabled();
        String info=active?filter.count()+" permintaan diblokir sejak halaman dibuka.\n\n"
            +TextUtils.join("\n",filter.domains()):"Perlindungan untuk layanan ini sedang dimatikan.";
        info+="\n\nPerisai memblokir domain iklan, pelacak, dan cookie pihak ketiga. Iklan dalam siaran dapat tetap muncul. Mengubah pilihan akan memuat ulang pemutar.";
        dialog=new AlertDialog.Builder(host).setTitle("Perisai · "+source).setMessage(info)
            .setNegativeButton("Tutup",null).setPositiveButton(active?"Matikan":"Aktifkan",(d,w)->{
                preferences.edit().putBoolean(key,!active).apply();reload();
            }).show();
    }
    private void switchView(){
        if(embedded!=null){
            page=site(embedded);embedded=null;reload();
        }else if(selected!=null){
            embedded=selected;reload();
        }else if("ytmusic".equals(key)){
            String q=page.getQueryParameter("search_query");
            if(q!=null)page=Streaming.request(key,"search",q).getData();
            else if(page.getQueryParameter("q")!=null)page=Streaming.searchPage(key,page.getQueryParameter("q"));
            else page=Uri.parse("https://music.youtube.com/");
            reload();
        }else host.closePlayer();
    }
    private Uri site(Uri u){
        return "ytmusic".equals(key)?u.buildUpon().authority("m.youtube.com").build():u;
    }
    private void advance(){if(options.optBoolean("next"))host.playerStep(1);}
    private String clean(String value){
        if(value==null)return "";
        String s=value.replaceAll("[\\p{Cntrl}\\p{Cf}]"," ").replaceFirst("(?i)\\s*[-|·]\\s*(YouTube( Music)?|Spotify)\\s*$","").trim();
        if(s.equals(source)||s.startsWith("https://")||s.startsWith("http://"))return "";
        return s.substring(0,Math.min(s.length(),140));
    }
    private void updated(WebView v,String url){
        if(v!=web||embedded!=null||url==null)return;
        Uri u=Uri.parse(url);
        if(!Streaming.pageAllowed(key,u))return;
        page=u;
        Uri next=Streaming.selection(key,url);
        if(!Objects.equals(next,selected)){selected=next;name="";}
        if(selected!=null&&v.getTitle()!=null)name=clean(v.getTitle());
        if(selected==null)name="";
        refreshButtons();
    }
    private void saveSelection(){
        if(embedded==null&&web!=null)updated(web,web.getUrl());
        final Uri song=selected;
        if(song==null){toast("Pilih lagu atau buka tautannya dulu.");return;}
        LinearLayout fields=new LinearLayout(host);fields.setOrientation(VERTICAL);
        fields.setPadding(dp(20),dp(10),dp(20),dp(8));
        EditText track=editor("Judul lagu",140);
        track.setText(name);fields.addView(track);
        Spinner spinner=new Spinner(host);
        ArrayList<String> menu=new ArrayList<>(playlists);menu.add("＋ Playlist baru");
        spinner.setAdapter(new ArrayAdapter<>(host,android.R.layout.simple_spinner_dropdown_item,menu));
        fields.addView(spinner,LayoutParams.MATCH_PARENT,dp(56));
        EditText fresh=editor("Nama playlist",60);fields.addView(fresh);
        fresh.setVisibility(playlists.isEmpty()?VISIBLE:GONE);
        spinner.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener(){
            @Override public void onItemSelected(AdapterView<?> p,View v,int pos,long id){
                fresh.setVisibility(pos==playlists.size()?VISIBLE:GONE);
            }
            @Override public void onNothingSelected(AdapterView<?> p){}
        });
        ScrollView scroll=new ScrollView(host);scroll.addView(fields);
        dialog=new AlertDialog.Builder(host).setTitle("Simpan ke playlist").setView(scroll)
            .setNegativeButton("Batal",null).setPositiveButton("Simpan",null).show();
        dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v->{
            int index=spinner.getSelectedItemPosition();
            boolean create=index<0||index>=playlists.size();
            String list=create?fresh.getText().toString().trim():playlists.get(index);
            String caption=track.getText().toString().trim();
            if(caption.isEmpty()){track.setError("Isi judul lagu");return;}
            if(list.isEmpty()){fresh.setError("Isi nama playlist");return;}
            if(create)for(String old:playlists)if(old.equalsIgnoreCase(list)){
                fresh.setError("Pilih playlist yang sudah ada");return;
            }
            try{
                host.playerEvent(new JSONObject().put("kind","save").put("provider",key)
                    .put("url",song.toString()).put("title",caption).put("list",list));
                name=caption;refreshButtons();dialog.dismiss();
            }catch(JSONException ex){toast("Gagal menyimpan.");}
        });
    }
    void saved(String list){
        if(list.isEmpty()){toast("Penyimpanan penuh atau tautan tidak valid.");return;}
        if(!playlists.contains(list))playlists.add(list);
        toast("Tersimpan di "+list);
    }
    private EditText editor(String hint,int max){
        EditText field=new EditText(host);
        field.setHint(hint);field.setSingleLine();
        field.setFilters(new InputFilter[]{new InputFilter.LengthFilter(max)});
        return field;
    }
    // Only validated track IDs enter the frame. Playback is controlled by the provider.
    private String playerPage(){
        String src=Streaming.widget(key,embedded);
        boolean youtube="ytmusic".equals(key);
        if(youtube)src+="&origin="+Uri.encode(base.substring(0,base.length()-1));
        String script=youtube&&embedded.getQueryParameter("v")!=null?
            "<script>function onYouTubeIframeAPIReady(){new YT.Player('player',{events:{"
            +"onStateChange:function(e){if(e.data===0)window.finished=true},"
            +"onError:function(){window.playerIssue=true}}})}</script>"
            +"<script src='https://www.youtube.com/iframe_api'></script>":"";
        return "<!doctype html><html><head><meta name='viewport' content='width=device-width,initial-scale=1'>"
            +"<meta name='referrer' content='strict-origin-when-cross-origin'>"
            +"<style>html,body{background:#101015;margin:0;height:100%;display:grid;place-items:center;width:100%}"
            +"iframe{border:0;width:100%;min-height:200px;height:"+(youtube?"min(100vh,max(56.25vw,240px))":"min(100vh,480px)")+"}</style></head>"
            +"<body><iframe title='"+source+"' id='player' allow='autoplay; encrypted-media; fullscreen; picture-in-picture' allowfullscreen "
            +"src='"+TextUtils.htmlEncode(src)+"'></iframe>"+script+"</body></html>";
    }
    private final Runnable observe=new Runnable(){
        @Override public void run(){
            final WebView v=web;
            if(v==null||dismissed||embedded==null||!"ytmusic".equals(key))return;
            // Read only the shell authored by SELA, never the contents of a remote document.
            if(base.equals(v.getUrl()))v.evaluateJavascript("window.playerIssue?2:window.finished?1:0",result->{
                if(v!=web||dismissed)return;
                if("1".equals(result)&&options.optBoolean("next")){advance();return;}
                if("2".equals(result))hint("Video tidak bisa diputar di sini. Ketuk Situs untuk mencoba halaman YouTube.");
            });
            ui.postDelayed(this,1000);
        }
    };
    void reload(){
        if(dismissed)return;
        prepareBrowser();
        navigate();
    }
    WebView prepareBrowser(){
        disposeWeb();surface.removeAllViews();
        final PrivacyFilter rules=new PrivacyFilter(preferences.getBoolean(key,true));
        filter=rules;shieldStatus();refreshButtons();
        final WebView v=web=new WebView(host);
        v.setBackgroundColor(0xff101015);
        WebSettings s=v.getSettings();
        s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setMediaPlaybackRequiresUserGesture(embedded==null);
        s.setSaveFormData(false);
        v.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        CookieManager.getInstance().setAcceptThirdPartyCookies(v,!rules.enabled());
        v.setDownloadListener((a,b,c,d,e)->toast("Unduhan dari pemutar dinonaktifkan."));
        v.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest req){
                if(!req.isForMainFrame()&&rules.block(req.getUrl().getHost())){
                    ui.post(()->{if(web==v)shieldStatus();});
                    return new WebResourceResponse("text/plain","UTF-8",204,"No Content",
                        Collections.singletonMap("Cache-Control","no-store"),new ByteArrayInputStream(new byte[0]));
                }
                return null;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest req){
                Uri u=req.getUrl();
                if(!req.isForMainFrame())return !"https".equals(u.getScheme())&&!"about:blank".equals(u.toString());
                if(w!=web)return true;
                if(!Streaming.pageAllowed(key,u)){
                    hint("Tautan keluar tidak dibuka. Pilih lagu atau gunakan tautan resmi di SELA.");return true;
                }
                if(embedded!=null){embedded=null;page=u;selected=Streaming.selection(key,u.toString());name="";refreshButtons();}
                return false;
            }
            @Override public void onPageStarted(WebView w,String url,Bitmap icon){
                if(w!=web)return;
                progress.setVisibility(VISIBLE);progress.setProgress(0);
                updated(w,url);
            }
            @Override public void doUpdateVisitedHistory(WebView w,String url,boolean reload){updated(w,url);}
            @Override public void onPageFinished(WebView w,String url){
                if(w!=web)return;
                progress.setVisibility(INVISIBLE);updated(w,url);
            }
            @Override public void onReceivedError(WebView w,WebResourceRequest req,WebResourceError error){
                if(w==web&&req.isForMainFrame())hint("Tidak dapat terhubung. Cek internet lalu muat ulang.");
            }
            @Override public boolean onRenderProcessGone(WebView w,RenderProcessGoneDetail details){
                if(w==web){disposeWeb();hint("Pemutar terhenti. Ketuk Muat ulang untuk membuka lagi.");}
                return true;
            }
        });
        v.setWebChromeClient(new WebChromeClient(){
            @Override public void onProgressChanged(WebView w,int n){if(web==w)progress.setProgress(n);}
            @Override public void onReceivedTitle(WebView w,String value){
                if(w!=web||embedded!=null)return;
                updated(w,w.getUrl());
                if(selected!=null){name=clean(value);refreshButtons();}
            }
        });
        surface.addView(v,LayoutParams.MATCH_PARENT,LayoutParams.MATCH_PARENT);
        return v;
    }
    void navigate(){
        WebView v=web;
        hint(embedded==null?"Pilih lagu lalu ketuk ＋ Playlist untuk menyimpannya."
            :"spotify".equals(key)?"Ketuk putar. Spotify bisa membatasi durasi ke cuplikan.":"Jika video tidak tersedia, coba Situs.");
        if(embedded==null)v.loadUrl(page.toString());
        else{
            v.loadDataWithBaseURL(base,playerPage(),"text/html","UTF-8",null);
            if(embedded.getQueryParameter("v")!=null)ui.postDelayed(observe,1000);
        }
    }
    void back(){
        if(web!=null&&web.canGoBack()&&embedded==null)web.goBack();
        else host.closePlayer();
    }
    private void disposeWeb(){
        ui.removeCallbacks(observe);
        WebView old=web;web=null;
        if(old==null)return;
        surface.removeView(old);old.stopLoading();old.onPause();
        old.setWebViewClient(null);old.setWebChromeClient(null);old.destroy();
    }
    void suspend(){
        if(web==null)return;
        disposeWeb();hint("Pemutar dijeda saat SELA ditinggalkan.");
        Button resume=new Button(host);resume.setText("Buka kembali "+source);
        resume.setOnClickListener(v->{surface.removeView(v);reload();});
        surface.addView(resume,new FrameLayout.LayoutParams(-2,-2,Gravity.CENTER));
    }
    void release(){
        dismissed=true;
        if(dialog!=null)dialog.dismiss();
        disposeWeb();ui.removeCallbacksAndMessages(null);surface.removeAllViews();
    }
}
