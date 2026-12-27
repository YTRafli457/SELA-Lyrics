// Local files and streams share one preference. Windows stays read-only until
// the user moves its own slider, even after switching sources or devices.
const VolumeControl=(()=>{
 const box=$('volumeControl'),slider=$('volume'),value=$('volumeValue'),scope=$('volumeScope')
 let source='',language='',busy=false,pending=null,revision=0,nextRead=0,muted=false
 try{
  const saved=localStorage.getItem('sela.localVolume.1')
  if(saved!==null&&Number(saved)>=0&&Number(saved)<=1)fileAudio.volume=netAudio.volume=Number(saved)
 }catch{}
 function paint(n){
  const pct=Math.round(n*100)+'%',silent=+slider.value===0||muted
  box.classList.toggle('silent',silent)
  slider.style.setProperty('--level',pct)
  value.textContent=pct
  slider.setAttribute('aria-valuetext',pct+(muted?(language==='id'?' · Windows dibisukan':' · Windows muted'):''))
 }
 async function endpoint(){
  if(busy||source!=='win'||!invoke)return
  const id=revision,level=pending
  pending=null;busy=true
  try{
   const state=await invoke('windows_volume',{level})
   if(id!==revision||pending!==null)return
   if(!Array.isArray(state)||!Number.isFinite(state[0])||state[0]<0||state[0]>1)throw Error()
   muted=state[1]
   slider.value=Math.round(state[0]*100)
   paint(state[0]);box.hidden=false
  }catch{
   if(id===revision){
    box.hidden=true
    if(level!==null)Experience.notice(Experience.t('Windows volume unavailable.','Volume Windows tidak tersedia.'))
   }
  }finally{
   busy=false
   nextRead=performance.now()+(box.hidden?7000:1800)
   if(pending!==null)endpoint()
  }
 }
 function sync(mode,lang){
  if(source!==mode||language!==lang){
   source=mode;language=lang;revision++;pending=null;muted=false;nextRead=0
   const local=mode==='local'
   box.hidden=!local
   scope.textContent=local?'SELA':'Windows'
   box.title=local?'Volume SELA':lang==='id'?'Volume Windows (semua aplikasi)':'Windows volume (all apps)'
   slider.setAttribute('aria-label',box.title)
   if(local){slider.value=Math.round(audioEl.volume*100);paint(audioEl.volume)}
  }
  if(mode==='win'&&!document.hidden&&performance.now()>=nextRead&&!slider.matches(':active')&&
   !document.body.matches('.greeting,.onBreak,.zen:not(.peek)'))endpoint()
 }
 slider.oninput=()=>{
  const n=Number(slider.value)/100
  if(mode!==source)return
  paint(n)
  if(source==='local'){
   fileAudio.volume=netAudio.volume=n
   try{localStorage.setItem('sela.localVolume.1',String(n))}catch{}
  }else if(source==='win'){
   pending=n;endpoint()
  }
 }
 window.addEventListener('focus',()=>{nextRead=0})
 return {sync}
})()
