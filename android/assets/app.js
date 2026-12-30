'use strict'
const $=id=>document.getElementById(id)
const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value}
const hide=(id,flag)=>{$(id).hidden=flag}
const prefs=localStorage
const stageBuild=Sela.broadcastOnly()
const hasAccess=()=>!!last?.access
const network=()=>$('online').checked
const isAd=()=>!track?.localId&&track?.artist?.trim().toLowerCase()==='spotify'
const names={stream:'SELA Stream',local:'SELA Lyrics','com.spotify.music':'Spotify','com.google.android.apps.youtube.music':'YouTube Music'}
let last=null,track=null,key='',lines=[],origin='',message='',demo=false,stamp=0,revision=0
let offset=0,shown='',timer,importing=null,manual=false,immersive=false,opened=false,tab='display'
const example={app:'demo',title:'Demo tanpa suara',artist:'Rafli Studio',duration:24000,position:0,playing:true,speed:1}
const sample=[[0,'Langit mulai ungu'],[4,'Lampu kota menyala'],[8,'Ada jeda di antara kita'],[12,'Biar malam berjalan pelan'],[16,'Kita punya waktu (punya waktu)'],[20,'Menunggu pagi datang']]
const visual=Visual.start($,repaint)
const poster=Poster.start($,visual)
function shift(v){
 offset=Math.max(-20,Math.min(20,Number(v)||0))
 $('shift').value=offset
 text('reset',(offset>0?'+':'')+(offset/10).toFixed(1).replace('.',',')+' dtk')
 prefs.shift=offset
}
shift(prefs.shift)
$('shift').oninput=e=>{shift(e.target.value);paint()}
$('reset').onclick=()=>{shift(0);paint()}
$('startOnline').checked=$('online').checked=prefs.online==='yes'
hide('fullHelp',stageBuild);hide('spotifyHelp',!stageBuild)
const external=()=>track&&!demo&&!manual
function controls(){
 $('retry').disabled=!external()||!network()||!track.artist||isAd()
 text('retry',origin==='local'?'Pakai LRCLIB':'Cari ulang')
 text('access',stageBuild?'Cara menghubungkan Spotify':hasAccess()?'Kelola akses pemutar':'Hubungkan pemutar')
 hide('manual',!external()||!!track?.localId)
}
function fullscreen(active){
 if(active===immersive)return
 immersive=active
 document.body.classList.toggle('pure',active)
 Sela.fullscreen(active)
 paint()
}
$('expand').onclick=()=>fullscreen(true)
$('stage').onclick=()=>{if(immersive)fullscreen(false);else if(opened)window.closeSheet()}
for(const id of ['poster','thumb']){
 $(id).onclick=()=>{if(immersive)fullscreen(false);else if(opened&&tab==='art')window.closeSheet();else openSheet('art')}
 $(id).onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$(id).click()}}
}
function openSheet(page){
 window.Music?.leave()
 fullscreen(false);opened=true
 const help=page==='permission'
 tab=page
 document.body.classList.add('editing')
 hide('sheet',false);hide('tabs',help)
 for(const name of ['display','effects','themes','art','lyrics','permission'])hide(name,name!==page)
 for(const b of $('tabs').children)b.setAttribute('aria-pressed',String(b.dataset.page===page))
 text('sheetTitle',help?(stageBuild?'Hubungkan Spotify':'Hubungkan pemutar'):'Pengaturan')
 text('fileHint',external()?'File .lrc mengikuti lagu ini sampai lagu berganti.':'Jalankan dan geser timer secara manual. Musik tetap dikendalikan oleh pemutar asal.')
 controls()
 $('panels').scrollTop=0
 repaint()
}
for(const b of $('tabs').children)b.onclick=()=>openSheet(b.dataset.page)
window.closeSheet=()=>{
 if(immersive){fullscreen(false);return true}
 if(!opened)return window.Music?.back()||false
 opened=false;hide('sheet',true);document.body.classList.remove('editing');repaint();window.Music?.afterSettings()
 return true
}
$('settings').onclick=()=>openSheet('display')
$('close').onclick=window.closeSheet
$('connect').onclick=$('access').onclick=()=>openSheet('permission')
$('grant').onclick=()=>{window.closeSheet();Sela.settings()}
function content(list,source,msg=''){
 lines=list;origin=source;message=msg;controls();repaint()
}
function lookup(remoteOnly=false){
 const id=++revision
 clearTimeout(timer)
 if(!external())return
 if(!remoteOnly&&track.localId&&track.paired){
  content([],'','Membaca file .lrc…')
  Sela.paired(id,track.localId);return
 }
 if(isAd())return content([],'','Jeda dari pemutar')
 if(track.stream&&track.loading)return content([],'','Menyiapkan audio…')
 if(!network())return content([],'','Buka file .lrc atau aktifkan LRCLIB di Pengaturan → Lirik.')
 if(!track.artist)return content([],'','Nama artis tidak tersedia. Buka file .lrc.')
 content([],'','Mencari lirik…')
 timer=setTimeout(()=>{if(id===revision&&network())Sela.lookup(id,track.title,track.artist)},420)
}
$('startOnline').onchange=()=>{
 $('online').checked=$('startOnline').checked
 $('online').onchange()
}
$('online').onchange=()=>{
 $('startOnline').checked=network()
 prefs.online=network()?'yes':'no'
 if(origin!=='local')lookup()
 controls()
}
$('retry').onclick=()=>{lookup(true);window.closeSheet()}
function pickFile(own){
 if(importing)return
 importing={id:++revision,key,own}
 clearTimeout(timer)
 Sela.open(revision)
}
$('file').onclick=()=>pickFile(!external())
$('pick').onclick=$('helpFile').onclick=$('manual').onclick=()=>pickFile(true)
function parse(raw){
 if(typeof raw!=='string'||raw.length>262144||raw.split('\n').some(line=>line.length>2048))return []
 const a=SelaTiming.lrc(raw)
 return a.length<=5000&&a.some(x=>x[1])&&a.every(x=>Number.isFinite(x[0])&&Math.abs(x[0])<=86400)?a:[]
}
window.response=({id,type,text:payload})=>{
 if(id!==revision)return
 if(type==='paired'){
  const paired=parse(payload)
  if(paired.length)return content(paired,'local')
  return lookup(true)
 }
 if(type==='echo'){
  if(network()&&external()&&origin!=='local')content(parse(payload),'LRCLIB')
  return
 }
 if(type==='remote'||type==='network'){
  if(!network()||!external()||origin==='local')return
  try{
   const matches=JSON.parse(payload)
   const selected=matcher.choose(matches,track.title,track.artist,track.duration/1000,track.album)
   const a=parse(selected?.syncedLyrics)
   if(a.length)return content(a,'LRCLIB')
   content([],'','Lirik sinkron belum ditemukan. Coba file .lrc.')
  }catch{content([],'','LRCLIB belum terhubung. Coba lagi di Pengaturan.')}
  return
 }
 if(!importing||importing.key!==key)return
 const own=importing.own
 importing=null
 const a=type==='local'?parse(payload):[]
 if(a.length){
  if(own){
   manual=true;demo=false
   apply({app:'timer',title:'Timer lirik',artist:'Ketuk putar untuk mulai',playing:false,
    position:0,duration:Math.max(5000,Math.ceil((a[a.length-1][0]+6)*1000)),speed:1})
  }
  content(a,'local');if(opened)window.closeSheet()
 }else{
  if(!lines.length)lookup()
  if(type!=='cancel'){
   openSheet('lyrics')
   text('fileHint','Gunakan .lrc UTF-8 bertanda waktu, maksimal 256 KB.')
  }
 }
 if(!manual&&!demo&&last)apply(last)
}
function apply(data){
 const next=data?.title?matcher.identity(data)+'|'+(data.localId||data.trackId||'')+(data.paired?'|lrc':''):''
 const changed=next!==key
 if(changed){
  key=next;revision++;clearTimeout(timer);importing=null
  lines=[];origin='';message='';shown=''
  text('fileHint',external()?'':'Buka .lrc untuk menjalankan timer lirik.')
 }
 const wasPlaying=track?.playing
 const prepared=track?.loading&&data?.stream&&!data.loading
 track=next?data:null
 stamp=performance.now()
 poster.sync(track,changed)
 window.Music?.sync(track,changed)
 for(const id of ['player','video','expand'])hide(id,!track)
 hide('signature',!!track);hide('stop',!demo&&!manual)
 hide('play',!manual);hide('seek',!manual)
 text('stop',manual?'Tutup timer':'Tutup demo')
 if(!track){
  if(immersive)fullscreen(false)
  text('heading',stageBuild||!hasAccess()?'Putar musikmu.':'Menunggu musik')
  text('hint',stageBuild?'Ikuti lagu dari Spotify atau buka lirik sendiri dengan timer.':hasAccess()?'Putar lagu di Spotify lalu kembali ke SELA Lyrics.':'Hubungkan Spotify atau pemutar lain untuk melihat lirik mengikuti lagumu.')
  hide('connect',!stageBuild&&hasAccess())
  text('connect',stageBuild?'Hubungkan Spotify':'Hubungkan pemutar')
  controls();paint();return
 }
 text('pulse',track.playing?'▮╻▮':'Ⅱ')
 text('song',track.title)
 $('info').disabled=!track.trackId
 $('info').onclick=()=>{if(track?.trackId)Sela.spotify()}
 const player=names[track.app]||(/echo/i.test(track.app)?'Echo':'Pemutar')
 text('artist',[track.artist,demo||manual?'':player].filter(Boolean).join(' · '))
 if(changed){
  if(demo)content(sample,'Demo')
  else if(!manual)lookup()
  if(opened)text('fileHint',external()?'File .lrc mengikuti lagu ini sampai lagu berganti.':'Mulai timer bersamaan dengan musikmu.')
 }
 if(!changed&&prepared&&origin!=='local')lookup()
 if(manual)updateTimer()
 if(wasPlaying!==track.playing)controls()
 paint()
}
window.session=data=>{
 last=data
 if(!demo&&!manual&&!importing)apply(data)
}
$('sample').onclick=()=>{demo=true;apply({...example})}
$('stop').onclick=()=>{demo=false;manual=false;apply(last)}
function updateTimer(){
 $('seek').max=track.duration
 $('play').setAttribute('aria-label',track.playing?'Jeda timer':'Mulai timer')
 text('play',track.playing?'Ⅱ':'▶')
 text('artist',track.playing?'Mengikuti timer lokal':track.position?'Timer dijeda':'Ketuk putar untuk mulai')
}
function position(){
 let pos=track.position
 if(pos>=0&&track.playing)pos+=(performance.now()-stamp)*track.speed
 if(demo)return pos%track.duration
 return track.duration>0?Math.min(track.duration,pos):pos
}
$('play').onclick=()=>{
 if(!manual)return
 track.position=position()
 if(track.position>=track.duration)track.position=0
 track.playing=!track.playing;stamp=performance.now();updateTimer();paint()
}
$('seek').oninput=e=>{
 if(!manual)return
 track.position=Number(e.target.value);stamp=performance.now();paint()
}
function clock(ms){return Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')}
function repaint(){shown='';paint()}
function previewing(){return opened&&tab!=='lyrics'&&tab!=='permission'&&(!track||!lines.length||track.position<0)}
let lastClockDraw=-Infinity
function paint(frame=false){
 if(frame&&window.Music?.browsing()){
  if(track?.localId)window.Music?.progress(position())
  return
 }
 const preview=previewing()
 poster.show(!!track||preview,opened,immersive);hide('preview',!preview);hide('welcome',!!track||preview);hide('stage',!track&&!preview)
 if(!track&&!preview){
  $('screen').classList.remove('paused');visual.background(0);shown='';return
 }
 const data=preview?example:track
 const list=preview?sample:lines
 const duration=data.duration
 const pos=preview?performance.now()%duration:position()
 const known=pos>=0
 if(!preview&&(!frame||performance.now()-lastClockDraw>60)){
  lastClockDraw=performance.now()
  if(manual){
   $('seek').value=pos
   if(pos>=duration&&track.playing){
    track.position=duration;track.playing=false;updateTimer()
   }
  }
  hide('progress',!!track?.localId||track.remote?.seek||manual||!known||!duration)
  if(!manual&&duration>0&&known)$('progress').value=pos*100/duration
  if(track.localId||track.remote?.seek)window.Music?.progress(pos)
  if(!window.Music?.seeking())text('clock',known?clock(pos)+(duration?' / '+clock(duration):''):'—')
  text('source',track.loading?'Menghubungkan…':track.buffering?'Memuat audio…':origin==='local'?'File .lrc':origin||'SELA Lyrics')
 }
 const t=SelaTiming.adjust(pos/1000,offset/10)
 const i=SelaTiming.locate(list,t)
 const status=preview?'':track.stream&&track.loading?'Menyiapkan audio…':!known?'Pemutar tidak membagikan posisi lagu.':message
 const id=String(preview)+'|'+i+'|'+status
 if(shown!==id){
  shown=id
  visual.render(list,i,status,list[i+1]?.[0]||(duration?duration/1000:t+5),data.playing,data.speed)
 }
 visual.tick(t,data.playing)
}
apply(null);visual.init();poster.init()
let lastFrame=0
function frame(now){
 if(!document.hidden&&(track?.playing||previewing())){
  const background=window.Music?.browsing()
  if(now-lastFrame>=(background?50:0)){
   lastFrame=now
   if(background)paint(true)
   else if(lines.length||previewing()||now-lastClockDraw>60)paint(true)
  }
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
