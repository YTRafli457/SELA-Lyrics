'use strict'
const Poster=(()=>{
 function start(get,visual){
  const prefs=localStorage
  let mode=['mini','large','off'].includes(prefs.artMode)?prefs.artMode:'large'
  let current=null,token=0,kind='',pending=false,mean=null,cache=''
  const size=get('artSize'),online=get('autoArt'),tint=get('tint')
  size.value=Number(prefs.artSize)||100
  online.checked=prefs.autoArt==='yes'
  tint.checked=prefs.tint==='yes'
  function clear(){
   ++token;mean=null;kind='';pending=false
   for(const p of [get('poster'),get('thumb')]){
    p.querySelector('.photo').hidden=true
    p.querySelector('.photo').removeAttribute('src')
    p.querySelector('.fallback').hidden=false
   }
   visual.tint(null)
  }
  function hint(message){
   get('artHint').textContent=message
  }
  function status(){
   if(mode==='off')return hint('Poster dimatikan.')
   if(kind==='photo')return hint('Gambar lokal dipakai sampai berganti lagu. Gambar tidak diunggah.')
   if(kind==='auto')return hint('Sampul lagu aktif.')
   if(!current||current.app==='demo'||current.app==='timer')return hint('Poster contoh SELA. Pilih gambar sendiri untuk pratinjau atau timer.')
   if(pending)return hint('Memuat sampul…')
   if(!current.trackId&&!current.hasCover)return hint('Pemutar belum mengirim ID atau gambar. Kamu bisa memilih gambar sendiri.')
   if(!online.checked&&!current.hasCover)return hint('Aktifkan pencarian sampul atau pilih gambar sendiri.')
   hint('Sampul belum tersedia. Coba lagi atau pilih gambar sendiri.')
  }
  function request(){
   if(mode!=='off'&&current&&(current.hasCover||current.trackId&&online.checked)){
    pending=true
    if(current.localId)window.artwork({token:++token,kind:'auto',local:current.localId})
    else Sela.cover(++token,online.checked,current.trackId||'')
   }
   status()
  }
  function sync(data,changed){
   const fresh=data?.hasCover!==current?.hasCover
   const localPreview=!current&&kind==='photo'&&data&&['demo','timer'].includes(data.app)
   current=data
   if(!localPreview&&(changed||fresh&&kind!=='photo')){
    clear();request()
   }
  }
  function show(present,editing,pure){
   const isTimer=current?.app==='timer'
   const state=[present,editing,pure,isTimer,mode].join()
   if(state===cache)return
   cache=state
   get('poster').hidden=!present||mode!=='large'&&!(editing&&mode==='mini')
   get('poster').classList.toggle('miniPreview',editing&&mode==='mini')
   get('thumb').hidden=!present||mode!=='mini'
   get('pulse').hidden=isTimer||mode==='mini'
   get('screen').classList.toggle('withPoster',present&&mode==='large')
   status()
  }
  function update(){
   prefs.artMode=mode
   prefs.artSize=size.value
   prefs.autoArt=online.checked?'yes':'no'
   prefs.tint=tint.checked?'yes':'no'
   size.hidden=get('artRow').hidden=mode!=='large'
   get('artValue').textContent=size.value+'%'
   get('screen').style.setProperty('--poster-scale',String(Number(size.value)/100))
   for(const b of get('artModes').children)b.setAttribute('aria-pressed',String(b.dataset.art===mode))
   tint.disabled=mode==='off'
   visual.tint(mode!=='off'&&tint.checked?mean:null)
   status()
   cache=''
   if(typeof paint==='function')paint()
  }
  for(const b of get('artModes').children)b.onclick=()=>{
   mode=b.dataset.art
   if(mode==='off'&&kind!=='photo')clear()
   else if(!kind&&!pending)request()
   update()
  }
  size.oninput=tint.onchange=update
  online.onchange=()=>{
   if(kind!=='photo'){clear();request()}
   update()
  }
  get('photo').onclick=()=>{pending=false;Sela.photo(++token)}
  get('restoreArt').onclick=()=>{clear();request()}
  window.artwork=({token:id,kind:source,jpeg,local})=>{
   if(id!==token)return
   pending=false
   if(source==='cancel')return status()
   if(source==='bad')return hint('Gambar gagal dibuka. Gunakan JPG, PNG atau WebP di bawah 12 MB dan 50 MP.')
   if(!jpeg&&!local)return status()
   const src=local?'covers/'+local+'.jpg':'data:image/jpeg;base64,'+jpeg
   const image=new Image()
   image.onload=()=>{
    if(id!==token)return
    kind=source
    if(mode==='off'&&kind==='photo')mode='large'
    for(const p of [get('poster'),get('thumb')]){
     p.querySelector('.photo').src=src
     p.querySelector('.photo').hidden=false
     p.querySelector('.fallback').hidden=true
    }
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=16
    const ctx=canvas.getContext('2d')
    ctx.drawImage(image,0,0,16,16)
    mean=FocusPalette.average(ctx.getImageData(0,0,16,16).data)
    update()
   }
   image.onerror=()=>{if(id===token)hint('Sampul tidak dapat dibuka.')}
   image.src=src
  }
  return {sync,show,init:update}
 }
 return {start}
})()
