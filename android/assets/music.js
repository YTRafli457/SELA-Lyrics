'use strict'
if(typeof Sela.library==='function')window.Music=(()=>{
 const paths={
  wave:'M3 10v4m4-9v14m5-17v20m5-16v12m4-9v6',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  book:'M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14',
  person:'M17 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM3 21c0-8 18-8 18 0',
  cloud:'M7 18H5a4 4 0 0 1 0-8 7 7 0 0 1 13.6-1A4.5 4.5 0 1 1 19 18h-2M12 21V11m-4 4 4-4 4 4',
  globe:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM2.5 12h19M12 2.5a16 16 0 0 0 0 19 16 16 0 0 0 0-19',
  link:'M9.5 14.5l5-5M7 11l-2.5 2.5a4.2 4.2 0 0 0 6 6L13 17m-2-10 2.5-2.5a4.2 4.2 0 0 1 6 6L17 13',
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
 const providers={spotify:'Spotify',ytmusic:'YouTube Music'}
 const enabled=read('providers',{})
 for(const key of Object.keys(providers)){
  if(Sela.installed(key))enabled[key]=enabled[key]||{}
  else delete enabled[key]
 }
 if(!Sela.installed('lyrics'))ext=null
 let provider='',followPackage='',remoteState='',seekGeneration=null
 const remote=(cmd,n=0,generation=track?.generation)=>{
  if(!own&&track?.remote&&generation===track.generation)Sela.remote(generation,cmd,n)
 }
 const notify=message=>{
  clearTimeout(noticeTimer);text('notice',message);hide('notice',!message)
  noticeTimer=setTimeout(()=>hide('notice',true),3900)
 }
 function close(){pop.hidden=true;card.replaceChildren()}
 function modal(title){
  clearTimeout(noticeTimer);hide('notice',true)
  close();pop.hidden=false
  const top=el('div','row')
  top.append(el('h2','',title),glyph('Tutup','close',close))
  card.append(top);card.scrollTop=0;Motion.up(card,'35px')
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
  Motion.up($('screen'))
 }
 function home(){
  if(opened)window.closeSheet()
  fullscreen(false);close();auto=false
  $('screen').inert=true;$('screen').setAttribute('aria-hidden','true');hub.hidden=false
  render();$('browse').scrollTop=savedScroll
 }
 function goto(next,list=null){
  const dir=dest.indexOf(next)<dest.indexOf(page)?-1:1
  if(next==='search'&&page==='home'&&enabled[hub.dataset.source])provider=hub.dataset.source
  if(next!=='search')filter='search'
  trail=[];auto=false;close();hide('notice',true);group=list;page=next;nested=null;clearTimeout(lookupTimer)
  if(next!=='search')query.value=''
  render();$('browse').scrollTop=0
  Motion.slide($('browse'),dir)
  if(next==='search')query.focus()
 }
 function settings(which){
  returnToHub=true;savedScroll=$('browse').scrollTop
  openSheet(which)
 }
 let returnPage=null,prefPages=[],filter='search',trail=[],savedQueue=null,radioMessage=''
 const menus=PlayerMenus({el,icon,btn,glyph,head,body,open:openPrefs,back:prefBack,appearance:settings,go:goto,notify,
  request:kind=>Sela.choose(kind),read,save})
 function openPrefs(which='root',replace=false){
  if(page!=='prefs'){
   returnPage={page,group,nested,scroll:$('browse').scrollTop,big:!now.hidden,lyrics:hub.hidden}
   prefPages=[];minimize();home();group=null;nested=null;page='prefs'
  }
  if(!replace)prefPages.push(which)
  close();render();$('browse').scrollTop=0;Motion.slide($('browse'))
 }
 function prefBack(){
  if(prefPages.length>1){prefPages.pop();render();$('browse').scrollTop=0}
  else{
   const found=returnPage||{page:'home'}
   page=found.page;group=found.group;nested=found.nested;returnPage=null
   render();$('browse').scrollTop=found.scroll||0
   if(found.big&&own)expandTrack()
   if(found.lyrics)hideHub()
  }
  Motion.slide($('browse'),-1)
 }
 let homeSource=read('homeSource',null)
 const rebuild=()=>{byId=new Map([...discovered,...songs.map(x=>[x.id,x])])}
 const allItems=()=>songs
 function keep(item){
  if(!item?.extension||songs.some(t=>t.id===item.id))return true
  if(!Sela.retain(item.id)){notify('Koleksi penuh atau lagu tidak tersedia. Muat ulang katalog.');return false}
  songs.unshift(item);byId.set(item.id,item);return true
 }
 function cleanLists(){
  for(const id of fav)if(!byId.has(id))fav.delete(id)
  recent=recent.filter(id=>byId.has(id))
  for(const list of lists)list.ids=list.ids.filter(id=>byId.has(id))
  save('lists',lists);save('recent',recent);save('favorites',[...fav])
 }
 function listPicker(list){
  modal('Tambahkan lagu')
  option('Cari lagu dari ekstensi','search',()=>goto('search'))
  const items=allItems()
  const field=el('input','name')
  field.placeholder='Cari di koleksi';field.setAttribute('aria-label','Cari di koleksi')
  const container=el('div','pickSongs')
  const ids=new Set(list.ids)
  const draw=()=>{
   container.replaceChildren()
   const q=field.value.trim().toLowerCase()
   for(const item of items.filter(x=>(x.title+' '+x.artist).toLowerCase().includes(q)).slice(0,100)){
    const b=btn(item.title,'',()=>{
     if(ids.has(item.id))ids.delete(item.id);else ids.add(item.id)
     press(b,ids.has(item.id));b.lastChild.replaceWith(icon(ids.has(item.id)?'check':'add'))
    },'item',true)
    b.append(cover(item),description(item.title,item.artist),icon(ids.has(item.id)?'check':'add'))
    press(b,ids.has(item.id));container.append(b)
   }
   if(!container.children.length)container.append(el('small','empty',items.length?'Tidak ada hasil.':'Tambahkan musik dari ekstensi atau dari HP.'))
  }
  if(items.length)card.append(field)
  card.append(container);field.oninput=draw;draw()
  option('Simpan pilihan','check',()=>{list.ids=[...ids];saveLists();notify('Playlist disimpan')},'cta')
 }
 function start(item,tracks){
  hide('notice',true)
  if(!item)return
  if(item.extension&&!enabled[item.extension]){promptMissing(item.extension);return}
  if(item.extension==='spotify'){
   const match=songs.find(x=>!x.stream&&x.title.trim().toLocaleLowerCase()===item.title.trim().toLocaleLowerCase()&&
    x.artist?.trim().toLocaleLowerCase()===item.artist?.trim().toLocaleLowerCase()&&(!item.duration||Math.abs(item.duration-x.duration)<3500))
   if(!match){
    modal(item.title)
    card.append(el('small','','Spotify hanya menyediakan katalog di sini. Tambahkan file dengan judul dan artis yang sama untuk memutarnya di SELA.'))
    option('Pilih file dari HP','music',()=>{close();Sela.choose('songs')},'cta')
    option('Tambahkan ke playlist','add',()=>addList(item))
    if(enabled.ytmusic)option('Cari di YouTube Music','search',()=>{browseService('ytmusic');query.value=item.title+' '+item.artist;searchNow()})
    return
   }
  }
  if(!keep(item))return
  playAudio(item,tracks)
 }
 function promptMissing(source){
  modal(providers[source])
  card.append(el('small','','Impor lagi ekstensi ini untuk memutar lagu yang sudah disimpan.'))
  option('Impor .eapk','plugin',()=>{close();Sela.choose('extension')},'cta')
 }
 function transportStep(dir){send(dir===1?'next':'prev')}
 function userQueue(){Sela.queue()}
 function playAudio(item,tracks){
  if(!item)return
  savedQueue=null;$('resumeQueue')?.remove()
  savedScroll=$('browse').scrollTop;close();auto=false
  demo=false;manual=false;importing=null
  awaited=item.id
  Sela.begin(item.id,JSON.stringify(tracks.map(x=>x.id)))
  setTimeout(()=>{if(awaited===item.id)awaited=''},6000)
 }
 function externalPlayer(){
  minimize()
  hideHub();demo=manual=false;awaited=''
  if(own){pendingFollow=true;send('stop');apply(null);return}
  apply(last)
  if(!stageBuild&&!hasAccess())openSheet('permission')
 }
 function addMenu(){
  modal('Tambahkan musik')
  option('Pilih satu atau beberapa lagu','music',()=>{close();Sela.choose('songs')})
  option('Pilih folder musik','folder',()=>{close();Sela.choose('folder')})
  option('Pilih dari cloud','cloud',()=>{close();Sela.choose('cloud')})
  option('Impor ekstensi .eapk','plugin',()=>{close();Sela.choose('extension')})
  option('Tautan audio pribadi','link',streamDialog)
  card.append(el('small','','Pilih folder berisi lagu dan file .lrc dengan nama sama untuk memasangkan lirik otomatis. Maksimal 300 lagu per impor.'))
 }
 function toggleFav(id){
  if(!keep(byId.get(id)))return
  if(fav.has(id))fav.delete(id);else fav.add(id)
  save('favorites',[...fav]);close();highlight();drawNow()
  if(!hub.hidden)render()
  notify(fav.has(id)?'Masuk ke favorit':'Dihapus dari favorit')
 }
 function saveLists(){
  save('lists',lists);close()
  if(!hub.hidden)render()
 }
 function nameList(list,item,ids=[],title=''){
  modal(list?'Ubah nama playlist':'Playlist baru')
  const input=el('input','name');input.type='text';input.placeholder='Nama playlist';input.maxLength=60
  input.value=list?.name||title.slice(0,60);card.append(input)
  const commit=()=>{
   const name=input.value.trim()
   if(!name)return input.focus()
   if(lists.some(x=>x!==list&&x.name.toLowerCase()===name.toLowerCase()))return notify('Nama ini sudah digunakan.')
   if(list)list.name=name
   else lists.push({name,ids:item?[item.id]:ids})
   saveLists();notify('Playlist disimpan')
  }
  input.onkeydown=e=>{if(e.key==='Enter')commit()}
  option('Simpan','check',commit,'cta');input.focus()
 }
 function addList(item){
  if(!keep(byId.get(item.id)||item))return
  modal('Tambahkan ke playlist')
  option('Playlist baru','add',()=>nameList(null,item))
  for(const list of lists)option(list.name,list.ids.includes(item.id)?'check':'queue',()=>{
   if(!list.ids.includes(item.id))list.ids.push(item.id)
   saveLists();notify('Tersimpan di '+list.name)
  })
 }
 function listActions(list){
  modal(list.name)
  option('Tambahkan lagu','add',()=>listPicker(list))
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
  if(item.extension&&!songs.some(t=>t.id===item.id))return
  if(group?.ids&&group.ids.includes(item.id)){
   const n=group.ids.indexOf(item.id)
   for(const [label,dir] of [['Geser ke atas',-1],['Geser ke bawah',1]]){
    if(group.ids[n+dir])option(label,'queue',()=>{OnlineTracks.rotate(group.ids,item.id,dir);saveLists()})
   }
  }
  if(group?.ids)option('Keluarkan dari playlist','close',()=>{
   group.ids=group.ids.filter(id=>id!==item.id);saveLists()
  })
  option('Hapus dari koleksi','trash',()=>{
   modal('Hapus dari koleksi?')
   card.append(el('small','','Lagu ini juga dikeluarkan dari playlist. File asli tetap ada di perangkat.'))
   option('Hapus dari koleksi','trash',()=>{close();discovered.delete(item.id);Sela.removeSong(item.id)},'danger')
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
    open.append(cover(item),description(item.title,[item.artist,providers[item.extension]||(item.stream?'Stream':''),item.paired?'.lrc':''].filter(Boolean).join('  ·  ')))
    row.append(open,el('small','duration',item.duration?clock(item.duration):'—'))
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
  if(own?.radio){
   const status=el('small','queueHint',({loading:'Mencari rekomendasi lagu…',local:'Acak · Artis dan album terkait',ready:'Radio · Rekomendasi lagu terkait',empty:'Rekomendasi belum tersedia.'})[own.radio])
   status.setAttribute('role','status');card.append(status)
  }
  rows(card,lookupIds(ids),true);highlight()
  card.querySelector('.isCurrent')?.scrollIntoView({block:'nearest'})
 }
 window.musicQueue=({ids,items=[]})=>{
  for(const item of items)discovered.set(item.id,item)
  rebuild();queueMenu(ids)
 }
 function sleepMenu(){
  modal('Timer tidur')
  if(own?.sleep)card.append(el('small','','Musik akan dijeda dalam '+Math.ceil(own.sleep/60000)+' menit.'))
  for(const m of [15,30,45,60,90,0])option(m?m+' menit':'Matikan timer',m?'clock':'close',()=>{
   close();send('sleep',m);notify(m?'Timer '+m+' menit aktif':'Timer dimatikan')
  })
 }
 function qualityMenu(){
  if(!own?.qualities?.length)return notify('Menunggu sumber dari ekstensi…')
  const id=own.localId
  modal('Kualitas audio')
  card.append(el('small','','Jika sumber gagal, SELA mencoba pilihan lain secara otomatis.'))
  own.qualities.forEach((name,i)=>option(name,own.quality===i?'check':'music',()=>{
   close();if(own?.localId===id)send('quality',i)
  },own.quality===i?'cta':''))
 }
 function playingOptions(){
  if(!own)return
  modal('Pemutaran')
  option('Efek suara','wave',()=>openPrefs('audio'))
  option('Pengaturan pemutar','sliders',()=>openPrefs('player'))
  if(own.extension==='ytmusic')option('Mulai radio lagu','radio',()=>{close();send('radio')})
  if(own.qualities?.length)option('Kualitas audio','sliders',qualityMenu)
  option('Lihat antrean','queue',userQueue)
  option('Tambahkan ke playlist','add',()=>addList({id:own.localId}))
  option('Timer tidur'+(own.sleep?' · '+Math.ceil(own.sleep/60000)+' mnt':''),'clock',sleepMenu)
  option('Buka lirik .lrc','music',()=>{close();$('file').click()})
  option('Berhenti dan ikuti pemutar lain','radio',externalPlayer)
 }
 function shuffle(){
  if(own?.extension==='ytmusic')notify(own.shuffle?'Kembali ke antrean awal':'Mengacak rekomendasi lagu ini…')
  else notify(own?.shuffle?'Acak nonaktif':'Acak aktif')
  send('shuffle')
 }
 const toggle=glyph('Putar','play',()=>send('toggle'),'primaryPlay')
 const heart=glyph('Favorit','heart',()=>{if(own)toggleFav(own.localId)})
 const random=glyph('Acak','shuffle',shuffle)
 const loop=glyph('Ulangi','repeat',()=>{if(own){notify(['Ulang mati','Ulang semua','Ulang satu'][(own.repeat+1)%3]);send('repeat')}})
 const more=glyph('Opsi pemutaran','more',playingOptions)
 $('transport').append(heart,random,glyph('Sebelumnya','prev',()=>transportStep(-1)),toggle,glyph('Berikutnya','next',()=>transportStep(1)),loop,more)
 function remoteControls(data){
  const r=data?.remote
  const box=$('remoteKeys')
  const marker=[data?.generation,data?.playing,r?.prev,r?.next,r?.toggle].join('|')
  if(marker===remoteState)return
  remoteState=marker;box.replaceChildren()
  if(r?.prev)box.append(glyph('Sebelumnya','prev',()=>remote('prev')))
  if(r?.toggle)box.append(glyph(data.playing?'Jeda':'Putar',data.playing?'pause':'play',()=>remote(data.playing?'pause':'play'),'remoteMain'))
  if(r?.next)box.append(glyph('Berikutnya','next',()=>remote('next')))
  box.hidden=!box.children.length
 }
 scrub.oninput=()=>{if(!busySeek)seekGeneration=own?.localId||track?.generation;busySeek=true;text('clock',clock(+scrub.value)+' / '+clock(+scrub.max))}
 scrub.onchange=()=>{
  if(own&&seekGeneration===own.localId)send('seek',+scrub.value)
  else if(!own)remote('seek',+scrub.value,seekGeneration)
  busySeek=false
 }
 scrub.onpointercancel=()=>busySeek=false
 scrub.onblur=()=>busySeek=false
 const press=(e,state)=>e.setAttribute('aria-pressed',String(!!state))
 function highlight(){
  for(const e of document.querySelectorAll('.songRow'))e.classList.toggle('isCurrent',e.dataset.id===own?.localId)
  press(heart,fav.has(own?.localId))
 }
 const now=el('section','nowPlaying')
 now.id='nowPlaying';now.hidden=true;now.setAttribute('aria-label','Sedang diputar')
 hub.after(now)
 const panelTop=el('div','npTop'),face=el('div','npFace'),npPanel=el('div','npPanel')
 const npName=btn('Kualitas audio','',qualityMenu,'npName'),npTitle=el('h1'),npArtist=el('p'),npHeading=el('div','npHeading')
 const npFav=glyph('Favorit','heart',()=>toggleFav(own.localId))
 const npTitleBox=el('div','npTitleBox')
 npTitleBox.append(npTitle,npArtist)
 npHeading.append(npTitleBox,npFav)
 const npSlider=el('input','npSlider')
 npSlider.type='range';npSlider.min=0;npSlider.setAttribute('aria-label','Posisi lagu')
 const npTime=el('div','npTime'),atLabel=el('span'),endLabel=el('span')
 npTime.append(atLabel,endLabel)
 const npKeys=el('div','npKeys'),npTabs=el('div','npTabs')
 const npPlay=glyph('Putar','play',()=>send('toggle'),'npPlay')
 const npRandom=glyph('Acak','shuffle',shuffle)
 const npRepeat=glyph('Ulangi','repeat',()=>send('repeat'))
 const npButton=glyph('Tambahkan ke playlist','add',()=>addList(byId.get(own.localId)||{id:own.localId}),'addTrack')
 let npId='',npDragging=false
 function minimize(){
  if(!now.hidden)Motion.up(hub,'-16px')
  now.hidden=true;hub.inert=false;npDragging=false
 }
 function showLyrics(){
  if(page==='prefs'&&returnPage){
   const saved=returnPage;returnPage=null;page=saved.page;group=saved.group;nested=saved.nested
   render();$('browse').scrollTop=saved.scroll||0
  }
  minimize();savedScroll=$('browse').scrollTop;hideHub()
 }
 function expandTrack(){
  if(!own)return showLyrics()
  now.hidden=false;hub.inert=true;drawNow()
  Motion.up(now,'22%')
 }
 function sourceLabel(t){return t.matched?'Koleksi HP':providers[t.extension]||(t.stream?'Audio pribadi':'Offline')}
 panelTop.append(glyph('Kecilkan','back',minimize,'npBack'),npName,npButton,glyph('Opsi pemutaran','more',playingOptions))
 npKeys.append(npRandom,glyph('Sebelumnya','prev',()=>send('prev')),npPlay,glyph('Berikutnya','next',()=>send('next')),npRepeat)
 npTabs.append(btn('Selanjutnya','',userQueue),btn('Lirik','',showLyrics),btn('Info','',()=>{
  modal(own.title)
  card.append(el('p','',[own.artist,own.album].filter(Boolean).join(' · ')),
   el('small','',sourceLabel(own)+' · '+(own.duration?clock(own.duration):'Menyiapkan audio')))
  option('Tambahkan ke playlist','add',()=>addList(byId.get(own.localId)||{id:own.localId}))
 }))
 npSlider.oninput=()=>{npDragging=true;atLabel.textContent=clock(+npSlider.value)}
 npSlider.onchange=()=>{send('seek',+npSlider.value);npDragging=false}
 npSlider.onpointercancel=()=>{npDragging=false}
 npPanel.append(npHeading,npSlider,npTime,npKeys,npTabs)
 now.append(panelTop,face,npPanel)
 function drawNow(){
  if(!own){minimize();return}
  if(now.hidden)return
  now.classList.toggle('waiting',!!(own.loading||own.buffering))
  if(npId!==own.localId){
   npId=own.localId;npDragging=false
   const art=cover({...own,id:npId})
   const img=art.querySelector('img')
   const backdrop=el('div','npBackdrop')
   if(img){img.loading='eager';backdrop.append(img.cloneNode())}
   face.replaceChildren(backdrop,art)
   Motion.animate(art,[{scale:'.87',rotate:'-4deg',opacity:.28},{scale:'1',rotate:'0deg',opacity:1}],390)
   Motion.up(npTitleBox)
   npTitle.textContent=own.title;npArtist.textContent=own.artist||'Artis tidak diketahui'
  }
  const artist=[own.artist||'Artis tidak diketahui',own.radio==='ready'?'Radio':own.radio==='loading'?'Menyiapkan radio…':'',own.speed&&Math.abs(own.speed-1)>.001?Number(own.speed.toFixed(2))+'×':''].filter(Boolean).join(' · ')
  if(npArtist.textContent!==artist)npArtist.textContent=artist
  const format=own.qualities?.[own.quality]
  npName.disabled=!format
  npName.textContent=format?((own.loading||own.buffering?'Memuat · ':'')+format+' ⌄'):(own.loading?'Mencari sumber…':sourceLabel(own))
  const running=own.started??own.playing
  if(npPlay.dataset.state!==String(running)){
   npPlay.dataset.state=running
   npPlay.replaceChildren(icon(running?'pause':'play'));npPlay.setAttribute('aria-label',running?'Jeda':'Putar')
  }
  npPlay.disabled=!!own.loading
  npSlider.max=own.duration||1;npSlider.disabled=!!own.loading||!own.duration
  if(!npDragging){npSlider.value=own.position;atLabel.textContent=clock(own.position||0)}
  endLabel.textContent=own.duration?clock(own.duration):'–:––'
  press(npFav,fav.has(npId));press(npRandom,own.shuffle);press(npRepeat,own.repeat)
  npRepeat.classList.toggle('repeatOne',own.repeat===2)
  npRepeat.setAttribute('aria-label',['Ulang mati','Ulang semua','Ulang satu'][own.repeat]||'Ulangi')
 }
 function sync(data,changed){
  own=data?.localId?data:null
  if(own){savedQueue=null;$('resumeQueue')?.remove()}
  if((own?.radio||'')!==radioMessage){
   radioMessage=own?.radio||''
   if(!pop.hidden&&card.querySelector('.queueHint'))userQueue()
   if(radioMessage==='local')notify('Radio memakai lagu dari artis atau album terkait.')
   if(radioMessage==='empty')notify('Rekomendasi belum tersedia. Coba radio lagi atau matikan Acak.')
   if(radioMessage==='ready')notify('Radio lagu aktif · rekomendasi sudah diacak')
  }
  if(own?.extension&&!byId.has(own.localId)){
   const row={...own,id:own.localId,kind:'track'}
   discovered.set(row.id,row);byId.set(row.id,row)
  }
  if(own?.extension&&changed)keep(byId.get(own.localId))
  drawNow()
  random.hidden=loop.hidden=false
  if(pendingFollow&&last&&!last.localId){
   pendingFollow=false
   if(!stageBuild&&!hasAccess())openSheet('permission')
  }
  if(own?.stream&&own.duration>0&&byId.has(own.localId))byId.get(own.localId).duration=own.duration
  if(followPackage&&data?.app===followPackage&&data.playing&&!opened){
   followPackage='';hideHub()
  }
  if(own&&(awaited===own.localId||changed&&own.playing)){
   recent=[own.localId,...recent.filter(i=>i!==own.localId)].slice(0,60)
   save('recent',recent)
  }
  if((own&&awaited===own.localId)||(data&&auto&&data.playing&&!opened)){
   awaited='';if(!own?.extension)hideHub()
  }
  if(changed){
   busySeek=false;highlight()
   if(!hub.hidden&&page==='home'&&pop.hidden&&!own?.extension)render()
  }
  remoteControls(data)
  hide('transport',!own)
  scrub.hidden=!(own||data?.remote?.seek&&data.duration>0&&data.position>=0)
  if(!own&&!scrub.hidden){
   scrub.max=data.duration;scrub.disabled=false
   if(!busySeek)scrub.value=data.position
  }
  if(own){
   scrub.max=own.duration||1;scrub.disabled=!!own.loading||!own.duration;toggle.disabled=!!own.loading
   const running=own.started??own.playing
   if(toggle.dataset.state!==String(running)){
    toggle.dataset.state=running;toggle.replaceChildren(icon(running?'pause':'play'))
    toggle.setAttribute('aria-label',running?'Jeda':'Putar')
   }
   press(random,own.shuffle);press(loop,own.repeat);press(more,own.sleep)
   loop.classList.toggle('repeatOne',own.repeat===2)
   loop.setAttribute('aria-label',['Ulang mati','Ulang semua','Ulang satu'][own.repeat])
   if(!busySeek)scrub.value=own.position
  }
  const line=mini.querySelector('progress');if(line)line.value=data?.duration?data.position/data.duration:0
  const mk=[key,data?.quality,data?.loading,data?.buffering,data?.playing,data?.hasCover,data?.generation,data?.remote?.toggle,data?.remote?.next].join('|')
  if(mk===miniKey)return
  const first=mini.hidden||mini.dataset.song!==key
  miniKey=mk;mini.hidden=!data;mini.replaceChildren()
  mini.classList.toggle('waiting',!!(own?.loading||own?.buffering))
  mini.dataset.song=key
  if(first&&data)Motion.up(mini)
  if(!data)return
  const open=btn('Buka pemutar','',()=>own?expandTrack():showLyrics(),'item',true)
  open.append(cover(own?{...own,id:own.localId}:data),description(data.title,own?.loading||own?.buffering?('Memuat · '+(own.qualities?.[own.quality]||'mencari sumber…')):data.artist||'SELA Lyrics'))
  mini.append(open)
  if(own){
   const line=el('progress');line.max=1;line.value=own.duration?own.position/own.duration:0;mini.append(line)
  }
  if(own)mini.append(glyph(own.playing?'Jeda':'Putar',own.playing?'pause':'play',()=>send('toggle')),glyph('Tutup pemutar','close',()=>send('stop')))
  else if(data.remote?.toggle){
   mini.append(glyph(data.playing?'Jeda':'Putar',data.playing?'pause':'play',()=>remote(data.playing?'pause':'play')))
   if(data.remote.next)mini.append(glyph('Berikutnya','next',()=>remote('next')))
  }else mini.append(glyph('Buka','arrow',hideHub))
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
 function rail(){
  const strip=el('div','rail');body.append(strip);return strip
 }
 function browseLists(){
  heading('Playlist kamu',btn('Semua','arrow',()=>goto('library','lists'),'subtle'))
  const strip=rail()
  for(const list of lists.slice(0,12)){
   const items=lookupIds(list.ids)
   const b=btn('Buka '+list.name,'',()=>goto('library',list),'sleeve',true)
   const art=el('div','mosaic')
   for(let i=0;i<4;i++)art.append(cover(items[i]||{title:String.fromCharCode(65+(list.name.charCodeAt(0)+i)%5)}))
   b.append(art,description(list.name,items.length+' lagu'));strip.append(b)
  }
  const make=btn('Buat playlist','',()=>nameList(),'sleeve',true)
  const frame=el('div','newList');frame.append(icon('add'))
  make.append(frame,description('Playlist baru','Buat di perangkat'));strip.append(make)
 }
 function trackRail(name,items){
  if(!items.length)return
  heading(name)
  const strip=rail()
  for(const item of items.slice(0,14)){
   const b=btn('Putar '+item.title,'',()=>start(item,items),'sleeve',true)
   b.append(cover(item),description(item.title,item.artist))
   strip.append(b)
  }
 }
 function renderHome(){
  if(savedQueue&&!own&&menus.options.remember){
   const row=savedQueue.items?.find(i=>i.id===savedQueue.id)
   if(row){
    const resume=btn('Lanjutkan antrean','play',()=>Sela.resumeQueue?.(),'resumeQueue',true)
    resume.id='resumeQueue'
    resume.append(description('Lanjutkan · '+row.title,savedQueue.ids.length+' lagu  ·  '+clock(savedQueue.position||0)),icon('queue'))
    body.append(resume)
   }
  }
  const selected=homeSource??(enabled.ytmusic?'ytmusic':enabled.spotify?'spotify':songs.length?'':'ytmusic')
  const tabs=el('div','tabs sourceBar')
  for(const key of ['ytmusic','spotify','']){
   const b=btn(providers[key]||'Offline','',()=>{
    nested=null;trail=[];provider=homeSource=key;save('homeSource',key);render();$('browse').scrollTop=0;Motion.slide(body)
   })
   press(b,selected===key);tabs.append(b)
  }
  head.append(tabs)
  hub.dataset.source=selected
  if(!selected){offlineHome();return}
  const name=providers[selected]
  if(!enabled[selected]){
   promptImport(selected)
   const actions=el('div','shortcuts')
   actions.append(btn('Tambah lagu','add',addMenu),btn('Ikuti pemutar','radio',externalPlayer));body.append(actions)
   if(lists.length)browseLists()
   return
  }
  const online=el('div','findRow')
  online.append(btn('Cari di '+name,'search',()=>browseService(selected),'findMusic'),glyph('Muat ulang','repeat',()=>{feeds.clear();pendingKey='';render()}))
  body.append(online)
  if(selected==='spotify')empty('Katalog Spotify · Pemutaran dari file yang cocok di HP.')
  load(selected,'home')
  trackRail('Baru diputar',lookupIds(recent).filter(t=>t.extension===selected))
  if(lists.length)browseLists()
 }
 function offlineHome(){

  const local=songs.filter(x=>!x.extension)
  const latest=lookupIds(recent).filter(x=>!x.extension)
  body.append(hero(latest[0]))
  const actions=el('div','shortcuts')
  actions.append(btn('Favorit','heart',()=>goto('library','fav')),btn('Playlist','queue',()=>goto('library','lists')))
  body.append(actions)
  if(local.length){
   heading(latest.length?'Baru diputar':'Baru ditambahkan',btn('Lihat semua','',()=>goto('library',latest.length?'recent':null),'subtle'))
   rows(body,(latest.length?latest:local).slice(0,5))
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
  const online=Object.keys(providers).filter(key=>enabled[key])
  if(online.length){
   const r=el('div','streamShortcuts')
   for(const key of online)r.append(btn(providers[key],'radio',()=>browseService(key)))
   links.append(r)
  }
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
  const items=group==='fav'?lookupIds([...fav].reverse()):group==='recent'?lookupIds(recent):group?.ids?lookupIds(group.ids):allItems()
  const caption=group?.name||items.length+' lagu'
  heading(caption,items.length?btn('Putar','play',()=>start(items[0],items),'subtle'):null)
  if(group?.ids){
   const tools=el('div','listTools')
   tools.append(btn('Tambahkan lagu','add',()=>listPicker(group),'cta'),glyph('Opsi playlist','more',()=>listActions(group)))
   body.append(tools)
  }
  if(items.length)rows(body,items)
  else if(!group)body.append(hero())
  else empty('Belum ada lagu di sini.')
 }
 function streamDialog(){
  modal('Audio pribadi')
  card.append(el('small','','Gunakan tautan HTTPS langsung ke berkas audio milikmu. Tautan dan judul disimpan di koleksi perangkat ini.'))
  const fields=[]
  for(const [name,label,type] of [['audioUrl','Tautan HTTPS ke audio','url'],['audioTitle','Judul lagu','text'],['audioArtist','Artis (opsional)','text']]){
   const input=el('input','name')
   input.id=name;input.type=type;input.placeholder=label;input.setAttribute('aria-label',label)
   input.autocomplete='off';input.maxLength=type==='url'?1800:160
   card.append(input);fields.push(input)
  }
  const [url,title,artist]=fields
  const feedback=el('small','','MP3, M4A, FLAC, OGG, Opus, AAC atau WAV. Gunakan tautan tanpa login, token, atau parameter.')
  const info=feedback.textContent
  for(const field of fields)field.oninput=()=>{feedback.textContent=info}
  card.append(feedback)
  option('Simpan dan putar','play',()=>{
   if(!/^https:\/\/.+\.(mp3|m4a|ogg|opus|flac|wav|aac)$/i.test(url.value.trim())||/[?#]/.test(url.value)){
    feedback.textContent='Periksa tautan berkas. Contoh format https://koleksi.example/lagu.mp3'
    url.focus();return
   }
   if(!title.value.trim()){feedback.textContent='Isi judul lagunya dulu.';title.focus();return}
   Sela.streamFile(url.value.trim(),title.value.trim(),artist.value.trim())
  },'cta')
  url.focus()
 }
 window.streamSaved=({id})=>{
  close();awaited=id;demo=manual=false;importing=null;auto=false;followPackage=''
  setTimeout(()=>{if(awaited===id)awaited=''},31000)
 }
 function browseService(key){
  provider=key;filter='search';query.value='';goto('search')
 }
 let pendingInstall=null,requestId=0,lookupTimer=0,nested=null,pendingKey=''
 const feeds=new Map(),discovered=new Map()
 function sourceTabs(){
  const row=el('div','tabs sources')
  for(const key of ['','ytmusic','spotify']){
   const b=btn(providers[key]||'Koleksi','',()=>{
    provider=key;nested=null;filter='search';trail=[];Motion.slide(body)
    if(!key&&query.value.trim().startsWith('https://'))query.value=''
    render();query.focus()
   })
   press(b,key===provider);row.append(b)
  }
  head.append(row)
  query.placeholder=provider?'Lagu, artis, album, playlist, atau tautan':'Judul, artis, atau album'
  query.maxLength=provider?800:180
 }
 function promptImport(key){
  const panel=el('div','pluginCard sourceIntro')
  panel.append(el('h2','',providers[key]),
   el('small','',key==='spotify'?'Jelajahi katalog. Untuk memutar, tambahkan audio dari HP dengan judul dan artis yang sama.':'Impor ekstensi untuk melihat katalog dan memutar audio yang tersedia di SELA.'),
   btn('Impor .eapk','plugin',()=>Sela.choose('extension'),'wide cta'),
   el('small','',key==='spotify'?'sp-ce35dbf.eapk':'Youtube_music-ba0fa73.eapk'))
  body.append(panel)
 }
 function retryFeed(key,mode,value,cacheKey){
  empty('Katalog belum bisa dimuat. Periksa koneksi atau akses ekstensi.')
  body.append(btn('Coba lagi','repeat',()=>{feeds.delete(cacheKey);render()},'wide'))
 }
 function load(key,mode,value=''){
  if(!enabled[key])return promptImport(key)
  const cacheKey=JSON.stringify([key,mode,value])
  const cached=feeds.get(cacheKey)
  if(!cached){
   Motion.placeholder(body,'Memuat dari '+providers[key]+'…')
   if(pendingKey===cacheKey)return
   pendingKey=cacheKey
   const token=++requestId
   Sela.feed(token,key,mode,value)
   setTimeout(()=>{if(token===requestId&&pendingKey===cacheKey)window.feedResult({token,source:key})},26000)
   return
  }
  if(!cached.sections)return retryFeed(key,mode,value,cacheKey)
  if(!cached.sections.length){empty('Belum ada hasil. Coba judul atau nama artis lain.');return}
  for(const {title,items} of cached.sections){
   const tracks=items.filter(t=>t.kind==='track')
   if(mode!=='home'&&tracks.length===items.length){
    heading(title||'Lagu',tracks.length>1?btn('Putar','play',()=>start(tracks[0],tracks),'subtle'):null)
    if(['item','playlist','album'].includes(mode)){
     const name=nested?.kind==='artist'?title:nested?.title||title
     const saveAll=btn('Simpan sebagai playlist','add',()=>saveCollection(name,tracks),'wide cta')
     body.append(saveAll,el('small','saveHint',tracks.length+' lagu · Simpan daftar di HP. Pemutaran tetap perlu koneksi.'))
     if(tracks.length>=300)empty('Koleksi ini menampilkan hingga 300 lagu pertama.')
    }
    rows(body,tracks)
   }else{
    heading(title||'Pilihan lagu')
    const strip=rail();strip.dataset.shelf=key
    for(const item of items){
     const isTrack=item.kind==='track'
     const b=btn((isTrack?'Putar ':'Buka ')+item.title,'',()=>{
      if(isTrack)start(item,tracks)
      else{
       trail.push({nested,scroll:$('browse').scrollTop});nested={id:item.id,source:key,title:item.title,kind:item.kind}
       query.blur();render();$('browse').scrollTop=0;Motion.slide($('browse'))
      }
     },'sleeve',true)
     const kind={album:'Album',playlist:'Playlist',artist:'Artis'}[item.kind]
     b.append(cover(item),description(item.title,isTrack?item.artist||providers[key]:[kind,item.artist].filter(Boolean).join(' · ')))
     if(kind)b.dataset.kind=item.kind
     strip.append(b)
    }
   }
  }
  highlight()
 }
 let importToken=0,pendingList=null
 function saveCollection(title,tracks){
  if(pendingList)return notify('Masih menyimpan playlist…')
  const ids=[...new Set(tracks.map(t=>t.id))]
  if(!ids.length)return
  modal('Simpan sebagai playlist')
  const field=el('input','name');field.maxLength=60;field.setAttribute('aria-label','Nama playlist')
  field.value=title.slice(0,60)
  card.append(field,el('small','',ids.length+' lagu disimpan di Koleksi. Perubahan di YouTube tidak disinkronkan otomatis.'))
  option('Simpan','check',()=>{
   const name=field.value.trim()
   if(!name)return field.focus()
   if(lists.some(l=>l.name.toLowerCase()===name.toLowerCase()))return notify('Nama ini sudah digunakan.')
   if(pendingList)return
   const token=++importToken
   pendingList={token,name,ids,tracks}
   close();notify('Menyimpan '+ids.length+' lagu…')
   Sela.retainList(token,JSON.stringify(ids))
  },'cta')
 }
 window.playlistResult=({token,ok})=>{
  if(!pendingList||pendingList.token!==token)return
  const {name,ids,tracks}=pendingList;pendingList=null
  if(!ok)return notify('Playlist belum tersimpan. Periksa ruang koleksi atau muat ulang hasil.')
  const old=new Set(songs.map(t=>t.id))
  songs.unshift(...tracks.filter(t=>!old.has(t.id)))
  rebuild()
  lists.push({name,ids})
  save('lists',lists)
  if(page==='library'&&!hub.hidden)render()
  notify('Tersimpan di Koleksi · '+ids.length+' lagu')
 }
 function exitNested(){
  const previous=trail.pop()
  nested=previous?.nested||null;render();$('browse').scrollTop=previous?.scroll||0;Motion.slide($('browse'),-1)
 }
 window.feedResult=({token,source,sections})=>{
  if(token!==requestId||!pendingKey)return
  const k=pendingKey;pendingKey=''
  if(!enabled[source])return
  for(const group of sections||[])for(const item of group.items)if(item.kind==='track')discovered.set(item.id,item)
  while(discovered.size>1500)discovered.delete(discovered.keys().next().value)
  rebuild()
  feeds.set(k,{sections});if(feeds.size>6)feeds.delete(feeds.keys().next().value)
  if(!hub.hidden&&['home','search'].includes(page)){render();Motion.up(body,'9px')}
 }
 function searchNow(){
  clearTimeout(lookupTimer)
  body.replaceChildren()
  const term=query.value.trim(),item=OnlineTracks.parse(term)
  if(!provider){
   const matches=allItems().filter(i=>[i.title,i.artist,i.album].join(' ').toLocaleLowerCase().includes(term.toLocaleLowerCase()))
   heading(term?matches.length+' hasil':'Semua lagu')
   rows(body,matches);highlight()
   if(!matches.length)empty(allItems().length?'Tidak ada lagu yang cocok.':'Tambahkan musik dari perangkat lewat tombol +.')
   return
  }
  if(!enabled[provider])return promptImport(provider)
  if(provider==='ytmusic'&&!item){
   const types=el('div','types')
   let selected
   for(const [kind,label] of [['search','Semua'],['songs','Lagu'],['playlists','Playlist'],['albums','Album'],['artists','Artis'],['videos','Video']]){
    const button=btn(label,'',()=>{query.blur();filter=kind;searchNow();Motion.slide(body)})
    button.dataset.kind=kind;press(button,kind===filter);types.append(button)
    if(kind===filter)selected=button
   }
   body.append(types);types.scrollLeft=Math.max(0,selected.offsetLeft-(types.clientWidth-selected.offsetWidth)/2)
  }
  if(!term)return filter==='search'?load(provider,'home'):empty('Ketik judul atau nama artis untuk mencari.')

  if(item){
   const code=item.id.split(':').pop()
   if(item.provider!==provider){empty('Pilih tab '+providers[item.provider]+' untuk tautan ini.');return}
   if(item.kind==='video'){
    const list=new URL(term).searchParams.get('list')
    if(list&&/^[a-zA-Z0-9_-]{8,100}$/.test(list))body.append(btn('Buka playlist dari tautan','queue',()=>{
     query.value='https://music.youtube.com/playlist?list='+list;query.blur();searchNow()
    },'wide cta'))
    return load(provider,'track',code)
   }
   if(item.kind==='playlist'||item.kind==='album')return load(provider,item.kind,code)
   empty('Cari berdasarkan judul dan artis untuk sumber ini.');return
  }
  if(term.includes('://')||term.length>180)return empty('Gunakan judul singkat atau tautan musik yang sesuai.')
  if(term.length<2)return empty('Masukkan minimal dua karakter.')
  load(provider,provider==='ytmusic'?filter:'search',term)
 }
 function search(){
  nested=null;trail=[]
  clearTimeout(lookupTimer)
  if(!provider)return searchNow()
  requestId++;pendingKey=''
  body.replaceChildren()
  lookupTimer=setTimeout(searchNow,400)
 }
 query.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();query.blur();searchNow()}}
 function setOnline(value){
  $('online').checked=value;$('online').onchange();render()
 }
 function changeExtension(key,detail){
  if(pendingInstall)return
  pendingInstall={key,detail}
  close();notify(detail?'Menyiapkan ekstensi…':'Melepas ekstensi…')
  Sela.extension(key,detail?.hash||'',!!detail)
 }
 window.extensionResult=({key,ok})=>{
  if(pendingInstall?.key!==key)return
  const {detail}=pendingInstall;pendingInstall=null
  feeds.clear();pendingKey='';requestId++
  if(!ok){notify('Ekstensi gagal dimuat. Pilih ulang berkas versi yang didukung.');return}
  if(key==='lyrics'){
   ext=detail;save('extension',ext);setOnline(!!ext)
  }else{
   if(detail)enabled[key]=detail;else delete enabled[key]
   save('providers',enabled)
   if(detail){provider=homeSource=key;save('homeSource',key);goto('home')}
   else{if(provider===key)provider='';render()}
  }
  notify((providers[key]||'LRCLIB')+(detail?' aktif':' dilepas'))
 }
 function manage(key){
  modal(providers[key])
  card.append(el('small','',key==='spotify'?'Katalog aktif. Pemutaran memakai file yang cocok dari koleksi HP.':'Sumber audio yang didukung akan diputar oleh SELA.'))
  option('Cari lagu','search',()=>browseService(key),'cta')
  option('Lepas ekstensi','trash',()=>changeExtension(key,null))
 }
 function plugin(){
  body.append(btn('Impor .eapk','plugin',()=>Sela.choose('extension'),'wide cta'))
  const sources=el('div','streamShelf')
  for(const key of ['ytmusic','spotify']){
   const active=enabled[key],name=providers[key]
   const box=el('div','service '+key)
   const entry=btn(active?'Cari di '+name:'Impor '+name,key==='spotify'?'radio':'play',()=>active?browseService(key):Sela.choose('extension'),'item',true)
   entry.append(description(name,active?(key==='spotify'?'Katalog':'Aktif')+' · '+(active.version||'EAPK'):key==='spotify'?'Katalog · ce35dbf':'Musik · ba0fa73'))
   box.append(entry,active?glyph('Kelola '+name,'more',()=>manage(key)):btn('Impor','',()=>Sela.choose('extension'),'enableService'))
   sources.append(box)
  }
  body.append(sources)
  heading('Audio pribadi')
  const direct=el('div','streamShortcuts')
  direct.append(btn('Tautan audio','link',streamDialog),btn('Cloud','cloud',()=>Sela.choose('cloud')))
  body.append(direct)
  heading('Lirik')
  const e=el('div','pluginCard')
  e.append(el('b','eyebrow',ext?'EKSTENSI AKTIF':'INTEGRASI BAWAAN'),el('h2','','LRCLIB'),
   el('small','',ext?'Lirik sinkron · '+ext.version:'Opsional · lrclib_lyrics-b4a08d5.eapk'),
   el('p','','Pencarian otomatis mengirim judul dan artis ke LRCLIB.'),
   btn(network()?'Aktif · Nonaktifkan':'Aktifkan LRCLIB',network()?'check':'add',()=>setOnline(!network()),network()?'wide':'wide cta'))
  if(ext)e.append(btn('Lepas ekstensi','trash',()=>changeExtension('lyrics',null),'subtle'))
  body.append(e)
 }
 window.musicEvent=({message,detail})=>{
  if(message)notify(message)
  if(!detail)return
  modal(detail.name||'Ekstensi')
  const label=providers[detail.adapter]||(detail.adapter==='lyrics'?'LRCLIB':'')
  card.append(el('small','',[detail.author,detail.version,detail.kind].filter(Boolean).join(' · ')))
  if(!detail.supported||!label){
   card.append(el('p','','Versi ini belum didukung. Pilih paket yang sesuai dengan versi di tab Ekstensi.'))
   return
  }
  const note=detail.adapter==='lyrics'?'Judul dan artis akan dikirim ke LRCLIB.':detail.adapter==='spotify'?
   'Katalog Spotify tersedia jika layanan mengizinkan. Pemutaran memerlukan audio yang sesuai dari koleksi HP.':
   'Katalog dan pencarian berasal dari ekstensi. SELA memutar audio yang tersedia langsung di aplikasi.'
  card.append(el('p','',note),el('small','','Berkas cocok dengan versi yang dikenali. Kode pihak ketiga berjalan dengan izin SELA dan dapat terhubung ke internet. Aktifkan hanya jika kamu percaya sumbernya.'))
  option('Impor dan aktifkan '+label,'check',()=>changeExtension(detail.adapter,detail),'cta')
 }
 window.collection=({songs:items,message,saved})=>{
  if(saved&&!own){
   savedQueue=saved
   for(const item of saved.items||[])discovered.set(item.id,item)
  }
  songs=items.slice().reverse()
  rebuild();cleanLists()
  if(message){notify(message);if(!hub.hidden&&page!=='library')goto('library')}
  if(!hub.hidden&&page!=='prefs')render()
 }
 function render(){
  hub.classList.toggle('prefs',page==='prefs')
  hub.dataset.source=page==='search'?provider:''
  head.replaceChildren();body.replaceChildren();hide('searchBox',page!=='search'||!!nested)
  if(page==='prefs'){menus.render(prefPages.at(-1)||'root');return}
  for(const b of $('destinations').children){
   press(b,b.dataset.page===page)
   if(b.dataset.page===page&&page!=='home')head.append(el('h1','',b.getAttribute('aria-label')))
  }
  if(nested){
   const old=nested
   head.append(btn(old.title,'back',exitNested,'subtle nestedBack'))
   load(old.source,'item',old.id);return
  }
  if(page==='home')renderHome()
  if(page==='library')library()
  if(page==='search'){sourceTabs();searchNow()}
  if(page==='plugin')plugin()
  highlight()
 }
 function back(){
  if(!pop.hidden){close();return true}
  if(!now.hidden){minimize();return true}
  if(hub.hidden){home();return true}
  if(page==='prefs'){prefBack();return true}
  if(nested){exitNested();return true}
  if(group?.ids){goto('library','lists');return true}
  if(page!=='home'){goto('home');return true}
  return false
 }
 const dest=['home','search','library','plugin']
 $('goHome').onclick=home
 $('tools').append(glyph('Tambah musik','add',addMenu),glyph('Pengaturan','sliders',()=>openPrefs()))
 for(const [key,label] of [['home','Beranda'],['search','Cari'],['library','Koleksi'],['plugin','Ekstensi']]){
  const b=btn(label,key,()=>goto(key));b.dataset.page=key;$('destinations').append(b)
 }
 $('lens').append(icon('search'));query.oninput=search
 hub.addEventListener('pointerdown',()=>{auto=false;followPackage=''})
 rebuild()
 hub.hidden=false;$('screen').inert=true;$('screen').setAttribute('aria-hidden','true');render()
 Motion.mount({browse:$('browse'),mini,now,face,track:()=>!!own,open:expandTrack,close:minimize,turn:transportStep,lyrics:showLyrics,
  change:dir=>{
   if(!dir)return page!=='prefs'&&!nested&&!group?.ids
   const key=dest[dest.indexOf(page)+dir]
   if(key){goto(key);query.blur()}
  }})
 return {sync,leave:hideHub,back,browsing:()=>!hub.hidden,
  afterSettings:()=>{if(returnToHub){returnToHub=false;home()}},
  seeking:()=>busySeek,progress:pos=>{
   if(!busySeek)scrub.value=pos
   if(own&&!npDragging&&!now.hidden){npSlider.value=pos;atLabel.textContent=clock(pos)}
   const bar=mini.querySelector('progress')
   if(bar&&own?.duration)bar.value=pos/own.duration
  }
 }
})()
document.body.classList.remove('boot')
Motion.boot()
