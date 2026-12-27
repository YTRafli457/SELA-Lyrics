'use strict'
if(typeof Sela.library==='function')window.Music=(()=>{
 const paths={
  home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  search:'M17 17l4 4M18.5 10.5a8 8 0 1 1-16 0 8 8 0 1 1 16 0Z',
  library:'M3 4v16M8 4v16M13 6v14m3-16 5 15',
  plugin:'M4 4h6v6H4zM4 14h6v6H4zM14 14h6v6h-6zM17 2v8m-4-4h8',
  sliders:'M3 7h4m6 0h8M3 17h8m6 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  add:'M4 12h16M12 4v16', close:'M6 6l12 12M6 18 18 6',back:'m14 5-7 7 7 7',
  play:'M7 4v16l13-8Z',pause:'M6 5h4v14H6zm8 0h4v14h-4z',
  prev:'M5 5h2v14H5zM19 5v14L8 12Z',next:'M17 5h2v14h-2zM5 5v14l11-7Z',
  music:'M9 17V5l11-2v12M9 17a3.5 2.5 0 1 1-7 0 3.5 2.5 0 1 1 7 0M20 15a3.5 2.5 0 1 1-7 0 3.5 2.5 0 1 1 7 0',
  heart:'M12 21 3.5 12.3C-2.5 4.9 7-1 12 6c5-7 14.5-1.1 8.5 6.3Z',
  stars:'m10 3 2.4 6.6L19 12l-6.6 2.4L10 21l-2.4-6.6L1 12l6.6-2.4ZM19 2v6m-3-3h6',
  folder:'M2 7V5a1 1 0 0 1 1-1h6l3 3h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1ZM2 10h20',
  more:'M4 12h.1M12 12h.1M20 12h.1',
  radio:'M8.7 8.5a5 5 0 0 0 0 7M15.3 8.5a5 5 0 0 1 0 7M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  queue:'M3 5h18M3 11h10M3 17h8M16 13v8l6-4Z',
  clock:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM12 6v6l4 2',
  shuffle:'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q2 0 4-3M14 8q2-2 4-2h3m-3-3 3 3-3 3',
  repeat:'M3 11V9q0-4 4-4h12m-3-3 3 3-3 3M21 13v2q0 4-4 4H5m3-3-3 3 3 3',
  edit:'m5 15 12-12 4 4L9 19l-6 2zM15 5l4 4',
  trash:'M3 6h18m-12 0V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  check:'M4 12l5 5L20 6',stop:'M5 5h14v14H5Z',arrow:'m9 5 7 7-7 7'
 }
 const el=(tag,cls='',label='')=>{
  const e=document.createElement(tag);e.className=cls
  if(label)e.textContent=label
  return e
 }
 const icon=name=>{
  const e=document.createElementNS('http://www.w3.org/2000/svg','svg')
  e.setAttribute('viewBox','0 0 24 24');e.setAttribute('aria-hidden','true')
  e.setAttribute('class','i '+name)
  const path=document.createElementNS(e.namespaceURI,'path')
  path.setAttribute('d',paths[name]);e.append(path);return e
 }
 const btn=(label,symbol,fn,cls='',compact=false)=>{
  const b=el('button',cls)
  if(symbol)b.append(icon(symbol))
  if(!compact)b.append(el('span','',label))
  b.setAttribute('aria-label',label);b.onclick=fn
  return b
 }
 const glyph=(label,symbol,fn,cls='')=>btn(label,symbol,fn,'action '+cls,true)
 const read=(key,fallback)=>{try{return JSON.parse(prefs.getItem('music.'+key))??fallback}catch{return fallback}}
 const save=(key,data)=>prefs.setItem('music.'+key,JSON.stringify(data))
 const fav=new Set(read('favorites',[])),lists=read('lists',[])
 let recent=read('recent',[]),ext=read('extension',null)
 let songs=[],byId=new Map(),page='home',group=null,busySeek=false,own=null,noticeTimer,pendingFollow=false
 let returnToHub=false,auto=true,awaited='',miniKey='',savedScroll=0
 const hub=$('hub'),head=$('pageHead'),body=$('results'),pop=$('popup'),card=$('popCard')
 const query=$('query'),scrub=$('scrub'),mini=$('mini')
 const send=(cmd,n=0)=>Sela.control(cmd,n)
 const notify=message=>{
  clearTimeout(noticeTimer);text('notice',message);hide('notice',!message)
  noticeTimer=setTimeout(()=>hide('notice',true),3900)
 }
 function close(){pop.hidden=true;card.replaceChildren()}
 function modal(title){
  close();pop.hidden=false
  const top=el('div','row')
  top.append(el('h2','',title),glyph('Tutup','close',close))
  card.append(top);card.scrollTop=0
 }
 pop.onclick=e=>{if(e.target===pop)close()}
 const option=(label,symbol,fn,cls='')=>card.append(btn(label,symbol,fn,'option '+cls))
 function cover(item){
  const e=el('div','art')
  if(item?.hasCover&&item.id){
   const image=el('img');image.loading='lazy';image.alt='';image.src='covers/'+item.id+'.jpg'
   image.onerror=()=>e.replaceChildren(icon('music'));e.append(image)
  }else{
   e.classList.add('tone'+((item?.title||'a').charCodeAt(0)%5));e.append(icon('music'))
  }
  return e
 }
 function description(title,artist){
  const e=el('span','descriptor')
  e.append(el('b','',title),el('small','',artist||'Artis tidak diketahui'))
  return e
 }
 function hideHub(){
  close();hub.hidden=true;$('screen').inert=false;$('screen').removeAttribute('aria-hidden');auto=false
  if(track)repaint()
 }
 function home(){
  if(opened)window.closeSheet()
  fullscreen(false);close();auto=false
  $('screen').inert=true;$('screen').setAttribute('aria-hidden','true');hub.hidden=false
  render();$('browse').scrollTop=savedScroll
 }
 function goto(next,list=null){
  auto=false;close();group=list;page=next
  if(next!=='search')query.value=''
  render();$('browse').scrollTop=0
  if(next==='search')query.focus()
 }
 function settings(which){
  returnToHub=true;savedScroll=$('browse').scrollTop
  openSheet(which)
 }
 function start(item,tracks){
  if(!item)return
  savedScroll=$('browse').scrollTop;close();auto=false
  demo=false;manual=false;importing=null
  awaited=item.id
  Sela.begin(item.id,JSON.stringify(tracks.map(x=>x.id)))
  setTimeout(()=>{if(awaited===item.id)awaited=''},6000)
 }
 function externalPlayer(){
  hideHub();demo=manual=false;awaited=''
  if(own){pendingFollow=true;send('stop');apply(null);return}
  apply(last)
  if(!stageBuild&&!hasAccess())openSheet('permission')
 }
 function addMenu(){
  modal('Tambahkan musik')
  option('Pilih satu atau beberapa lagu','music',()=>{close();Sela.choose('songs')})
  option('Pilih folder musik','folder',()=>{close();Sela.choose('folder')})
  card.append(el('small','','Pilih folder berisi lagu dan file .lrc dengan nama sama untuk memasangkan lirik otomatis. Maksimal 300 lagu per impor.'))
 }
 function toggleFav(id){
  if(fav.has(id))fav.delete(id);else fav.add(id)
  save('favorites',[...fav]);close();highlight()
  if(!hub.hidden)render()
  notify(fav.has(id)?'Masuk ke favorit':'Dihapus dari favorit')
 }
 function saveLists(){
  save('lists',lists);close()
  if(!hub.hidden)render()
 }
 function nameList(list,item){
  modal(list?'Ubah nama playlist':'Playlist baru')
  const input=el('input','name');input.type='text';input.placeholder='Nama playlist';input.maxLength=60
  input.value=list?.name||'';card.append(input)
  const commit=()=>{
   const name=input.value.trim()
   if(!name)return input.focus()
   if(lists.some(x=>x!==list&&x.name.toLowerCase()===name.toLowerCase()))return notify('Nama ini sudah digunakan.')
   if(list)list.name=name
   else lists.push({name,ids:item?[item.id]:[]})
   saveLists();notify('Playlist disimpan')
  }
  input.onkeydown=e=>{if(e.key==='Enter')commit()}
  option('Simpan','check',commit,'cta');input.focus()
 }
 function addList(item){
  modal('Tambahkan ke playlist')
  option('Playlist baru','add',()=>nameList(null,item))
  for(const list of lists)option(list.name,list.ids.includes(item.id)?'check':'queue',()=>{
   if(!list.ids.includes(item.id))list.ids.push(item.id)
   saveLists();notify('Tersimpan di '+list.name)
  })
 }
 function listActions(list){
  modal(list.name)
  option('Ubah nama','edit',()=>nameList(list))
  option('Hapus playlist','trash',()=>{
   modal('Hapus playlist ini?')
   card.append(el('small','','Lagu tetap ada di koleksi.'))
   option('Hapus playlist','trash',()=>{
    lists.splice(lists.indexOf(list),1);group=null;saveLists()
   },'danger')
  },'danger')
 }
 function songMenu(item){
  modal(item.title)
  option(fav.has(item.id)?'Hapus dari favorit':'Tambahkan ke favorit','heart',()=>toggleFav(item.id))
  option('Tambahkan ke playlist','add',()=>addList(item))
  if(group?.ids)option('Keluarkan dari playlist','close',()=>{
   group.ids=group.ids.filter(id=>id!==item.id);saveLists()
  })
  option('Hapus dari koleksi','trash',()=>{
   modal('Hapus dari koleksi?')
   card.append(el('small','','Lagu ini juga dikeluarkan dari playlist. File asli tetap ada di perangkat.'))
   option('Hapus dari koleksi','trash',()=>{close();Sela.removeSong(item.id)},'danger')
  },'danger')
 }
 const lookupIds=ids=>ids.map(id=>byId.get(id)).filter(Boolean)
 function rows(target,items,queue=false){
  let n=0
  const append=()=>{
   const until=Math.min(n+60,items.length)
   for(;n<until;n++){
    const item=items[n],index=n
    const row=el('div','songRow');row.dataset.id=item.id
    const open=btn(item.title,'',()=>{
     if(queue){close();send('select',index)}
     else start(item,items)
    },'item',true)
    open.append(cover(item),description(item.title,[item.artist,item.paired?'.lrc':''].filter(Boolean).join('  ·  ')))
    row.append(open,el('small','duration',clock(item.duration)))
    if(!queue)row.append(glyph('Opsi '+item.title,'more',()=>songMenu(item)))
    target.append(row)
   }
   if(n<items.length){
    const more=btn('Tampilkan lagi','add',()=>{more.remove();append();highlight()},'wide')
    target.append(more)
   }
  }
  append()
 }
 function queueMenu(ids){
  modal('Antrean · '+ids.length)
  rows(card,lookupIds(ids),true);highlight()
  card.querySelector('.isCurrent')?.scrollIntoView({block:'nearest'})
 }
 window.musicQueue=({ids})=>queueMenu(ids)
 function sleepMenu(){
  modal('Timer tidur')
  if(own?.sleep)card.append(el('small','','Musik akan dijeda dalam '+Math.ceil(own.sleep/60000)+' menit.'))
  for(const m of [15,30,45,60,90,0])option(m?m+' menit':'Matikan timer',m?'clock':'close',()=>{
   close();send('sleep',m);notify(m?'Timer '+m+' menit aktif':'Timer dimatikan')
  })
 }
 function playingOptions(){
  if(!own)return
  modal('Pemutaran')
  option('Lihat antrean','queue',()=>Sela.queue())
  option('Tambahkan ke playlist','add',()=>addList({id:own.localId}))
  option('Timer tidur'+(own.sleep?' · '+Math.ceil(own.sleep/60000)+' mnt':''),'clock',sleepMenu)
  option('Buka lirik .lrc','music',()=>{close();$('file').click()})
  option('Berhenti dan ikuti pemutar lain','radio',externalPlayer)
 }
 const toggle=glyph('Putar','play',()=>send('toggle'),'primaryPlay')
 const heart=glyph('Favorit','heart',()=>{if(own)toggleFav(own.localId)})
 const random=glyph('Acak','shuffle',()=>send('shuffle'))
 const loop=glyph('Ulangi','repeat',()=>{if(own){notify(['Ulang mati','Ulang semua','Ulang satu'][(own.repeat+1)%3]);send('repeat')}})
 const more=glyph('Opsi pemutaran','more',playingOptions)
 $('transport').append(heart,random,glyph('Sebelumnya','prev',()=>send('prev')),toggle,glyph('Berikutnya','next',()=>send('next')),loop,more)
 scrub.oninput=()=>{busySeek=true;text('clock',clock(+scrub.value)+' / '+clock(+scrub.max))}
 scrub.onchange=()=>{send('seek',+scrub.value);busySeek=false}
 scrub.onpointercancel=()=>busySeek=false
 scrub.onblur=()=>busySeek=false
 const press=(e,state)=>e.setAttribute('aria-pressed',String(!!state))
 function highlight(){
  for(const e of document.querySelectorAll('.songRow'))e.classList.toggle('isCurrent',e.dataset.id===own?.localId)
  press(heart,fav.has(own?.localId))
 }
 function sync(data,changed){
  own=data?.localId?data:null
  if(pendingFollow&&last&&!last.localId){
   pendingFollow=false
   if(!stageBuild&&!hasAccess())openSheet('permission')
  }
  if(own&&(awaited===own.localId||changed&&own.playing)){
   recent=[own.localId,...recent.filter(i=>i!==own.localId)].slice(0,60)
   save('recent',recent)
  }
  if((own&&awaited===own.localId)||(data&&auto&&data.playing&&!opened)){
   awaited='';hideHub()
  }
  if(changed){
   busySeek=false;highlight()
   if(!hub.hidden&&page==='home'&&pop.hidden)render()
  }
  hide('transport',!own);scrub.hidden=!own
  if(own){
   scrub.max=own.duration;scrub.disabled=toggle.disabled=!!own.loading
   if(toggle.dataset.state!==String(own.playing)){
    toggle.dataset.state=own.playing;toggle.replaceChildren(icon(own.playing?'pause':'play'))
    toggle.setAttribute('aria-label',own.playing?'Jeda':'Putar')
   }
   press(random,own.shuffle);press(loop,own.repeat);press(more,own.sleep)
   loop.classList.toggle('repeatOne',own.repeat===2)
   loop.setAttribute('aria-label',['Ulang mati','Ulang semua','Ulang satu'][own.repeat])
   if(!busySeek)scrub.value=own.position
  }
  const mk=[key,data?.playing,data?.hasCover].join('|')
  if(mk===miniKey)return
  miniKey=mk;mini.hidden=!data;mini.replaceChildren()
  if(!data)return
  const open=btn('Lihat lirik','',()=>{savedScroll=$('browse').scrollTop;hideHub()},'item',true)
  open.append(cover(own?{...own,id:own.localId}:data),description(data.title,data.artist||'SELA Lyrics'))
  mini.append(open)
  if(own)mini.append(glyph(own.playing?'Jeda':'Putar',own.playing?'pause':'play',()=>send('toggle')),glyph('Berikutnya','next',()=>send('next')))
  else mini.append(glyph('Buka','arrow',hideHub))
 }
 function heading(title,action){
  const r=el('div','row sectionTitle');r.append(el('h3','',title))
  if(action)r.append(action)
  body.append(r)
 }
 function empty(copy){body.append(el('small','empty',copy))}
 function hero(item){
  const block=el('div','feature'),words=el('div','featureText'),record=el('div','vinyl')
  const mark=el('img');mark.src='mark.svg';mark.alt=''
  record.append(mark)
  words.append(el('b','eyebrow',item?'TERAKHIR DIPUTAR':'PEMUTAR LOKAL'),
   el('h2','',item?.title||'Musikmu, lirikmu.'),
   el('small','',item?.artist||(item?'Dari koleksi':'Putar lagu dari perangkatmu.')),
   item?btn('Putar lagi','play',()=>start(item,songs),'cta'):btn('Tambah lagu','add',addMenu,'cta'))
  block.append(words,record)
  if(item?.hasCover)block.append(cover(item))
  return block
 }
 function renderHome(){
  const latest=lookupIds(recent)
  body.append(hero(latest[0]))
  const actions=el('div','shortcuts')
  actions.append(btn('Favorit','heart',()=>goto('library','fav')),btn('Playlist','queue',()=>goto('library','lists')))
  body.append(actions)
  if(songs.length){
   heading(latest.length?'Baru diputar':'Baru ditambahkan',btn('Lihat semua','',()=>goto('library',latest.length?'recent':null),'subtle'))
   rows(body,(latest.length?latest:songs).slice(0,5))
  }
  heading('Nikmati lirik')
  const links=el('div','links')
  for(const [label,sub,symbol,act] of [
   ['Ikuti pemutar',stageBuild?'Spotify jika siaran tersedia':'Spotify, Echo, dan pemutar lain','radio',externalPlayer],
   ['Demo lirik','Coba efek dan latar tanpa suara','stars',()=>{if(own)send('stop');hideHub();manual=false;$('sample').click()}],
   ['Timer lirik','Buka file .lrc sendiri','clock',()=>{if(own)send('stop');hideHub();$('pick').click()}]
  ]){
   const b=btn(label,symbol,act,'item shortcut',true)
   b.append(description(label,sub),icon('arrow'));links.append(b)
  }
  body.append(links)
 }
 function library(){
  const tabs=el('div','tabs')
  for(const [k,label] of [[null,'Lagu'],['fav','Favorit'],['lists','Playlist'],['recent','Riwayat']]){
   const b=btn(label,'',()=>goto('library',k))
   press(b,k===(group?.ids?'lists':group));tabs.append(b)
  }
  head.append(tabs)
  if(group==='lists'){
   heading('Playlist',glyph('Playlist baru','add',()=>nameList()))
   for(const list of lists){
    const row=el('div','songRow')
    const b=btn(list.name,'queue',()=>goto('library',list),'item',true)
    b.append(description(list.name,list.ids.length+' lagu'))
    row.append(b,glyph('Opsi playlist','more',()=>listActions(list)))
    body.append(row)
   }
   if(!lists.length)empty('Buat playlist dengan tombol + lalu tambahkan lagu lewat menu •••.')
   return
  }
  const items=group==='fav'?lookupIds([...fav].reverse()):group==='recent'?lookupIds(recent):group?.ids?lookupIds(group.ids):songs
  const caption=group?.name||items.length+' lagu'
  heading(caption,items.length?btn('Putar','play',()=>start(items[0],items),'subtle'):null)
  if(group?.ids)body.append(btn('Semua playlist','back',()=>goto('library','lists'),'subtle'))
  if(items.length)rows(body,items)
  else if(!group)body.append(hero())
  else empty('Belum ada lagu di sini.')
 }
 function search(){
  body.replaceChildren()
  const q=query.value.toLocaleLowerCase().trim()
  const match=songs.filter(item=>[item.title,item.artist,item.album].join(' ').toLocaleLowerCase().includes(q))
  heading(q?match.length+' hasil':'Semua lagu')
  rows(body,match);highlight()
  if(!match.length)empty(songs.length?'Tidak ada lagu yang cocok.':'Tambahkan musik dari perangkat lewat tombol +.')
 }
 function setOnline(value){
  $('online').checked=value;$('online').onchange();render()
 }
 function plugin(){
  const e=el('div','pluginCard')
  e.append(el('b','eyebrow',ext?'EKSTENSI DIKENALI':'INTEGRASI BAWAAN'),
   el('h2','','LRCLIB'),el('small','',ext?'Lirik sinkron · '+ext.version+' · '+ext.author:'Lirik sinkron untuk lagu yang memiliki judul dan artis.'),
   el('p','','Saat diaktifkan, SELA Lyrics mengirim judul dan artis ke LRCLIB untuk mencari lirik. File audio tetap di perangkat.'),
   btn(network()?'Aktif · Nonaktifkan':'Aktifkan LRCLIB',network()?'check':'add',()=>setOnline(!network()),network()?'wide':'wide cta'))
  if(ext)e.append(btn('Lepas ekstensi','trash',()=>{ext=null;save('extension',null);setOnline(false)},'subtle'))
  body.append(e)
  heading('Berkas ekstensi')
  body.append(btn('Impor .eapk','plugin',()=>Sela.choose('extension'),'wide'),
   el('small','empty','SELA membaca info berkas tanpa memasang atau menjalankan kodenya. Saat ini hanya LRCLIB b4a08d5 yang didukung. Ekstensi streaming belum bisa memutar lagu.'))
 }
 window.musicEvent=({message,detail})=>{
  if(message)notify(message)
  if(!detail)return
  modal(detail.name||'Ekstensi')
  card.append(el('small','',[detail.author,detail.version,detail.kind].filter(Boolean).join(' · ')),
   el('p','',detail.supported?'Versi dikenali. Gunakan LRCLIB bawaan untuk mencari lirik dengan mengirim judul lagu dan artis.':'Versi atau jenis ekstensi ini belum didukung. Tidak ada kode yang dijalankan.'))
  if(detail.supported)option('Impor dan aktifkan LRCLIB','check',()=>{
   ext=detail;save('extension',detail);close();setOnline(true);notify('LRCLIB aktif')
  },'cta')
  else option('Tutup','close',close)
 }
 window.collection=({songs:items,message})=>{
  songs=items.slice().reverse()
  byId=new Map(songs.map(x=>[x.id,x]))
  for(const id of fav)if(!byId.has(id))fav.delete(id)
  recent=recent.filter(id=>byId.has(id))
  for(const list of lists)list.ids=list.ids.filter(id=>byId.has(id))
  save('lists',lists);save('recent',recent);save('favorites',[...fav])
  if(message){notify(message);if(!hub.hidden&&page!=='library')goto('library')}
  if(!hub.hidden)render()
 }
 function render(){
  head.replaceChildren();body.replaceChildren();hide('searchBox',page!=='search')
  for(const b of $('destinations').children){
   press(b,b.dataset.page===page)
   if(b.dataset.page===page&&page!=='home')head.append(el('h1','',b.getAttribute('aria-label')))
  }
  if(page==='home')renderHome()
  if(page==='library')library()
  if(page==='search')search()
  if(page==='plugin')plugin()
  highlight()
 }
 function back(){
  if(!pop.hidden){close();return true}
  if(hub.hidden){home();return true}
  if(group?.ids){goto('library','lists');return true}
  if(page!=='home'){goto('home');return true}
  return false
 }
 $('goHome').onclick=home
 $('tools').append(glyph('Tambah musik','add',addMenu),glyph('Pengaturan','sliders',()=>settings('display')))
 for(const [key,label] of [['home','Beranda'],['search','Cari'],['library','Koleksi'],['plugin','Ekstensi']]){
  const b=btn(label,key,()=>goto(key));b.dataset.page=key;$('destinations').append(b)
 }
 $('lens').append(icon('search'));query.oninput=search
 hub.addEventListener('pointerdown',()=>{auto=false})
 hub.hidden=false;$('screen').inert=true;$('screen').setAttribute('aria-hidden','true');render()
 return {sync,leave:hideHub,back,browsing:()=>!hub.hidden,
  afterSettings:()=>{if(returnToHub){returnToHub=false;home()}},
  seeking:()=>busySeek,progress:pos=>{if(!busySeek)scrub.value=pos}
 }
})()
document.body.classList.remove('boot')
