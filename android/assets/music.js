'use strict'
if(typeof Sela.library==='function')window.Music=(()=>{
 const paths={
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
 const enabled=read('providers',{spotify:true,ytmusic:true})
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
  card.append(top);card.scrollTop=0
 }
 pop.onclick=e=>{if(e.target===pop)close()}
 const option=(label,symbol,fn,cls='')=>card.append(btn(label,symbol,fn,'option '+cls))
 function cover(item){
  const e=el('div','art')
  if(item?.provider){
   e.classList.add('badge',item.provider)
   e.append(icon(item.provider==='spotify'?'radio':'play'))
  }else if(item?.hasCover&&item.id){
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
 // Mixed playlists use SELA's order. The foreground service continues to own audio files.
 // A saved provider item is always opened in the isolated player, never in MediaPlayer.
 const webTracks=OnlineTracks.restore(read('bookmarks',[]))
 let homeSource=read('homeSource',null),mix=null
 const rebuild=()=>{byId=new Map([...webTracks,...songs.map(x=>[x.id,x])])}
 const allItems=()=>[...webTracks.values()].reverse().concat(songs)
 const persistWeb=()=>save('bookmarks',[...webTracks.values()].map(({url,title})=>({url,title})))
 function bookmark(item,listName){
  if(!item||(!webTracks.has(item.id)&&webTracks.size>=1200))return false
  const old=webTracks.get(item.id)
  webTracks.set(item.id,item)
  try{persistWeb()}catch{if(old)webTracks.set(item.id,old);else webTracks.delete(item.id);return false}
  rebuild()
  if(listName){
   const list=lists.find(x=>x.name===listName)||{name:listName,ids:[]}
   if(!lists.includes(list))lists.push(list)
   if(!list.ids.includes(item.id))list.ids.push(item.id)
   save('lists',lists)
  }
  return true
 }
 function removeWeb(id){
  webTracks.delete(id);persistWeb();rebuild()
  cleanLists();close();render();notify('Tautan dihapus dari koleksi')
 }
 function cleanLists(){
  for(const id of fav)if(!byId.has(id))fav.delete(id)
  recent=recent.filter(id=>byId.has(id))
  for(const list of lists)list.ids=list.ids.filter(id=>byId.has(id))
  save('lists',lists);save('recent',recent);save('favorites',[...fav])
 }
 function linkEditor(item,list=null){
  modal(webTracks.has(item.id)?'Edit lagu':'Simpan tautan')
  card.append(el('small','',item.artist+' · '+item.kind))
  const field=el('input','name')
  field.type='text';field.placeholder='Judul lagu atau playlist';field.maxLength=140
  field.setAttribute('aria-label','Judul tautan')
  field.value=webTracks.get(item.id)?.title||''
  card.append(field)
  function commit(){
   const named=OnlineTracks.parse(item.url,field.value.trim()||item.title)
   if(!bookmark(named,list?.name))return notify('Koleksi penuh. Hapus satu tautan dulu.')
   if(list||item.edit){close();render();notify('Tersimpan'+(list?' di '+list.name:''));return}
   render();addList(named)
  }
  field.onkeydown=e=>{if(e.key==='Enter')commit()}
  option(list?'Simpan di '+list.name:item.edit?'Simpan judul':'Pilih playlist','check',commit,'cta')
  field.focus()
 }
 function addLink(list=null){
  modal('Tambah dari tautan')
  const field=el('input','name')
  field.type='url';field.placeholder='Tempel tautan lagu atau playlist';field.maxLength=1600
  field.setAttribute('aria-label','Tautan musik')
  card.append(field,el('small','','YouTube, YouTube Music, atau Spotify'))
  function inspect(play){
   const item=OnlineTracks.parse(field.value.trim())
   if(!item){notify('Pakai tautan lagu atau playlist resmi.');return}
   if(play){close();start(item,[item]);return}
   linkEditor(item,list)
  }
  option('Simpan ke playlist','add',()=>inspect(false),'cta')
  if(!list)option('Putar di SELA','play',()=>inspect(true))
  field.onkeydown=e=>{if(e.key==='Enter')inspect(false)}
  field.focus()
 }
 function listPicker(list){
  modal('Tambahkan lagu')
  option('Dari tautan musik','link',()=>addLink(list))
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
   if(!container.children.length)container.append(el('small','empty',items.length?'Tidak ada hasil.':'Pilih tautan di atas atau impor lagu dari HP lewat tombol +.'))
  }
  if(items.length)card.append(field)
  card.append(container);field.oninput=draw;draw()
  option('Simpan pilihan','check',()=>{list.ids=[...ids];saveLists();notify('Playlist disimpan')},'cta')
 }
 function launch(key,term,item){
  close();query.blur();auto=false;followPackage='';awaited='';demo=manual=false;importing=null
  if(!item)mix=null
  if(item&&byId.has(item.id)){
   recent=[item.id,...recent.filter(i=>i!==item.id)].slice(0,60)
   save('recent',recent)
  }
  const opts={title:item&&byId.has(item.id)?item.title:'',lists:lists.map(x=>x.name),
   previous:!!mix&&mix.pos>0,next:!!mix&&mix.pos<mix.order.length-1}
  Sela.listen(key,term,JSON.stringify(opts))
 }
 window.onlineEvent=event=>{
  if(event.kind==='save'){
   const item=OnlineTracks.parse(event.url,event.title)
   const list=String(event.list||'').trim().slice(0,60)
   let ok=false
   try{ok=!!list&&item?.provider===event.provider&&bookmark(item,list)}catch{}
   if(ok){recent=[item.id,...recent.filter(i=>i!==item.id)].slice(0,60);save('recent',recent);if(!hub.hidden)render()}
   Sela.saved(ok?list:'');return
  }
  if(event.kind==='step'){runMix(event.step);return}
  if(event.kind==='close'){mix=null;if(hub.hidden)home();else render()}
 }
 function runMix(step){
  if(!mix)return
  const queue=mix
  queue.pos+=step
  const item=queue.order[queue.pos]
  if(!item){mix=null;if(hub.hidden)home();return}
  queue.pending=true
  if(item.provider){launch(item.provider,item.url,item);return}
  playAudio(item,[item])
 }
 function start(item,tracks){
  if(!item)return
  mix=null
  if(tracks.some(i=>i.provider)){
   mix={order:tracks.slice(),pos:tracks.findIndex(i=>i.id===item.id),pending:false}
   runMix(0)
  }else playAudio(item,tracks)
 }
 function activeMix(){
  return mix&&own?.localId&&mix.order[mix.pos]?.id===own.localId
 }
 function transportStep(dir){
  if(!activeMix()){send(dir===1?'next':'prev');return}
  if(dir===-1&&own.position>3500){send('seek',0);return}
  if(mix.pos+dir<0||mix.pos+dir>=mix.order.length){notify(dir>0?'Akhir playlist':'Awal playlist');return}
  runMix(dir)
 }
 function userQueue(){
  if(!activeMix()){Sela.queue();return}
  modal('Antrean · '+mix.order.length)
  rows(card,mix.order,'mix');highlight()
 }
 rebuild()
 function playAudio(item,tracks){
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
  option('Pilih dari cloud','cloud',()=>{close();Sela.choose('cloud')})
  option('Tautan YouTube atau Spotify','link',()=>addLink())
  option('Tautan audio pribadi','link',streamDialog)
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
  if(item.provider)option('Edit judul','edit',()=>linkEditor({...item,edit:true}))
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
   option('Hapus dari koleksi','trash',()=>{close();if(item.provider)removeWeb(item.id);else Sela.removeSong(item.id)},'danger')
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
     if(queue==='mix'){close();if(mix)runMix(index-mix.pos)}
     else if(queue){close();send('select',index)}
     else start(item,items)
    },'item',true)
    open.append(cover(item),description(item.title,[item.artist,item.stream?'Stream':'',item.paired?'.lrc':''].filter(Boolean).join('  ·  ')))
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
  option('Lihat antrean','queue',userQueue)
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
 function sync(data,changed){
  own=data?.localId?data:null
  if(activeMix()){
   if(awaited===own.localId&&!own.finished)mix.pending=false
   if(own.finished&&!mix.pending&&mix.pos+1<mix.order.length){
    runMix(1);return
   }
  }
  random.hidden=loop.hidden=!!activeMix()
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
   awaited='';hideHub()
  }
  if(changed){
   busySeek=false;highlight()
   if(!hub.hidden&&page==='home'&&pop.hidden)render()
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
  const mk=[key,data?.playing,data?.hasCover,data?.generation,data?.remote?.toggle,data?.remote?.next].join('|')
  if(mk===miniKey)return
  miniKey=mk;mini.hidden=!data;mini.replaceChildren()
  if(!data)return
  const open=btn('Lihat lirik','',()=>{savedScroll=$('browse').scrollTop;hideHub()},'item',true)
  open.append(cover(own?{...own,id:own.localId}:data),description(data.title,data.artist||'SELA Lyrics'))
  mini.append(open)
  if(own)mini.append(glyph(own.playing?'Jeda':'Putar',own.playing?'pause':'play',()=>send('toggle')),glyph('Berikutnya','next',()=>transportStep(1)))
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
 const moods=[
  ['Hujan sore','Akustik Indonesia','lagu akustik Indonesia suasana hujan','rain'],
  ['Pop lokal','Pop Indonesia','pop Indonesia terbaru','sun'],
  ['Lampu kota','Indie malam','indie Indonesia malam hari','night'],
  ['Isi energi','Dance & remix','dance electronic mix','club'],
  ['Jam fokus','Lo-fi','lofi chill beats','focus']
 ]
 function rail(){
  const strip=el('div','rail');body.append(strip);return strip
 }
 function moodCards(key){
  heading('Cari sesuai suasana')
  const strip=rail()
  for(const [name,tag,term,look] of moods){
   const b=btn('Cari '+name,'',()=>launch(key,term,null),'sleeve',true)
   const artwork=el('div','sleeveArt '+look)
   artwork.append(el('i'),el('i'),el('i'),icon('search'))
   b.append(artwork,description(name,tag));strip.append(b)
  }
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
  const selected=homeSource??(songs.length?'':'ytmusic')
  const tabs=el('div','tabs sourceBar')
  for(const key of ['ytmusic','spotify','']){
   const b=btn(providers[key]||'Offline','',()=>{
    homeSource=key;save('homeSource',key);render();$('browse').scrollTop=0
   })
   press(b,selected===key);tabs.append(b)
  }
  head.append(tabs)
  hub.dataset.source=selected
  if(!selected){offlineHome();return}
  const name=providers[selected]
  const online=el('div','findRow')
  online.append(btn('Cari di '+name,'search',()=>browseService(selected),'findMusic'),glyph('Tambah dari tautan','link',()=>addLink()))
  body.append(online)
  if(!enabled[selected]){
   body.append(btn('Aktifkan '+name,'add',()=>activate(selected),'wide cta'));return
  }
  const saved=[...webTracks.values()].reverse().filter(x=>x.provider===selected)
  const latest=lookupIds(recent).filter(x=>x.provider===selected)
  if(latest.length)trackRail('Baru diputar',latest)
  if(saved.length&&!latest.length)trackRail('Disimpan di '+name,saved)
  moodCards(selected)
  browseLists()
  if(saved.length&&latest.length){
   heading('Tersimpan',btn('Lihat semua','arrow',()=>goto('library'),'subtle'))
   rows(body,saved.slice(0,6))
  }
  heading('Musik di HP')
  const actions=el('div','shortcuts')
  actions.append(btn('Tambah lagu','add',addMenu),btn('Ikuti pemutar','radio',externalPlayer));body.append(actions)
  if(songs.length)trackRail('Dari perangkat',songs)
 }
 function offlineHome(){

  const latest=lookupIds(recent).filter(x=>!x.provider)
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
 window.streamRoute=({pkg,route})=>{
  close();demo=manual=false;importing=null;awaited=''
  followPackage=pkg;auto=false
  if(route==='session')notify('Judul dikirim ke pemutar aktif. Jika lagu tidak berubah, buka pencarian layanan.')
  else if(route==='web')notify('Permintaan dibuka lewat web. Sesi media bergantung pada browser.')
  else if(route==='search')notify('Pilih lagu di aplikasi musik lalu kembali ke SELA.')
  else notify('Permintaan dikirim. Kembali ke SELA untuk melihat lirik.')
  setTimeout(()=>{if(followPackage===pkg)followPackage=''},90000)
 }
 function browseService(key){
  provider=key;query.value='';goto('search')
 }
 function platformAction(mode){
  const term=query.value.trim()
  if(!term){query.focus();return}
  if(!enabled[provider]||!providers[provider])return
  if(mode!=='link'&&term.length>180){notify('Gunakan judul hingga 180 karakter.');return}
  query.blur()
  Sela.streaming(provider,mode,term)
 }
 function sourceTabs(){
  const row=el('div','tabs sources')
  for(const key of ['',...Object.keys(providers)]){
   const b=btn(providers[key]||'Koleksi','',()=>{
    provider=key
    if(!key&&query.value.trim().startsWith('https://'))query.value=''
    render();query.focus()
   })
   press(b,key===provider);row.append(b)
  }
  head.append(row)
  query.placeholder=provider?'Judul, artis, atau tautan '+providers[provider]:'Judul, artis, atau album'
  query.maxLength=1600
 }
 function onlineSearch(){
  const name=providers[provider],term=query.value.trim(),link=/^https?:/i.test(term)
  const item=link?OnlineTracks.parse(term):null
  const saved=[...webTracks.values()].reverse().filter(x=>x.provider===provider)
  if(!enabled[provider]){
   body.append(btn('Aktifkan '+name,'add',()=>activate(provider),'wide cta'))
   return
  }
  if(term){
   if(link&&!item){empty('Pakai tautan lagu atau playlist dari YouTube atau Spotify.');return}
   const play=btn(item?'Putar di SELA':'Cari di SELA',item?'play':'search',()=>inside(),'wide cta')
   body.append(play)
   if(item){
    const found=webTracks.get(item.id)
    body.append(btn('Simpan ke playlist','add',()=>linkEditor(item),'wide'))
    empty(found?.title||item.artist+' · '+item.kind)
   }else{
    const matches=saved.filter(x=>x.title.toLowerCase().includes(term.toLowerCase()))
    if(matches.length){heading('Di koleksi');rows(body,matches)}
   }
  }else{
   trackRail('Tersimpan',saved)
   moodCards(provider)
  }
  const note=el('small','streamInfo',provider==='spotify'
    ?'Spotify bisa memutar cuplikan. Tempel tautan lagu atau pilih hasil pencarian di dalam SELA.'
    :'Pilih lagu di YouTube atau tempel tautan YouTube Music. Gunakan ＋ Playlist saat lagu terbuka.')
  body.append(note)
  if(term&&(!item||item.provider===provider)){
   body.append(btn('Buka aplikasi '+name,'arrow',()=>platformAction(item?'link':'play'),'subtle'))
  }
 }
 function inside(){
  const term=query.value.trim()
  if(!term){query.focus();return}
  const item=OnlineTracks.parse(term)
  if(item){start(webTracks.get(item.id)||item,[webTracks.get(item.id)||item]);return}
  if(term.length>180||term.includes('://'))return notify('Periksa judul atau tautan musik.')
  launch(provider,term,null)
 }
 query.onkeydown=e=>{
  if(e.key==='Enter'&&provider&&enabled[provider]){
   e.preventDefault();inside()
  }
 }
 function search(){
  body.replaceChildren()
  if(provider)return onlineSearch()
  if(OnlineTracks.parse(query.value.trim())){
   const item=OnlineTracks.parse(query.value.trim())
   body.append(btn('Putar di SELA','play',inside,'wide cta'),btn('Simpan ke playlist','add',()=>linkEditor(item),'wide'))
   return
  }
  const q=query.value.toLocaleLowerCase().trim()
  const match=allItems().filter(item=>[item.title,item.artist,item.album].join(' ').toLocaleLowerCase().includes(q))
  heading(q?match.length+' hasil':'Semua lagu')
  rows(body,match);highlight()
  if(!match.length)empty(allItems().length?'Tidak ada lagu yang cocok.':'Tambahkan musik dari perangkat lewat tombol +.')
 }
 function setOnline(value){
  $('online').checked=value;$('online').onchange();render()
 }
 function activate(key,detail){
  if(!providers[key])return
  enabled[key]=detail?{version:detail.version||'Aktif',hash:detail.hash}:true
  save('providers',enabled);close();render()
  notify(providers[key]+' aktif')
 }
 function manage(key){
  const name=providers[key]
  modal(name)
  card.append(el('small','','Cari dan putar melalui pemutar resmi di dalam SELA. Perisai bisa diatur saat pemutar terbuka.'))
  option('Cari lagu','search',()=>browseService(key),'cta')
  option('Nonaktifkan','close',()=>{
   delete enabled[key];save('providers',enabled)
   if(provider===key)provider=''
   if(followPackage)followPackage=''
   close();render();notify(name+' dinonaktifkan')
  })
 }
 function plugin(){
  const sources=el('div','streamShelf')
  for(const key of Object.keys(providers)){
   const active=enabled[key],name=providers[key]
   const box=el('div','service '+key)
   const entry=btn(active?'Cari di '+name:'Aktifkan '+name,key==='spotify'?'radio':'play',()=>active?browseService(key):activate(key),'item',true)
   entry.append(description(name,active?(active.version?'Impor · '+active.version:'Aktif · Cari lagu'):'Aplikasi resmi'))
   box.append(entry,active?glyph('Kelola '+name,'more',()=>manage(key)):btn('Aktifkan','',()=>activate(key),'enableService'))
   sources.append(box)
  }
  body.append(sources,el('small','streamInfo','Cari, putar, dan simpan tautan ke playlist di SELA. Perisai aktif secara bawaan. Ketersediaan lagu mengikuti layanan.'))
  heading('Audio pribadi')
  const direct=el('div','streamShortcuts')
  direct.append(btn('Tautan audio','link',streamDialog),btn('Cloud','cloud',()=>Sela.choose('cloud')))
  body.append(direct,el('small','streamInfo','Putar berkas milikmu langsung di SELA. Ketersediaan cloud mengikuti aplikasi di HP.'))
  heading('Lirik')
  const e=el('div','pluginCard')
  e.append(el('b','eyebrow',ext?'EKSTENSI DIKENALI':'INTEGRASI BAWAAN'),
   el('h2','','LRCLIB'),el('small','',ext?'Lirik sinkron · '+ext.version+' · '+ext.author:'Lirik sinkron untuk lagu yang memiliki judul dan artis.'),
   el('p','','Saat diaktifkan, SELA Lyrics mengirim judul dan artis ke LRCLIB untuk mencari lirik. File audio tetap di perangkat.'),
   btn(network()?'Aktif · Nonaktifkan':'Aktifkan LRCLIB',network()?'check':'add',()=>setOnline(!network()),network()?'wide':'wide cta'))
  if(ext)e.append(btn('Lepas ekstensi','trash',()=>{ext=null;save('extension',null);setOnline(false)},'subtle'))
  body.append(e)
  heading('Berkas ekstensi')
  body.append(btn('Impor .eapk','plugin',()=>Sela.choose('extension'),'wide'),
   el('small','empty','Versi yang dikenali · Spotify ce35dbf, YouTube Music ba0fa73, dan LRCLIB b4a08d5. SELA hanya membaca info berkas dan menggunakan integrasi bawaan.'))
 }
 window.musicEvent=({message,detail})=>{
  if(message)notify(message)
  if(!detail)return
  modal(detail.name||'Ekstensi')
  if(detail.supported&&Object.hasOwn(providers,detail.adapter)){
   const name=providers[detail.adapter]
   card.append(el('small','',[detail.author,detail.version,detail.kind].filter(Boolean).join(' · ')),
    el('p','','Versi dikenali. SELA akan mengaktifkan pencarian '+name+' bawaan. Gunakan pemutar resmi di dalam SELA. Kode ekstensi tidak dijalankan.'))
   option('Impor dan aktifkan '+name,'check',()=>activate(detail.adapter,detail),'cta')
   return
  }
  card.append(el('small','',[detail.author,detail.version,detail.kind].filter(Boolean).join(' · ')),
   el('p','',detail.supported?'Versi dikenali. Gunakan LRCLIB bawaan untuk mencari lirik dengan mengirim judul lagu dan artis.':'Versi atau jenis ekstensi ini belum didukung. Tidak ada kode yang dijalankan.'))
  if(detail.supported)option('Impor dan aktifkan LRCLIB','check',()=>{
   ext=detail;save('extension',detail);close();setOnline(true);notify('LRCLIB aktif')
  },'cta')
  else option('Tutup','close',close)
 }
 window.collection=({songs:items,message})=>{
  songs=items.slice().reverse()
  rebuild();cleanLists()
  if(message){notify(message);if(!hub.hidden&&page!=='library')goto('library')}
  if(!hub.hidden)render()
 }
 function render(){
  hub.dataset.source=page==='search'?provider:''
  head.replaceChildren();body.replaceChildren();hide('searchBox',page!=='search')
  for(const b of $('destinations').children){
   press(b,b.dataset.page===page)
   if(b.dataset.page===page&&page!=='home')head.append(el('h1','',b.getAttribute('aria-label')))
  }
  if(page==='home')renderHome()
  if(page==='library')library()
  if(page==='search'){sourceTabs();search()}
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
 hub.addEventListener('pointerdown',()=>{auto=false;followPackage=''})
 hub.hidden=false;$('screen').inert=true;$('screen').setAttribute('aria-hidden','true');render()
 return {sync,leave:hideHub,back,browsing:()=>!hub.hidden,
  afterSettings:()=>{if(returnToHub){returnToHub=false;home()}},
  seeking:()=>busySeek,progress:pos=>{if(!busySeek)scrub.value=pos}
 }
})()
document.body.classList.remove('boot')
