// Only the dedicated recording webview paints these overlays. The controller
// owns the preferences, media session and cover, including local artwork.
const CaptureView=(()=>{
 const body=document.body,view=$('captureView'),mark=$('captureMark'),corner=$('captureCorner')
 const storage='sela.capture.style.v1'
 let previous='',album=null,version=-1
 function options(){
  const fixed=view.value==='full',upper=view.value==='mini'
  const position=upper?corner.value.replace(/^b/,'t'):corner.value
  return {view:view.value,mark:mark.value,corner:fixed?'tl':position}
 }
 function bind(update){
  try{
   const prefs=JSON.parse(localStorage.getItem(storage))
   for(const el of [view,mark,corner]){
    if([...el.options].some(o=>o.value===prefs?.[el.id]))el.value=prefs[el.id]
   }
  }catch{}
  function sync(){
   $('captureCornerRow').hidden=mark.value==='off'||view.value==='full'
   for(const o of corner.options)o.hidden=o.value.startsWith('b')&&view.value==='mini'
   corner.value=options().corner
  }
  sync()
  for(const el of [view,mark,corner])el.onchange=()=>{
   sync()
   try{localStorage.setItem(storage,JSON.stringify({captureView:view.value,captureMark:mark.value,captureCorner:corner.value}))}catch{}
   update()
  }
 }
 function reset(){previous='';album=null;version=-1}
 function thumbnail(){
  const thumb=document.createElement('canvas')
  thumb.width=thumb.height=160
  const pen=thumb.getContext('2d')
  pen.drawImage(cover,0,0,160,160)
  return pen.getImageData(0,0,160,160)
 }
 function send(channel){
  const style=options()
  const hasTrack=style.view!=='clean'&&!window.selaAd&&!(mode==='win'&&key==='idle')
  const artist=hasTrack?$('artist').textContent:''
  const calm=Studio.config.safe||Studio.config.reduce||FocusView.settings.reduce||reduced.matches
  const signature=JSON.stringify([style,artist,hasTrack,calm])
  // No image work while recording lyrics alone. Never copy the full cover
  // into the periodic time or scene messages, or transmit the source path.
  const changed=hasTrack&&(version!==generation||album!==acceptedCover)
  if(previous===signature&&!changed)return
  const data={type:'capture',style,artist,hasTrack,calm}
  if(changed){
   try{data.picture=thumbnail()}catch{data.picture=null}
   version=generation;album=acceptedCover
  }
  previous=signature
  channel.postMessage(data)
 }
 function init(){
  // Reuse SELA's actual header, playback clock, transport and Living Logo.
  // Inert chrome keeps popovers, tab focus and commands out of the recording.
  for(const el of document.querySelectorAll('header,footer'))el.inert=true
  const byline=document.createElement('span')
  byline.className='captureByline'
  byline.textContent='by Rafli Studio'
  document.querySelector('header b').append(byline)
  $('spectrum').setAttribute('pathLength','100')
  const pulse=$('spectrum').cloneNode()
  pulse.removeAttribute('id')
  pulse.setAttribute('class','captureTrace')
  $('spectrum').after(pulse)
  $('previous').hidden=$('next').hidden=false
  cover.width=cover.height=160
  ctx.clearRect(0,0,160,160)
  $('artist').textContent=''
 }
 function receive({style,artist,picture,hasTrack,calm}){
  const refit=body.dataset.captureView!==style.view
  body.dataset.captureView=style.view
  body.dataset.watermark=style.mark
  body.dataset.corner=style.corner
  body.classList.toggle('captureStill',calm)
  body.classList.toggle('captureTrack',hasTrack)
  $('artist').textContent=artist
  if(picture)ctx.putImageData(picture,0,0)
  else if(picture===null)ctx.clearRect(0,0,160,160)
  if(refit)FocusView.resizeLyrics()
 }
 function room(w,h){
  // Leave room for the transport, even for a long lyric at 200% size.
  if(body.dataset.captureView==='full')return h>w?.57:.47
  if(body.dataset.captureView==='mini')return h>w?.61:.52
  return .72
 }
 return {bind,send,reset,init,receive,room}
})()
