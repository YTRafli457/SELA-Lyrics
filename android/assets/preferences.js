'use strict'
// Keep the player service as the single source of truth, including after a process restart.
function PlayerMenus({el,icon,btn,glyph,head,body,open,back,appearance,go,notify,request,read,save}){
 const defaults={speed:100,pitch:0,bass:0,linkPitch:false,quality:'auto',wifi:'off',
  remember:true,stopOnExit:false,skipSilence:false,extraBuffer:false,autoRadio:false}
 let options={...defaults},locale=read('locale','id')
 try{Object.assign(options,JSON.parse(Sela.playerSettings()))}catch{}
 const en=()=>locale==='en'||locale==='system'&&!navigator.language.toLowerCase().startsWith('id')
 const t=(a,b)=>en()?b:a
 const rate=n=>(n/100).toFixed(2).replace(/0$/,'')+'×'
 const tone=n=>(n>0?'+':'')+n+' st'
 const label=n=>n+'%'
 const quality=()=>({auto:t('Otomatis','Auto'),low:t('Terendah','Lowest'),medium:t('Sedang','Medium'),high:t('Tertinggi','Highest')})
 function update(key,value){
  options[key]=value
  if(key==='remember'&&!value)document.getElementById('resumeQueue')?.remove()
  Sela.preference?.(key,String(value))
 }
 const group=title=>{
  if(title)body.append(el('h3','prefSection',title))
  const block=el('div','prefBlock');body.append(block);return block
 }
 const caption=(name,hint)=>{
  const words=el('span','prefWords')
  words.append(el('b','',name))
  if(hint)words.append(el('small','',hint))
  return words
 }
 function row(block,symbol,name,detail,fn,style=''){
  const button=btn(name,symbol,fn,'prefRow '+style,true)
  button.append(caption(name,detail),icon('arrow'))
  block.append(button);return button
 }
 const tip=text=>body.append(el('p','prefTip',text))
 function toggle(block,key,name,hint,changed){
  const line=el('label','prefRow'),check=el('input','prefSwitch')
  check.type='checkbox';check.checked=options[key];check.id='pref-'+key
  check.setAttribute('role','switch');check.setAttribute('aria-label',name)
  check.onchange=()=>{update(key,check.checked);changed?.(check.checked)}
  line.append(caption(name,hint),check);block.append(line)
  return line
 }
 function select(block,key,name,hint,choices,value,fn){
  const row=el('label','prefRow selectPref'),menu=el('select')
  menu.id='pref-'+key;menu.setAttribute('aria-label',name)
  for(const [id,title] of Object.entries(choices))menu.add(new Option(title,id))
  menu.value=value;menu.onchange=()=>fn(menu.value)
  row.append(caption(name,hint),menu);block.append(row)
 }
 function root(){
  const intro=el('div','prefIntro'),mark=el('img'),desc=el('div')
  mark.src='mark.svg';mark.alt=''
  desc.append(el('h1','','SELA Lyrics'),el('small','','Android  ·  0.7.0 Alpha'))
  intro.append(mark,desc);body.append(intro)
  const main=group(t('Pengaturan','Settings'))
  row(main,'play',t('Pemutar','Player'),t('Efek suara, kualitas, dan antrean','Sound, quality and queue'),()=>open('player'))
  row(main,'stars',t('Tampilan dan nuansa','Appearance'),t('Lirik, animasi, latar, dan poster','Lyrics, animation, backgrounds and covers'),()=>appearance('display'))
  row(main,'more',t('Lainnya','More'),t('Bahasa, riwayat, dan akses pemutar','Language, history and media access'),()=>open('other'))
  const music=group(t('Musik','Music'))
  row(music,'download',t('Unduhan','Downloads'),t('Buka berkas audio di HP','Open downloaded audio on this phone'),()=>request('downloads'))
  row(music,'plugin',t('Ekstensi','Extensions'),t('Kelola sumber musik dan lirik','Manage music and lyrics providers'),()=>go('plugin'))
  const help=group(t('Tentang','About'))
  row(help,'book',t('Panduan','Guide'),'',()=>open('guide'))
  row(help,'person',t('Kontributor','Contributors'),'',()=>open('credits'))
  row(help,'heart',t('Dukung Rafli Studio','Support Rafli Studio'),'Trakteer',()=>Sela.aboutLink?.('donation'),'donate')
 }
 function player(){
  const a=group()
  row(a,'wave',t('Efek suara','Sound effects'),rate(options.speed)+'  ·  '+(options.linkPitch?t('Nada mengikuti tempo','Linked pitch'):tone(options.pitch))+'  ·  Bass '+label(options.bass),()=>open('audio'),'featured')
  const net=group(t('Kualitas streaming','Streaming quality'))
  select(net,'quality',t('Kualitas utama','Default quality'),t('Berlaku untuk lagu dari ekstensi','For tracks from extensions'),quality(),options.quality,v=>update('quality',v))
  select(net,'wifi',t('Jaringan tanpa batas','Unmetered network'),t('Misalnya Wi-Fi tanpa batas kuota','For example, unmetered Wi-Fi'),{off:t('Ikuti utama','Use default'),...quality()},options.wifi,v=>update('wifi',v))
  tip(t('SELA memilih dari format yang tersedia saat membuka lagu. Ketuk format di pemutar untuk menggantinya khusus lagu itu.','SELA selects an available format when a track opens. Tap the format on the player for a one-track override.'))
  const habits=group(t('Kebiasaan','Playback'))
  toggle(habits,'remember',t('Simpan antrean','Save queue'),t('Lanjutkan dari posisi terakhir di Beranda.','Resume from the last position on Home.'))
  toggle(habits,'stopOnExit',t('Hentikan saat ditutup','Stop on close'),t('Berhenti saat SELA disingkirkan dari aplikasi terbaru.','Stop when SELA is swiped out of Recents.'))
  toggle(habits,'skipSilence',t('Lewati hening','Skip silence'),t('Lewati jeda panjang pada file lokal dan stream ekstensi yang didukung. Memakai daya tambahan.','Skip long silences in supported local files and extension streams. Uses more power.'))
  toggle(habits,'extraBuffer',t('Buffer lebih besar','Larger buffer'),t('Baca lebih banyak data per permintaan mulai lagu berikutnya. Bisa memakai lebih banyak kuota.','Load larger chunks from the next track. May use more data.'))
  toggle(habits,'autoRadio',t('Radio otomatis','Automatic radio'),t('Lanjutkan dengan lagu terkait saat antrean YouTube Music habis. Tombol Acak selalu memakai radio untuk YouTube Music.','Continue a YouTube Music queue with related songs. Shuffle always uses radio for YouTube Music.'))
 }
 function slider(block,key,name,hint,min,max,step,format){
  const box=el('div','fxControl'),top=el('div','fxTitle'),out=el('output')
  const track=el('input','fxRange')
  track.type='range';track.min=min;track.max=max;track.step=step;track.id='pref-'+key
  track.setAttribute('aria-label',name);out.setAttribute('for',track.id)
  top.append(el('b','',name),out);box.append(top)
  if(hint)box.append(el('small','',hint))
  const draw=n=>{
   track.value=n;out.textContent=format(n);track.setAttribute('aria-valuetext',format(n))
   track.style.setProperty('--portion',(n-min)*100/(max-min)+'%')
  }
  const commit=n=>{draw(n);update(key,n)}
  draw(options[key]);track.oninput=()=>draw(+track.value);track.onchange=()=>commit(+track.value)
  box.append(track);block.append(box);return {box,track,commit}
 }
 function audio(){
  const main=group(),kicker=el('div','speedHero')
  const title=el('div','speedTitle',t('Kecepatan pemutaran','Playback speed')),value=el('output','speedValue')
  const scale=el('input','speedScale'),units=el('div','speedLabels')
  scale.id='pref-speed';scale.type='range';scale.min=50;scale.max=200;scale.step=1
  scale.setAttribute('aria-label',title.textContent);value.setAttribute('for',scale.id)
  for(const n of [50,75,100,125,150,175,200])units.append(el('span','',rate(n)))
  const shortcuts=el('div','presetRow')
  const draw=n=>{
   value.textContent=rate(n);scale.value=n;scale.setAttribute('aria-valuetext',rate(n))
   for(const b of shortcuts.children)b.setAttribute('aria-pressed',String(+b.dataset.n===n))
  }
  const commit=n=>{draw(n);update('speed',n)}
  for(const [n,label] of [[80,'Slowed'],[100,'Normal'],[125,'Speed up']]){
   const b=btn(label,'',()=>commit(n));b.dataset.n=n;shortcuts.append(b)
  }
  scale.oninput=()=>draw(+scale.value);scale.onchange=()=>commit(+scale.value);draw(options.speed)
  kicker.append(title,value,scale,units,shortcuts);main.append(kicker)
  const tune=group(t('Karakter suara','Sound'))
  toggle(tune,'linkPitch',t('Nada mengikuti tempo','Link pitch to speed'),t('Matikan untuk mempertahankan nada asli atau mengatur pitch sendiri.','Turn off to keep the original pitch or tune it separately.'),yes=>{pitch.box.hidden=yes})
  const pitch=slider(tune,'pitch',t('Nada vokal','Pitch'),t('0 st mempertahankan nada asli.','0 st preserves the original pitch.'),-12,12,1,tone)
  pitch.box.hidden=options.linkPitch
  slider(tune,'bass',t('Tingkat bass','Bass boost'),t('Mulai rendah agar suara tidak pecah.','Start low to avoid distortion.'),0,100,5,label)
  row(tune,'sliders',t('Equaliser sistem','System equalizer'),t('Buka panel audio Android jika tersedia','Open Android audio settings if available'),()=>Sela.equalizer?.())
  tip(t('Berlaku untuk semua lagu di pemutar SELA. Saat dijeda, perubahan tempo dan nada terdengar setelah kamu menekan Putar.','Applies to all songs played in SELA. When paused, tempo and pitch changes take effect on Play.'))
 }
 function other(){
  const block=group()
  select(block,'locale',t('Bahasa pengaturan','Settings language'),t('Menu pengaturan pemutar','Player settings menus'),{system:t('Sistem','System'),id:'Indonesia',en:'English'},locale,v=>{locale=v;save('locale',v);open('other',true)})
  row(block,'clock',t('Riwayat pemutaran','Listening history'),'',()=>go('library','recent'))
  row(block,'radio',t('Akses pemutar','Player access'),'',()=>appearance('permission'))
  row(block,'music',t('Sinkronisasi lirik','Lyric sync'),t('Atur waktu, LRCLIB, dan file .lrc','Timing, LRCLIB and .lrc files'),()=>appearance('lyrics'))
 }
 function guide(){
  for(const [title,hint] of [
    [t('Mulai mendengarkan','Start listening'),t('Pilih Unduhan untuk membuka file dari HP, atau aktifkan ekstensi .eapk tepercaya di Ekstensi.','Open downloaded files or enable a trusted .eapk in Extensions.')],
    [t('Cari dan simpan','Search and save'),t('Di Cari, pilih YouTube Music. Pilih Playlist atau Album, buka hasilnya, lalu simpan ke Koleksi. Lagu tetap perlu koneksi saat diputar.','Select YouTube Music in Search. Open a playlist or album and save it to your library. Streaming still needs a connection.')],
    [t('Gestur','Gestures'),t('Geser antarhalaman, usap pemutar mini ke atas, atau tarik sampul ke bawah untuk mengecilkan. Geser sampul ke kiri atau kanan untuk ganti lagu.','Swipe pages, pull the mini player up or drag the cover down. Swipe left or right on the cover to switch songs.')],
    [t('Radio lagu','Song radio'),t('Saat mendengarkan YouTube Music, ketuk Acak. SELA meminta rekomendasi lagu aktif dan menghindari putar ulang. Ketuk lagi untuk kembali ke antrean awal.','Tap Shuffle during YouTube Music playback to mix related songs. Tap again to return to the original queue.')],
    [t('Lirik bergerak','Lyric motion'),t('Buka Lirik, lalu Pengaturan dan Efek. Pilih satu atau beberapa gaya. Aktifkan Kurangi gerak di Tampilan untuk mematikan animasi.','Open Lyrics, Settings, Effects. Select one or more styles. Choose Reduce motion in Display to turn off motion.')]
   ])group(title).append(el('p','guideText',hint))
 }
 function render(page){
  const labels={root:t('Pengaturan','Settings'),audio:t('Efek suara','Sound effects'),player:t('Pemutar','Player'),other:t('Lainnya','More'),guide:t('Panduan','Guide'),credits:t('Kontributor','Contributors')}
  const top=el('div','prefBar')
  top.append(glyph(t('Kembali','Back'),'back',back),el('h2','',labels[page]))
  if(page==='audio')top.append(glyph(t('Atur ulang efek','Reset effects'),'repeat',()=>{
   for(const key of ['speed','pitch','bass','linkPitch'])options[key]=defaults[key]
   Sela.preference?.('resetAudio','1');open('audio',true);notify(t('Efek suara diatur ulang','Effects reset'))
  }))
  head.append(top)
  if(page==='root')root()
  if(page==='player')player()
  if(page==='audio')audio()
  if(page==='guide')guide()
  if(page==='other')other()
  if(page==='credits'){
   const block=group('SELA Lyrics')
   block.append(el('p','guideText','Rafli Studio · Android 0.7.0 Alpha · GPL-3.0'))
   row(block,'link','GitHub','YTRafli457 / SELA-Lyrics',()=>Sela.aboutLink?.('source'))
   group(t('Dibangun dengan','Built with')).append(el('p','guideText','Echo Common · brahmkshatriya\nLRCLIB · Kotlin · OkHttp · Okio\nSpace Grotesk · DM Sans'))
  }
 }
 return {render,options}
}
