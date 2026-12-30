// Feed the same timed-word renderer as the Windows app from the web player's clock.
const Studio={config:{noFlash:true,noCamera:true}}
const Director={opt:{motion:'both',limit:1}}
const Experience={prefs:{speed:1,intensity:.8}}
const video=$('focusStage')
let videoMode=false,layout=null,words=[]
function fitVideo(){
 if(videoMode&&layout)layout.fit(video.clientWidth,video.clientHeight,.8,1)
}
new ResizeObserver(fitVideo).observe(video)
document.fonts.addEventListener('loadingdone',fitVideo)
function paintVideo(i,t){
 if(i!==idx){
  idx=i
  const key=$('pack').value
  const [paper,ink,mark]=Design.colors[key]
  video.dataset.theme=video.dataset.look=key
  video.classList.toggle('darkEdit',key==='encore'||key==='tidal')
  for(const [k,v] of Object.entries({paper,ink,mark}))video.style.setProperty('--'+k,v)
  $('phrase').replaceChildren()
  $('copies').replaceChildren()
  layout=null
  const row=rows[i]
  if(!row?.[1])return
  if($('badge').textContent==='Sela'){
   $('phrase').textContent=row[1]
   $('verse').style.fontSize='20px'
   return
  }
  const until=rows[i+1]?.[0]??(duration>row[0]?duration:row[0]+4)
  words=SelaTiming.words(row,until)
  layout=LyricEdits.mount(key,i,words,until,reduced.matches)
  fitVideo()
 }
 if(layout)layout.sample(SelaTiming.locate(words,t),t)
}
$('edits').onclick=()=>switchView('edits')
$('pack').onchange=()=>{idx=-2;update()}
