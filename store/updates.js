// Only copied into the Microsoft Store package. Keep About links working.
window.SelaUpdates=(()=>{
 const t=(en,id)=>Experience.t(en,id)
 const rail=$('buildVersion')
 let installed=rail.dataset.fallback
 $('options').addEventListener('click',async event=>{
  const link=event.target.closest('a')
  if(!invoke||!link)return
  event.preventDefault()
  try{await invoke('open_link',{url:link.href})}
  catch{alert(t('Could not open this link.','Tautan gagal dibuka.')+'\n'+link.href)}
 })
 function labels(){
  rail.textContent='Lyrics · '+installed
  for(const el of document.querySelectorAll('.installedVersion'))
   el.textContent=t('Version ','Versi ')+installed+' · Windows x64 · Microsoft Store'
 }
 function about(parent,item){
  item(parent,'small','','installedVersion')
  labels()
 }
 function panel(parent,field,item){
  item(parent,'p','','installedVersion')
  item(parent,'p',t('Microsoft Store manages updates for this installation. Open the Store to check for updates.',
   'Microsoft Store mengelola pembaruan aplikasi ini. Buka Microsoft Store untuk memeriksa versi terbaru.'),'updateNotice')
  labels()
 }
 if(!Experience.out)(async()=>{
  try{
   const v=await window.__TAURI__?.app?.getVersion()
   if(typeof v==='string'&&/^\d+\.\d+\.\d+$/.test(v))installed=v
  }catch{}
  labels()
 })()
 return {labels,about,panel}
})()
