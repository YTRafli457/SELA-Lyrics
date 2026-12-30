// A release listing alone never enables installation. The native build must carry a public key.
window.SelaUpdates=(()=>{
 const t=(a,b)=>Experience.t(a,b)
 let busy=false
 const dialog=$('options')
 dialog.addEventListener('click',async e=>{
  const link=e.target.closest('a')
  if(!invoke||!link)return
  e.preventDefault()
  try{await invoke('open_link',{url:link.href})}
  catch{alert(t('Could not open this link.','Tautan gagal dibuka.')+'\n'+link.href)}
 })
 const fmt=n=>(n/1048576).toFixed(1)+' MiB'
 function active(){return running||document.body.matches('.zen,.inShow')||window.Displays?.projecting}
 async function offer(parent,latest,item){
  const tag=latest.tag_name
  if(!invoke||!latest.assets.some(f=>f.name==='sela-lyrics.json'&&f.state==='uploaded'))return
  try{if(await invoke('signed_updates')!==true||!parent.isConnected)return}catch{return}
  const action=item(parent,'button',t('Download signed update','Unduh pembaruan bertanda tangan'))
  const info=item(parent,'span','')
  let ready=false
  const drop=()=>{
   if(ready)invoke('finish_update',{tag,install:false}).catch(()=>{})
   ready=false
  }
  dialog.addEventListener('close',drop,{once:true})
  action.onclick=async()=>{
   if(busy)return
   if(ready&&active()){
    info.textContent=t('Pause music and close fullscreen and extra displays first.','Jeda musik, keluar dari layar penuh dan tutup layar tambahan dahulu.');return
   }
   if(ready&&!confirm(t('Install the verified update and restart SELA?','Pasang pembaruan terverifikasi dan mulai ulang SELA?')))return
   busy=true;action.disabled=true
   let off
   try{
    if(ready){
     ready=false
     await invoke('finish_update',{tag,install:true})
     info.textContent=t('Installer launched.','Installer dibuka.');return
    }
    info.textContent=t('Checking package…','Memeriksa paket…')
    off=await window.__TAURI__.event.listen('update-progress',({payload:[done,total]})=>{
     info.textContent=fmt(done)+(total?' / '+fmt(total):'')
    })
    const n=await invoke('prepare_update',{tag})
    ready=true
    if(!parent.isConnected||!dialog.open){drop();return}
    info.textContent=t('Signature verified','Tanda tangan terverifikasi')+' · '+fmt(n)
    action.textContent=t('Install & restart','Pasang dan mulai ulang')
   }catch{
    info.textContent=t('Update failed. No changes were applied.','Pembaruan gagal. Tidak ada perubahan.')
    action.textContent=t('Retry','Coba lagi')
   }finally{off?.();busy=false;action.disabled=false}
  }
 }
 // The web preview has no Tauri bridge. In Windows the installed package
 // determines both the visible version and the update comparison.
 const p=Experience.prefs,rail=$('buildVersion'),banner=$('releaseAlert')
 const valid=/^v?\d+\.\d+\.\d+(?:-[\w.-]+)?$/
 let installed=rail.dataset.fallback,latest=null,pending=null,lastCheck=0,announced='',hideTimer
 const ready=(async()=>{
  if(Experience.out)return
  try{
   const v=await window.__TAURI__?.app?.getVersion()
   if(typeof v==='string'&&valid.test(v))installed=v.replace(/^v/,'')
  }catch{}
  labels()
 })()
 function compare(a,b){
  const parts=x=>x.replace(/^v/,'').split(/\.|-/)
  const x=parts(a),y=parts(b)
  for(let i=0;i<3;i++)if(+x[i]!==+y[i])return +x[i]-y[i]
  if(x.length===3||y.length===3)return y.length-x.length
  for(let i=3;i<Math.min(x.length,y.length);i++){
   if(x[i]===y[i])continue
   const nx=/^\d+$/.test(x[i]),ny=/^\d+$/.test(y[i])
   if(nx&&ny)return +x[i]-y[i]
   if(nx!==ny)return nx?-1:1
   return x[i]<y[i]?-1:1
  }
  return x.length-y.length
 }
 const newer=()=>latest&&compare(latest.tag_name,installed)>0
 const notify=()=>p.releaseAlerts&&newer()&&p.skip!==latest.tag_name&&Date.now()>=p.remind
 function labels(){
  rail.textContent='Lyrics · '+installed
  const version=t('Version ','Versi ')+installed+'  ·  Windows x64'
  for(const el of document.querySelectorAll('.installedVersion'))el.textContent=version
  const tag=latest?.tag_name
  const available=t('Update available','Pembaruan tersedia')
  $('moreMenu').classList.toggle('available',!!notify())
  $('releaseEntry').hidden=!notify()
  if(!notify())banner.hidden=true
  else{
   $('releaseEntry').textContent=available+' · '+tag
   $('releaseTitle').textContent=available
   $('releaseTag').textContent='SELA Lyrics · '+tag
   $('releaseShow').textContent=t('View','Lihat')
   $('releaseHide').setAttribute('aria-label',t('Dismiss','Tutup'))
  }
  if($('aboutUpdates'))$('aboutUpdates').textContent=(newer()?available+' · '+tag:t('Check for updates','Periksa pembaruan'))+'  →'
 }
 function hide(){clearTimeout(hideTimer);banner.hidden=true}
 function open(){
  hide()
  if($('moreBox').matches(':popover-open'))$('moreBox').hidePopover()
  Experience.show('updates')
  if(!dialog.open)dialog.showModal()
  if(!newer())$('checkRelease').click()
 }
 $('releaseHide').onclick=hide
 $('releaseShow').onclick=$('releaseEntry').onclick=open
 function about(hero,item){
  item(hero,'small','','installedVersion')
  const link=item(hero,'button','')
  link.id='aboutUpdates';link.onclick=open
  labels()
 }
 function describe(status,item){
  status.replaceChildren()
  if(!latest){
   status.textContent=t('No published installer on this channel.','Belum ada installer di kanal ini.')
   return
  }
  const tag=latest.tag_name
  item(status,'span',(newer()?t('Update available','Pembaruan tersedia'):t('You’re up to date','Versi sudah terkini'))+' · '+(newer()?tag:'v'+installed))
  if(!newer())return
  if(latest.body)item(status,'p',latest.body.slice(0,400))
  const a=item(status,'a',t('View release on GitHub ↗','Lihat rilis di GitHub ↗'))
  a.href='https://github.com/YTRafli457/SELA-Lyrics/releases/tag/'+tag;a.target='_blank';a.rel='noreferrer'
  offer(status,latest,item)
  item(status,'button',t('Remind tomorrow','Ingatkan besok')).onclick=()=>{
   p.remind=Date.now()+864e5;p.skip='';announced=''
   Experience.save();labels();status.textContent=t('Reminder set.','Pengingat tersimpan.')
  }
  item(status,'button',t('Skip this release','Lewati versi ini')).onclick=()=>{
   p.skip=tag;p.remind=0
   Experience.save();labels();status.textContent=t('Skipped','Dilewati')+' · '+tag
  }
 }
 async function releases(){
  const response=await fetch('https://api.github.com/repos/YTRafli457/SELA-Lyrics/releases?per_page=25',
   {signal:AbortSignal.timeout(9000),cache:'no-cache',credentials:'omit'})
  if(!response.ok)throw Error('GitHub unavailable')
  // The original 1.1.0 installer was misnumbered. Ignore that asset even
  // when a cached feed still presents it as stable, including on the beta channel.
  return (await response.json()).filter(x=>!x.draft&&valid.test(x.tag_name)&&
   !(x.tag_name==='v1.1.0'&&x.assets?.some(a=>a.name==='SELA-Lyrics-1.1.0-x64-Setup.exe'))&&
   x.assets?.some(a=>a.state==='uploaded'&&/\.exe$/i.test(a.name)))
 }
 async function check(status,item){
  if(Experience.out)return
  await ready
  const channel=p.channel
  lastCheck=Date.now()
  try{
   pending??=releases().finally(()=>{pending=null})
   const rows=await pending
   if(channel!==p.channel||(!status&&!p.releaseAlerts))return
   latest=rows.filter(x=>channel==='beta'||!x.prerelease&&!x.tag_name.includes('-'))
    .sort((a,b)=>compare(b.tag_name,a.tag_name))[0]||null
   labels()
   if(status?.isConnected)describe(status,item)
   if(notify()&&!document.hidden&&announced!==latest.tag_name){
    announced=latest.tag_name
    if(!status){
     hide();banner.hidden=false
     hideTimer=setTimeout(hide,12000)
    }
   }
  }catch{
   if(status?.isConnected)status.textContent=t('GitHub could not be reached. Try again later.','GitHub tidak dapat dijangkau. Coba lagi nanti.')
  }
 }
 function panel(root,field,item){
  hide()
  item(root,'p','','installedVersion')
  field(t('Release channel','Kanal rilis'),'select',p.channel,value=>{
   p.channel=value;latest=null;announced=''
   Experience.save();labels();run()
  },{beta:'Beta',stable:'Stable'})
  field(t('Automatic update alerts','Notifikasi pembaruan otomatis'),'checkbox',p.releaseAlerts,value=>{
   p.releaseAlerts=value;Experience.save();labels()
   if(value)run()
  }).id='releaseAlerts'
  item(root,'p',t('Checks GitHub at startup and every 30 minutes. You choose when to install.',
   'SELA memeriksa GitHub saat dibuka dan setiap 30 menit. Kamu yang menentukan kapan memasang pembaruan.'))
  const button=item(root,'button',t('Check for updates','Periksa pembaruan'))
  button.id='checkRelease'
  const status=item(root,'div','','updateNotice')
  status.setAttribute('aria-live','polite')
  async function run(){
   button.disabled=true
   status.textContent=t('Checking GitHub…','Memeriksa GitHub…')
   try{await check(status,item)}finally{button.disabled=false}
  }
  button.onclick=run
  labels()
  if(latest)describe(status,item)
 }
 if(!Experience.out&&invoke){
  const automatic=()=>{if(p.releaseAlerts&&!document.hidden)check()}
  const resume=()=>{if(Date.now()-lastCheck>=300000)automatic()}
  automatic()
  setInterval(automatic,1800000)
  window.addEventListener('online',automatic)
  window.addEventListener('focus',resume)
  document.addEventListener('visibilitychange',resume)
 }
 return {about,panel,labels}
})()
