// A user opens the old origin in a first-party window. No server receives the list.
;(()=>{
 const previous='https://sela-lyrics-rafli.vercel.app'
 const current='https://play.rafli.studio'
 const kind='sela-favorites-v1'
 if(location.origin===previous&&location.hash==='#salin-favorit'&&window.opener){
  try{
   const saved=JSON.parse(localStorage.getItem('sela.favs')||'[]')
   window.opener.postMessage({kind,saved},current)
  }catch{window.opener.postMessage({kind,error:true},current)}
  return
 }
 if(location.origin!==current)return
 const button=$('copyFavorites'),status=$('copyStatus')
 $('moveFavorites').hidden=false
 let source,timer
 function finish(message){
  clearTimeout(timer)
  status.textContent=message
  button.disabled=false
  source=null
 }
 button.onclick=()=>{
  if(source)return
  source=window.open(previous+'/#salin-favorit','_blank')
  if(!source)return finish('Izinkan jendela pop-up untuk menyalin favorit.')
  button.disabled=true
  status.textContent='Membaca daftar favorit dari player lama…'
  timer=setTimeout(()=>finish('Belum tersambung. Coba lagi di browser yang menyimpan favorit.'),20000)
 }
 window.addEventListener('message',event=>{
  if(!source||event.origin!==previous||event.source!==source||event.data?.kind!==kind)return
  source.close()
  const rows=event.data.saved
  if(!Array.isArray(rows))return finish('Favorit lama tidak bisa dibaca. Izinkan penyimpanan situs lalu coba lagi.')
  if(!rows.length)return finish('Tidak ada favorit lama di browser ini.')
  try{
   const merged=new Map(JSON.parse(localStorage.getItem('sela.favs')||'[]'))
   for(const [key,song] of favorites)if(!merged.has(key))merged.set(key,song)
   const before=merged.size
   for(const row of rows){
    if(!Array.isArray(row))continue
    const [key,song]=row
    if(!song||!key||key!==song.file||merged.has(key))continue
    const {file,title,artist,url}=song
    if(![file,title,artist,url].every(s=>typeof s==='string')||!url.startsWith('https://upload.wikimedia.org/wikipedia/commons/'))continue
    merged.set(file,{file,title,artist,url})
   }
   const count=merged.size-before
   if(count)localStorage.setItem('sela.favs',JSON.stringify([...merged]))
   favorites=merged
   onlyFav=true
   $('favorites').setAttribute('aria-pressed','true')
   $('query').value=''
   filterList()
   finish(count?count+' favorit berhasil disalin.':'Tidak ada favorit baru yang bisa disalin.')
  }catch{finish('Tidak bisa menyimpan di browser ini. Daftar lama tetap tersedia.')}
 })
})()
