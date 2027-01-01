// SELA Player runs in the primary window. Display and OBS windows remain receivers.
if (!Number.isInteger(window.__SELA_OUTPUT)) window.SelaPlayer=(()=>{
 const t=Experience.t, panel=$('selaPlayer'), queue=new SelaQueue.Queue()
 const library=new Map(), remembered=new Set(), stars=new Set(), lists=new Map()
 const storeKey='sela.player.library.v1'
 let view='songs', playlist='', recent=[], attached=false, dbReady, timer, message='', gains=[0,0,0]
 let cacheError=false, saveError=false
 const by=id=>library.get(id), active=()=>attached&&mode==='local'
 const usable=item=>!!(item?.file||item?.song)
 const E=(tag,cls,text)=>{
  const el=document.createElement(tag)
  if(cls)el.className=cls
  if(text!==undefined)el.textContent=text
  return el
 }
 const icons={
  song:'M8 17V6l12-3v12M8 10l12-3M8 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0M20 15a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  queue:'M3 5h18M3 11h12M3 17h8M16 14l5 3-5 3z',
  heart:'M12 21 3 12a5.7 5.7 0 0 1 8-8l1 1 1-1a5.7 5.7 0 0 1 8 8Z',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  add:'M12 5v14M5 12h14', close:'M6 6l12 12M6 18 18 6',
  folder:'M3 6q0-2 2-2h5l3 3h6q2 0 2 2v9q0 2-2 2H5q-2 0-2-2z M3 10h18',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  play:'M7 4v16l13-8z',pause:'M7 5h3v14H7zM15 5h3v14h-3z',
  prev:'M5 5v14M18 5v14L8 12Z',next:'M19 5v14M6 5v14l10-7Z',
  shuffle:'M3 6h3q2 0 4 3l4 6q2 3 4 3h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
  repeat:'M3 11V9a4 4 0 0 1 4-4h13m-3-3 3 3-3 3M21 13v2a4 4 0 0 1-4 4H4m3-3-3 3 3 3',
  eq:'M4 4v6m0 4v6M12 4v12m0 4v0M20 4v2m0 4v10M2 12h4M10 18h4M18 8h4',
  up:'M12 20V4M5 11l7-7 7 7',down:'M12 4v16M5 13l7 7 7-7',
  more:'M5 12h.5m6.5 0h.5m6.5 0h.5',
  list:'M4 5h16M4 11h10M4 17h6m7-3v7m-3.5-3.5h7',
  bin:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7'
 }
 function icon(k){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path')
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true')
  p.setAttribute('d',icons[k]);if(['prev','next','pause','play'].includes(k))p.setAttribute('fill','currentColor')
  if(k==='more')p.setAttribute('stroke-width',3.5)
  svg.append(p);return svg
 }
 function button(k,label,fn,cls=''){
  const b=E('button',cls)
  b.type='button';b.title=label;b.setAttribute('aria-label',label);b.onclick=fn
  if(k)b.append(icon(k))
  if(!k||cls.includes('plText'))b.append(E('span','',label))
  return b
 }
 function say(msg){
  message=msg
  if(panel.open)$('plInfo').textContent=msg
  else Experience.notice(msg)
 }
 function rememberSong(song){
  const item=SelaQueue.fromCommons(song)
  if(item)library.set(item.id,item)
  return item
 }
 function syncCommons(){
  for(const song of favorites.values())rememberSong(song)
  for(const song of tracks)rememberSong(song)
 }
 const isStar=item=>item.song?favorites.has(item.song.file):stars.has(item.id)
 function save(){
  const keep=new Set([...remembered,...stars,...[...lists.values()].flat()])
  const meta=[]
  for(const id of keep){
   const item=by(id)
   if(item)meta.push({id,title:item.title,artist:item.artist,song:item.song})
  }
  try{
   localStorage.setItem(storeKey,JSON.stringify({meta,stars:[...stars],lists:[...lists],gains,shuffle:queue.shuffle,repeat:queue.repeat}))
   saveError=false
  }catch{saveError=true;say(t('Storage unavailable. Changes last for this session.','Penyimpanan tidak tersedia. Perubahan hanya untuk sesi ini.'))}
 }
 try{
  const data=JSON.parse(localStorage.getItem(storeKey)||'{}')
  for(const item of data.meta||[]){
   if(item.song)rememberSong(item.song)
   else if(typeof item.id==='string'&&typeof item.artist==='string'&&typeof item.title==='string')
    library.set(item.id,{id:item.id,artist:item.artist,title:item.title})
  }
  for(const id of data.stars||[])if(by(id))stars.add(id)
  for(const [name,ids] of data.lists||[])if(typeof name==='string'&&Array.isArray(ids))lists.set(name,ids.filter(id=>by(id)))
  if(data.gains?.length===3&&data.gains.every(Number.isFinite))gains=data.gains.map(n=>Math.max(-9,Math.min(9,n)))
  queue.shuffle=data.shuffle===true
  if([0,1,2].includes(data.repeat))queue.repeat=data.repeat
 }catch{}
 syncCommons()
 SelaAudio.equalize(gains)
 // Only explicit requests copy selected files. File references are never sent to the catalog.
 const db=()=>dbReady||(dbReady=new Promise((resolve,reject)=>{
  const req=indexedDB.open('sela-player-v1',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('files',{keyPath:'id'})
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
  req.onblocked=()=>reject(new Error('blocked'))
 }))
 async function writeRecord(item,remove=false){
  const database=await db()
  return new Promise((resolve,reject)=>{
   const tx=database.transaction('files','readwrite'),table=tx.objectStore('files')
   tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)
   if(remove)table.delete(item.id)
   else table.put(item)
  })
 }
 const restored=(async()=>{
  try{
   const database=await db()
   await new Promise((resolve,reject)=>{
    const req=database.transaction('files').objectStore('files').openCursor()
    req.onsuccess=()=>{
     const cursor=req.result
     if(!cursor)return resolve()
     const item=cursor.value
     if(item.file instanceof File&&!item.song){
      if(!by(item.id)?.file)library.set(item.id,item)
      remembered.add(item.id)
     }
     cursor.continue()
    }
    req.onerror=()=>reject(req.error)
   })
  }catch{cacheError=true}
  if(panel.open)refresh()
 })()
 async function keepFiles(items){
  await restored
  let failed=0
  for(const item of items){
   try{await writeRecord(item);remembered.add(item.id)}catch{failed++}
  }
  save()
  say(failed?t('Some files could not be stored. Reopen them next session.','Sebagian file gagal disimpan. Pilih ulang pada sesi berikutnya.'):t('Saved on this device.','Disimpan di perangkat ini.'))
  if(panel.open)refresh()
 }
 async function forget(item){
  if(active()&&queue.current===item.id)return say(t('Switch tracks before removing this song.','Ganti lagu dulu sebelum menghapus lagu ini.'))
  if(!confirm(t('Remove from this library and its playlists? Original files are untouched.','Hapus dari pustaka dan playlist SELA? File asli tetap ada.')))return
  await restored
  if(remembered.has(item.id)){
   try{await writeRecord(item,true)}catch{return say(t('Unable to delete the saved copy.','Gagal menghapus salinan.'))}
  }
  if(!active()&&queue.current===item.id)queue.current=null
  remembered.delete(item.id);library.delete(item.id);stars.delete(item.id);queue.remove(item.id)
  recent=recent.filter(id=>id!==item.id)
  for(const [k,ids] of lists)lists.set(k,ids.filter(id=>id!==item.id))
  save();refresh();transport()
 }
 function detach(){
  attached=false
  if(panel.open)drawNow()
 }
 function transport(){
  if(!active())return
  for(const name of ['previous','next','shuffle','repeat'])$(name).hidden=false
  $('previous').disabled=$('next').disabled=queue.ids.length<2
  $('shuffle').setAttribute('aria-pressed',String(queue.shuffle))
  $('repeat').setAttribute('aria-pressed',String(queue.repeat!==0))
  $('repeat').textContent=['Repeat','Repeat · All','Repeat · 1'][queue.repeat]
 }
 function start(id){
  const item=by(id)
  if(!usable(item))return say(t('Select this file again to reconnect it.','Pilih ulang file ini untuk menyambungkannya.'))
  if(item.song)listen(item.song)
  else playLocal(item.file,item.lrc)
  attached=true
  const el=audioEl,ticket=epoch
  el.onended=()=>{
   if(!active()||epoch!==ticket||audioEl!==el||!el.ended)return
   const next=queue.step(1,true)
   if(next===queue.current&&next===id){
    el.currentTime=0;el.play().catch(()=>say(t('Press play.','Tekan putar.')))
   }else if(next)start(next)
   else if(panel.open)drawNow()
  }
  recent=[id,...recent.filter(k=>k!==id)].slice(0,50)
  transport()
  if(panel.open)refresh()
 }
 function meta(file){
  const item=by(queue.current)
  if(item?.file!==file)return
  item.title=$('song').textContent;item.artist=$('artist').textContent
  if(panel.open)refresh()
 }
 function openFiles(files,append=false,keep=false){
  const {entries,ignored}=SelaQueue.pair(files)
  if(!entries.length){say(t('Select a supported audio file.','Pilih file audio yang didukung.'));return}
  for(const item of entries){
   if(!item.lrc)item.lrc=by(item.id)?.lrc
   library.set(item.id,item)
  }
  const ids=entries.map(item=>item.id)
  if(append){
   for(const id of ids)queue.add(id)
   transport()
   if(panel.open){view='songs';$('plSearch').value='';refresh()}
  }else{
   queue.replace(ids,ids[0]);start(ids[0])
  }
  if(keep)keepFiles(entries)
  say(ignored?t('Skipped unsupported or unmatched files: ','File tidak cocok atau tidak didukung: ')+ignored:
   entries.length+t(' tracks added',' lagu ditambahkan'))
 }
 function openSong(song){
  const item=rememberSong(song)
  if(!item)return
  queue.add(item.id);queue.choose(item.id);start(item.id)
 }
 function enqueueSong(song){
  const item=rememberSong(song)
  if(!item)return ''
  const ok=queue.add(item.id);transport()
  if(panel.open)refresh()
  return ok?t('Added to queue','Ditambahkan ke antrean'):t('Already queued','Sudah ada di antrean')
 }
 function control(action){
  if(action==='shuffle'){queue.toggle();save()}
  if(action==='repeat'){queue.repeat=(queue.repeat+1)%3;save()}
  if(action==='next'||action==='previous'){
   const id=queue.step(action==='next'?1:-1)
   if(id)start(id)
  }
  transport();if(panel.open)drawNow()
 }
 function toggleStar(item){
  if(item.song){
   if(isStar(item))favorites.delete(item.song.file);else favorites.set(item.song.file,item.song)
   try{localStorage.setItem('sela.favs',JSON.stringify([...favorites]))}catch{say(t('Only saved for this session.','Hanya tersimpan untuk sesi ini.'))}
  }else{
   if(stars.has(item.id))stars.delete(item.id);else stars.add(item.id)
   save()
  }
  refresh()
 }
 function idsInView(){
  if(view==='queue')return queue.ids
  if(view==='recent')return recent
  if(view==='list')return lists.get(playlist)||[]
  const all=[...library.values()]
  if(view==='stars')return all.filter(isStar).map(a=>a.id)
  if(view==='commons')return all.filter(a=>a.song).map(a=>a.id)
  return all.filter(a=>!a.song).map(a=>a.id)
 }
 function visible(){
  const q=clean($('plSearch').value)
  return idsInView().map(by).filter(item=>item&&clean(item.title+' '+item.artist).includes(q))
 }
 function playFrom(item){
  if(!usable(item)){pick(false);return}
  const ids=visible().filter(usable).map(a=>a.id)
  if(view==='queue')queue.choose(item.id)
  else queue.replace(ids,item.id)
  start(item.id)
 }
 function showView(next,name=''){
  view=next;playlist=name;message='';$('plSearch').value='';$('plRows').scrollTop=0;refresh()
 }
 function row(item,n){
  const line=E('div','plRow'),id=item.id,isCurrent=active()&&id===queue.current
  line.classList.toggle('plCurrent',isCurrent)
  const choose=button(null,item.title,()=>playFrom(item),'plSong')
  choose.replaceChildren(E('span','plNumber',String(n+1).padStart(2,'0')))
  if(isCurrent)choose.firstChild.replaceChildren(icon('song'))
  const title=E('div','plCaption')
  const detail=!usable(item)?t('Reselect file','Pilih ulang file'):item.artist||t('On device','Di perangkat')
  title.append(E('strong','',item.title),E('small','',detail+(item.lrc?' · LRC':'')+(remembered.has(id)?t(' · Saved',' · Tersimpan'):'')))
  choose.append(title);line.append(choose)
  const heart=button('heart',isStar(item)?t('Unfavorite','Hapus favorit'):t('Favorite','Favorit'),()=>toggleStar(item),'plHeart')
  heart.setAttribute('aria-pressed',String(isStar(item)))
  line.append(heart)
  if(view==='queue'){
   for(const dir of [-1,1]){
    const b=button(dir===-1?'up':'down',dir===-1?t('Move up','Naik'):t('Move down','Turun'),()=>{queue.move(id,dir);refresh()})
    b.disabled=!!$('plSearch').value||(dir===-1?n===0:n===queue.ids.length-1);line.append(b)
   }
   const remove=button('close',t('Remove from queue','Keluarkan dari antrean'),()=>{queue.remove(id);transport();refresh()})
   remove.disabled=id===queue.current;line.append(remove)
  }else{
   const add=button('add',t('Add to queue','Tambah ke antrean'),()=>{
    const ok=queue.add(id);transport()
    say(ok?t('Added to queue','Ditambahkan ke antrean'):t('Already queued','Sudah ada di antrean'));refresh()
   })
   add.disabled=!usable(item);line.append(add)
  }
  line.append(button('more',t('Song options','Pilihan lagu'),()=>options(item)))
  return line
 }
 function edit(title){
  const pop=$('plEdit')
  pop.replaceChildren()
  const top=E('div','plFlex')
  top.append(E('strong','plFill',title),button('close',t('Close','Tutup'),()=>pop.close()))
  pop.append(top);pop.showModal();return pop
 }
 function newList(id){
  const pop=edit(t('New playlist','Playlist baru'))
  const form=E('form','plFlex'),input=E('input','plFill'),submit=button(null,t('Save','Simpan'),null,'plPrimary')
  input.required=true;input.maxLength=60;input.placeholder=t('Playlist name','Nama playlist')
  input.setAttribute('aria-label',input.placeholder);submit.type='submit'
  input.oninput=()=>input.setCustomValidity('')
  form.onsubmit=e=>{
   e.preventDefault()
   const name=input.value.trim()
   if(!name||lists.has(name)){input.setCustomValidity(t('Enter a unique name.','Pilih nama yang belum digunakan.'));input.reportValidity();return}
   lists.set(name,id?[id]:[]);save();pop.close();showView('list',name)
  }
  form.append(input,submit);pop.append(form);input.focus()
 }
 function options(item){
  const pop=edit(item.title)
  pop.append(button('list',t('Add to a new playlist','Tambah ke playlist baru'),()=>{pop.close();newList(item.id)},'plText'))
  for(const [name,arr] of lists){
   const has=arr.includes(item.id)
   pop.append(button(has?'close':'add',(has?t('Remove from ','Hapus dari '):t('Add to ','Tambahkan ke '))+name,()=>{
    lists.set(name,has?arr.filter(k=>k!==item.id):[...arr,item.id]);save();pop.close();refresh()
   },'plText'))
  }
  if(item.file&&!remembered.has(item.id))pop.append(button('folder',t('Keep a local copy','Simpan salinan di perangkat'),()=>{pop.close();keepFiles([item])},'plText'))
  if(!item.song)pop.append(button('bin',t('Remove from library','Hapus dari pustaka'),()=>{pop.close();forget(item)},'plText'))
  else{
   const link=E('a','plText',t('Source and license','Sumber dan lisensi'))
   link.href=sourceURL(item.song);link.rel='noopener noreferrer';link.target='_blank';pop.append(link)
  }
 }
 function eq(){
  const pop=edit(t('Equalizer','Ekualiser'))
  pop.append(E('small','',t('For local audio only. Other players keep their own settings.','Khusus audio lokal. Pemutar lain tetap memakai pengaturannya sendiri.')))
  function update(){
   SelaAudio.equalize(gains);save()
   for(const [i,el] of [...pop.querySelectorAll('input')].entries()){
    el.value=gains[i];el.nextSibling.textContent=gains[i]+' dB'
   }
  }
  for(const [i,name] of ['Bass',t('Mid','Tengah'),'Treble'].entries()){
   const label=E('label','plFlex'),level=E('input','plFill')
   level.type='range';level.min=-9;level.max=9
   level.oninput=()=>{gains[i]=+level.value;update()}
   label.append(E('span','',name),level,E('output'));pop.append(label)
  }
  pop.append(button(null,t('Reset','Atur ulang'),()=>{gains=[0,0,0];update()},'plPrimary'))
  update()
 }
 function drawNow(){
  if(!panel.open)return
  const song=active()?by(queue.current):null
  $('plName').textContent=song?.title||t('Ready to play','Siap diputar')
  $('plBy').textContent=song?.artist||(song?t('Local audio','Audio lokal'):t('Pick from your library','Pilih lagu dari pustaka'))
  const link=$('plProgress')
  link.disabled=!song||!Number.isFinite(duration)||!duration
  const pos=song&&Number.isFinite(audioEl.currentTime)?audioEl.currentTime:0
  const total=song&&Number.isFinite(duration)?duration:0
  if(!link.matches(':active')){link.max=total||1;link.value=pos}
  $('plClock').textContent=clock(pos)+' / '+clock(total)
  const paused=!song||audioEl.paused
  if($('plPlay').dataset.paused!==String(paused)){
   $('plPlay').dataset.paused=String(paused)
   $('plPlay').replaceChildren(icon(paused?'play':'pause'))
   const title=paused?t('Play','Putar'):t('Pause','Jeda')
   $('plPlay').title=title;$('plPlay').setAttribute('aria-label',title)
  }
  $('plPlay').disabled=!song&&!queue.ids.length&&!visible().some(usable)
  $('plPrev').disabled=$('plNext').disabled=queue.ids.length<2
  $('plShuffle').setAttribute('aria-pressed',queue.shuffle)
  $('plRepeat').setAttribute('aria-pressed',queue.repeat!==0)
  $('plRepeat').dataset.one=queue.repeat===2?'1':''
  $('plRepeat').title=[t('Repeat off','Tanpa pengulangan'),t('Repeat queue','Ulangi antrean'),t('Repeat song','Ulangi satu lagu')][queue.repeat]
  $('plRepeat').setAttribute('aria-label',$('plRepeat').title)
  if(song){
   $('plCover').hidden=false;$('plMark').hidden=true
   $('plCover').getContext('2d').drawImage(cover,0,0,90,90)
  }else{$('plCover').hidden=true;$('plMark').hidden=false}
 }
 function refresh(){
  if(!panel.open)return
  const tabs=$('plTabs');tabs.replaceChildren()
  for(const [name,label,sym] of [['songs',t('Library','Pustaka'),'song'],['queue',t('Queue','Antrean'),'queue'],['stars',t('Favorites','Favorit'),'heart'],['recent',t('Recent','Riwayat'),'clock'],['commons','Commons','search']]){
   const buttonEl=button(sym,label,()=>showView(name),'plText')
   buttonEl.dataset.tab=name;buttonEl.setAttribute('aria-pressed',view===name);tabs.append(buttonEl)
  }
  const names=$('plNames')
  names.replaceChildren(new Option(t('Playlists','Playlist'),''))
  for(const name of lists.keys())names.add(new Option(name,name))
  names.value=view==='list'?playlist:''
  $('plDropList').hidden=view!=='list'
  const items=visible(),rows=$('plRows')
  const pos=rows.scrollTop
  rows.replaceChildren()
  let shown=0
  function more(){
   const limit=Math.min(items.length,shown+80)
   while(shown<limit){rows.append(row(items[shown],shown));shown++}
   if(items.length>shown){
    const next=button(null,t('More songs','Lagu lainnya'),()=>{next.remove();more()})
    rows.append(next)
   }
  }
  more()
  if(!items.length){
   const box=E('div','plBlank')
   const empty=view==='songs'&&!$('plSearch').value
   box.append(icon(empty?'song':'queue'),E('strong','',empty?t('Your music, your lyrics.','Musikmu, lirikmu.'):t('No tracks here yet','Belum ada lagu di sini')))
   box.append(E('small','',empty?t('Select audio files and matching .lrc files together.','Pilih beberapa file audio beserta .lrc dengan nama yang sama.'):t('Choose a song in Library or Commons.','Pilih lagu dari Pustaka atau Commons.')))
   if(empty)box.append(button('add',t('Choose music','Pilih musik'),()=>pick(false),'plText plPrimary'))
   rows.append(box)
  }
  rows.scrollTop=pos
  $('plCount').textContent=items.length+t(' tracks',' lagu')
  $('plAll').disabled=!items.some(usable)
  $('plInfo').textContent=message||(cacheError||saveError?t('Storage unavailable.','Penyimpanan tidak tersedia.'):
   view==='commons'?t('Public domain and CC0 · Wikimedia Commons','Domain publik dan CC0 · Wikimedia Commons'):
   t('Without a saved copy, reselect local files on restart. Lyrics lookup uses LRCLIB.','Tanpa salinan, pilih ulang file saat membuka SELA lagi. Pencarian lirik memakai LRCLIB.'))
  drawNow()
 }
 function pick(folder){
  const input=$(folder?'plFolder':'plFiles');input.value='';input.click()
 }
 function open(){
  if(panel.open){panel.close();return}
  syncCommons();message=''
  panel.innerHTML='<div class="plFlex plTitle"><img alt="" src="mark.svg" width="36" height="36"><strong id="plHeading" class="plFill">SELA Player</strong></div>'+
   '<div class="plFlex plSwitch"><div id="plTabs"></div><div class="plFlex" id="plLists"><select id="plNames"></select></div></div>'+
   '<div class="plFlex" id="plActions"><input type="search" id="plSearch" class="plFill"></div>'+
   '<div class="plFlex plOptions"><label class="plFlex plFill"><input type="checkbox" id="plKeep"><span></span></label><span id="plCount"></span></div>'+
   '<input hidden multiple id="plFiles" type="file" accept="audio/*,.lrc,.flac,.opus,.m4a"><input hidden multiple id="plFolder" type="file" webkitdirectory>'+
   '<div id="plRows"></div><div id="plInfo" role="status"></div>'+
   '<div id="plDock"><div class="plFlex"><img id="plMark" alt="" src="mark.svg" width="45" height="45"><canvas id="plCover" width="90" height="90" hidden></canvas><div class="plFill plCaption"><strong id="plName"></strong><small id="plBy"></small></div></div><div id="plButtons" class="plFlex"></div><div class="plFlex plSeek"><input id="plProgress" class="plFill" type="range" min="0" step=".1"><span id="plClock"></span></div></div>'
  const head=panel.querySelector('.plTitle')
  const close=button('close',t('Close','Tutup'),()=>panel.close())
  head.append(button('eq',t('Equalizer','Ekualiser'),eq,'plText'),button('search',t('Browse online','Cari online'),()=>$('browse').click(),'plText'),close)
  $('plSearch').placeholder=t('Search song or artist','Cari lagu atau artis')
  $('plSearch').setAttribute('aria-label',$('plSearch').placeholder)
  $('plSearch').oninput=()=>{message='';$('plRows').scrollTop=0;refresh()}
  $('plNames').setAttribute('aria-label',t('Select a playlist','Pilih playlist'))
  $('plNames').onchange=e=>showView(e.target.value?'list':'songs',e.target.value)
  const drop=button('bin',t('Delete playlist','Hapus playlist'),()=>{
   if(confirm(t('Delete this playlist?','Hapus playlist ini?'))){lists.delete(playlist);save();showView('songs')}
  })
  drop.id='plDropList'
  $('plLists').append(button('add',t('New playlist','Playlist baru'),()=>newList()),drop)
  const all=button('play',t('Play all','Putar semua'),()=>{
   const ids=visible().filter(usable).map(a=>a.id)
   if(!ids.length)return
   queue.replace(ids,null)
   start(queue.step(1))
  },'plText plPrimary')
  all.id='plAll'
  const choose=button('add',t('Add music','Tambah lagu'),()=>pick(false),'plText plAdd')
  $('plActions').append(choose,button('folder',t('Open folder','Buka folder'),()=>pick(true)),all)
  $('plKeep').nextSibling.textContent=t('Keep a copy of new files on this device','Simpan salinan file baru di perangkat ini')
  $('plKeep').disabled=cacheError
  for(const name of ['plFiles','plFolder'])$(name).onchange=e=>{
   const files=[...e.target.files];e.target.value=''
   if(files.length)openFiles(files,true,$('plKeep').checked)
  }
  const fire=()=>{
   if(active())$('play').click()
   else if(queue.ids.length)start(queue.current||queue.step(1))
   else $('plAll').click()
  }
  for(const [id,k,label,fn] of [
   ['plShuffle','shuffle',t('Shuffle','Acak'),()=>control('shuffle')],
   ['plPrev','prev',t('Previous','Sebelumnya'),()=>control('previous')],
   ['plPlay','play',t('Play','Putar'),fire],
   ['plNext','next',t('Next','Berikutnya'),()=>control('next')],
   ['plRepeat','repeat',t('Repeat','Ulangi'),()=>control('repeat')]
  ]){
   const b=button(k,label,fn);b.id=id;$('plButtons').append(b)
  }
  $('plProgress').setAttribute('aria-label',t('Seek','Posisi lagu'))
  $('plProgress').oninput=e=>{if(active())jump(+e.target.value)}
  panel.showModal();refresh();clearInterval(timer);timer=setInterval(drawNow,350)
 }
 const editBox=E('dialog');editBox.id='plEdit';document.body.append(editBox)
 panel.onclose=()=>{clearInterval(timer);timer=null}
 $('openPlayer').onclick=open
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.repeat&&e.key.toLowerCase()==='j'&&!document.querySelector('dialog[open]:not(#selaPlayer)')){
   e.preventDefault();open()
  }
 })
 return {openFiles,openSong,enqueueSong,detach,active,control,meta,open}
})()
