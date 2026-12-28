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
 const enabled=read('providers',{})
 let provider='',followPackage='',remoteState='',seekGeneration=null
 const remote=(cmd,n=0,generation=track?.generation)=>{
  if(own||!track?.remote||generation!==track.generation)return
  Sela.remote(generation,cmd,n)
  if(cmd==='play'){
   setTimeout(()=>{
    if(track?.generation===generation&&!track.playing)
     notify('Pemutar belum mulai. Buka Cari dan pilih aplikasinya untuk memeriksa sesi.')
   },8000)
  }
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
  if(next!=='search')clearRoute()
  auto=false;close();notify('');group=list;page=next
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
  clearRoute()
  savedScroll=$('browse').scrollTop;close();auto=false
  demo=false;manual=false;importing=null
  awaited=item.id
  Sela.begin(item.id,JSON.stringify(tracks.map(x=>x.id)))
  setTimeout(()=>{if(awaited===item.id)awaited=''},6000)
 }
 function externalPlayer(){
  clearRoute();hideHub();demo=manual=false;awaited=''
  if(own){pendingFollow=true;send('stop');apply(null);return}
  apply(last)
  if(!stageBuild&&!hasAccess())openSheet('permission')
 }
 function addMenu(){
  modal('Tambahkan musik')
  option('Pilih satu atau beberapa lagu','music',()=>{close();Sela.choose('songs')})
  option('Pilih folder musik','folder',()=>{close();Sela.choose('folder')})
  option('Pilih dari cloud','cloud',()=>{close();Sela.choose('cloud')})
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
  if(pendingFollow&&last&&!last.localId){
   pendingFollow=false
   if(!stageBuild&&!hasAccess())openSheet('permission')
  }
  if(own?.stream&&own.duration>0&&byId.has(own.localId))byId.get(own.localId).duration=own.duration
  refreshConnection(data,true)
  const stalledService=Object.keys(providers).find(k=>Handoff.services[k]===data?.app)
  const check=$('checkPlayback')
  check.hidden=!(stalledService&&data.buffering)
  if(!check.hidden){
   const caption='Cek '+providers[stalledService]
   if(check.textContent!==caption)check.textContent=caption
   check.onclick=()=>{
    if(provider!==stalledService){clearRoute();query.value=''}
    provider=stalledService
    if(request?.provider!==provider)request=Handoff.begin(provider,'app',null,'',Date.now())
    checkedAt=0;home();goto('search');query.blur()
   }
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
  open.append(cover(own?{...own,id:own.localId}:data),description(data.title,data.artist||names[data.app]||'SELA Lyrics'))
  mini.append(open)
  if(own)mini.append(glyph(own.playing?'Jeda':'Putar',own.playing?'pause':'play',()=>send('toggle')),glyph('Berikutnya','next',()=>send('next')))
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
  const items=group==='fav'?lookupIds([...fav].reverse()):group==='recent'?lookupIds(recent):group?.ids?lookupIds(group.ids):songs
  const caption=group?.name||items.length+' lagu'
  heading(caption,items.length?btn('Putar','play',()=>start(items[0],items),'subtle'):null)
  if(group?.ids)body.append(btn('Semua playlist','back',()=>goto('library','lists'),'subtle'))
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
 let request=null,routeProblem='',checkedAt=0,env={},panelKey='',sent=null
 const hints={
  waiting:'Permintaan terkirim. Menunggu sesi pemutar…',
  choose:'Pilih lagu di aplikasi musik, lalu kembali ke SELA.',
  checking:'Pemutar aktif. Memeriksa posisi lagu…',
  progress:'Posisi lagu bergerak.',
  absent:'Belum ada sesi. Pilih lagu langsung di aplikasi musik, lalu kembali.',
  offline:'Android belum mendeteksi koneksi. Periksa Wi-Fi atau data seluler.',
  missing:'Aplikasi tidak terdeteksi. Kamu bisa membuka hasil pencarian di web.',
  access:'Untuk memantau dan mengontrol lagu, tinjau akses pemutar di SELA.',
  limited:'Edisi Player membuka layanan. Gunakan edisi lengkap untuk kontrol sesi.',
  web:'Halaman web dibuka. Tekan putar di sana. Kontrol browser bisa berbeda.',
  paused:'Lagu dijeda. Periksa judul sebelum melanjutkan.',
  buffering:'Pemutar sedang memuat audio…',
  stalled:'Pemutar masih memuat setelah 8 detik. Cek apakah lagu berjalan di aplikasi asal.',
  stationary:'Pemutar melaporkan sedang memutar, tetapi posisi yang dibagikan tidak maju.',
  unavailable:'Sesi terdeteksi. Judul atau posisi belum tersedia di SELA.',
  unknown:'Pemutar tidak membagikan posisi lagu.',
  unchanged:'Lagu sebelumnya masih aktif. Pilih lagu yang kamu cari di hasil pencarian.',
  different:'Trek yang diputar berbeda dari tautan. Buka lagu di aplikasi asal.',
  error:'Pemutar melaporkan kesalahan. Buka aplikasinya untuk melihat penyebabnya.'
 }
 function inspect(force=false){
  const now=Date.now()
  if(!provider||!enabled[provider])return
  if(force||env.provider!==provider||now-checkedAt>3500){
   checkedAt=now
   try{env=JSON.parse(Sela.inspectPlayer(provider))}catch{env={}}
   env.provider=provider
  }
 }
 function refreshConnection(data,received=false){
  if(page!=='search'||hub.hidden||!provider||!enabled[provider])return
  const box=$('connection')
  if(!box)return
  const now=Date.now()
  inspect()
  const current=data?.app===Handoff.services[provider]?data:null
  const task=request?.provider===provider?request:null
  if(task&&(received||current?.buffering||!current?.playing))task.status=Handoff.observe(task,data,env,now)
  const state=task?.status||(current?.buffering?'buffering':current?.playing?'active':current?'paused':
   env.installed===false?'missing':env.access===false?'access':env.state==='error'?'error':'')
  const silent=env.muted||env.volume===0
  if(task&&state==='progress'&&!opened&&pop.hidden&&followPackage===task.pkg&&now-task.start<90000){
   followPackage=''
   if(!silent&&!env.external){hideHub();return}
  }
  const retry=task?.route==='session'&&task.term&&['absent','paused','stalled','unchanged','different','stationary','error','unknown'].includes(state)
  const marker=JSON.stringify([state,env,current?.title,current?.generation,current?.remote?.toggle,routeProblem,retry,!!task])
  if(panelKey===marker)return
  panelKey=marker
  const caption=routeProblem||hints[state]||(current?'Sesi aktif':'')
  const attempt=$('serviceAttempt')
  if(attempt)attempt.hidden=!!retry
  box.replaceChildren()
  if(caption)box.append(el('div','reply',caption))
  if(current){
   const open=btn('Lihat lirik','',hideHub,'item',true)
   open.append(description(current.title,current.artist||providers[provider]),icon('arrow'))
   box.append(open)
   if(!current.playing&&!current.buffering&&current.remote?.toggle){
    box.append(btn('Lanjutkan lagu ini','play',()=>remote('play',0,current.generation),'wide'))
   }
  }
  if(retry){
   const link=/^https:\/\//i.test(task.term)
   box.append(btn(link?'Buka langsung di aplikasi':'Coba lewat Android','arrow',
    ()=>platformAction(link?'openLink':'intent'),'wide cta'))
  }
  const networkLabel={offline:'Tanpa jaringan',wifi:'Wi-Fi',cellular:'Data seluler',other:'Jaringan'}[env.network]
  const net=networkLabel&&networkLabel+(env.network==='offline'?'':env.validated?' terhubung':' belum terverifikasi')
  if(silent||env.external)box.append(el('small','warning',env.external?'Audio diarahkan ke perangkat lain. Periksa perangkat di aplikasi musik.':'Volume media sedang mati. Periksa tombol volume dan keluaran audio HP.'))
  if(net||env.maxVolume){
   box.append(el('small','readout',[net,env.maxVolume?'Volume '+env.volume+'/'+env.maxVolume:''].filter(Boolean).join('  ·  ')))
  }
 }
 function clearRoute(){
  request=null;sent=null;followPackage='';routeProblem='';panelKey=''
 }
 window.routeError=({message})=>{
  clearRoute();routeProblem=message;refreshConnection(track);notify(message)
 }
 window.streamRoute=({pkg,route,previous,provider:key})=>{
  if(!provider||key&&provider!==key||pkg!==Handoff.services[provider])return
  close();demo=manual=false;importing=null;awaited=''
  followPackage=pkg;auto=false;routeProblem='';checkedAt=0
  request=Handoff.begin(provider,route,previous||sent?.before||track,sent?.term||query.value.trim(),Date.now())
  sent=null
  refreshConnection(track,true)
 }
 function browseService(key){
  clearRoute();provider=key;query.value='';goto('search')
 }
 function platformAction(mode){
  const term=query.value.trim()
  if(!term&&mode!=='app'){query.focus();return}
  if(!enabled[provider]||!providers[provider])return
  if(!['link','openLink','app'].includes(mode)&&term.length>180){notify('Gunakan judul hingga 180 karakter.');return}
  query.blur();clearRoute();notify('')
  const attempt=sent={term,before:track}
  Sela.streaming(provider,mode,term)
  setTimeout(()=>{
   if(sent===attempt)window.routeError({message:'Android belum merespons. Coba buka aplikasi musik langsung.'})
  },8000)
 }
 window.toneStatus=({message})=>{
  const status=$('toneResult')
  const copy={started:'Nada uji diputar selama 2 detik…',
   advanced:'Waktu audio maju. Kalau nadanya tidak terdengar, periksa volume media dan Bluetooth.',
   stopped:'Nada uji belum berjalan. Periksa keluaran media perangkat.'}[message]
  if(status)status.textContent=copy
  else if(copy)notify(copy)
 }
 function testOutput(){
  modal('Tes suara')
  card.append(el('small','','Atur volume rendah dulu. SELA akan memutar nada lembut selama 2 detik tanpa internet.'))
  const result=el('p');result.id='toneResult';result.setAttribute('role','status')
  option('Putar nada uji','play',()=>Sela.testTone(),'cta')
  card.append(result)
 }
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden){checkedAt=0;refreshConnection(track)}
 })
 function sourceTabs(){
  const row=el('div','tabs sources')
  for(const key of ['',...Object.keys(providers)]){
   const b=btn(providers[key]||'Koleksi','',()=>{
    clearRoute();provider=key
    if(!key&&query.value.trim().startsWith('https://'))query.value=''
    render();query.focus()
   })
   press(b,key===provider);row.append(b)
  }
  head.append(row)
  query.placeholder=provider?'Judul, artis, atau tautan '+providers[provider]:'Judul, artis, atau album'
  query.maxLength=provider?1600:180
 }
 function onlineSearch(){
  const name=providers[provider],term=query.value.trim(),link=/^https:\/\//i.test(term)
  const content=el('div','streamPanel '+provider)
  const row=el('div','serviceHead')
  row.append(icon(provider==='spotify'?'radio':'play'),el('h2','',name));content.append(row)
  if(!enabled[provider]){
   content.append(el('p','','Aktifkan untuk mencari atau membuka tautan lewat '+name+'. Pemutaran tetap di aplikasi asal.'),
    btn('Aktifkan '+name,'add',()=>activate(provider),'wide cta'))
  }else{
   const connection=el('div');connection.id='connection';connection.setAttribute('aria-live','polite')
   content.append(connection,el('p','',link?'Buka tautan dengan aplikasi resmi.':'Musik diputar di '+name+'. Kembali ke SELA untuk lirik.'))
   const main=link?btn('Buka tautan','link',()=>platformAction('link'),'wide cta'):btn('Coba putar','play',()=>platformAction('play'),'wide cta')
   main.id='serviceAttempt';main.disabled=!term;content.append(main)
   if(!link){
    const find=btn('Cari di '+name,'search',()=>platformAction('search'),'wide')
    find.disabled=!term;content.append(find)
   }
  }
  body.append(content)
  if(enabled[provider]){
   panelKey='';refreshConnection(track)
   const tools=el('div','quickCheck')
   if(env.installed!==false)tools.append(btn('Buka '+name,'arrow',()=>platformAction('app'),'subtle'))
   tools.append(btn('Tes suara','music',testOutput,'subtle'))
   if(!stageBuild)tools.append(btn('Akses pemutar','sliders',()=>settings('permission'),'subtle'))
   body.append(tools)
   if(stageBuild)empty('Edisi Player membuka layanan. Untuk kontrol sesi Android gunakan edisi lengkap.')
   else if(env.access!==false)empty('Jika lagu belum mulai, pilih hasil pencarian di aplikasi musik. Kontrol mengikuti izin pemutar.')
  }
 }
 query.onkeydown=e=>{
  if(e.key==='Enter'&&provider&&enabled[provider]){
   e.preventDefault();platformAction(/^https:\/\//i.test(query.value.trim())?'link':'search')
  }
 }
 function search(){
  body.replaceChildren()
  if(provider)return onlineSearch()
  const q=query.value.toLocaleLowerCase().trim()
  const match=songs.filter(item=>[item.title,item.artist,item.album].join(' ').toLocaleLowerCase().includes(q))
  heading(q?match.length+' hasil':'Semua lagu')
  rows(body,match);highlight()
  if(!match.length)empty(songs.length?'Tidak ada lagu yang cocok.':'Tambahkan musik dari perangkat lewat tombol +.')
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
  card.append(el('small','','Permintaan dikirim ke aplikasi resmi. Pencarian dapat dibuka lewat web jika aplikasi tidak tersedia.'))
  option('Cari lagu','search',()=>browseService(key),'cta')
  option('Nonaktifkan','close',()=>{
   delete enabled[key];save('providers',enabled)
   if(provider===key)provider=''
   clearRoute()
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
  body.append(sources,el('small','streamInfo',stageBuild?'Buka pencarian di layanan resmi. Edisi lengkap juga dapat mengontrol sesi Android.':'Cari dari SELA, putar di aplikasi resmi. Kembali ke SELA untuk lirik dan kontrol yang tersedia.'))
  body.append(btn('Tes suara','music',testOutput,'subtle'))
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
    el('p','','Versi dikenali. SELA akan mengaktifkan pencarian '+name+' bawaan. Musik diputar oleh aplikasi resmi. Kode ekstensi tidak dijalankan.'))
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
 $('lens').append(icon('search'));query.oninput=()=>{clearRoute();search()}
 hub.addEventListener('pointerdown',()=>{auto=false;followPackage=''})
 hub.hidden=false;$('screen').inert=true;$('screen').setAttribute('aria-hidden','true');render()
 return {sync,leave:hideHub,back,browsing:()=>!hub.hidden,
  afterSettings:()=>{if(returnToHub){returnToHub=false;home()}},
  seeking:()=>busySeek,progress:pos=>{if(!busySeek)scrub.value=pos}
 }
})()
document.body.classList.remove('boot')
