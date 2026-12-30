'use strict'
const Motion=(()=>{
 const calm=()=>document.body.classList.contains('lowMotion')||matchMedia('(prefers-reduced-motion: reduce)').matches
 const animate=(el,frames,duration=280,delay=0)=>{
  if(calm()||!el?.animate)return
  return el.animate(frames,{duration,delay,easing:'cubic-bezier(.18,.78,.2,1)',fill:'backwards'})
 }
 const slide=(el,dir=1)=>animate(el,[{translate:dir*32+'px 0',opacity:.22},{translate:'0 0',opacity:1}],245)
 const up=(el,size='22px')=>animate(el,[{translate:'0 '+size,opacity:.38},{translate:'0 0',opacity:1}],310)
 function boot(){
  const splash=document.getElementById('splash')
  if(!splash)return
  if(calm()){splash.remove();return}
  splash.classList.add('begin')
  setTimeout(()=>splash.remove(),840)
 }
 function placeholder(target,label){
  const loading=document.createElement('div')
  loading.className='loadFeed';loading.setAttribute('role','status')
  const text=document.createElement('span');text.textContent=label;loading.append(text)
  for(let i=0;i<4;i++)loading.append(document.createElement('i'))
  target.append(loading)
 }
 function mount({browse,mini,now,face,track,change,open,close,turn,lyrics}){
  // Keep vertical scrolling and native range controls independent of page swipes.
  function gesture(node,kind){
   let point=null,suppress=0
   const reset=()=>{
    if(!point)return
    const el=point.el,from=el.style.translate;el.style.removeProperty('translate')
    if(from)animate(el,[{translate:from},{translate:'0 0'}],190)
    point=null
   }
   node.addEventListener('pointerdown',e=>{
    if(point)reset()
    if(!e.isPrimary||e.button!==0||e.target.closest('input,select,label,.rail,.tabs,.types,.prefRow,.prefBlock,textarea'))return
    if(kind==='browse'&&!change(0)||kind==='face'&&!track())return
    point={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId,el:node}
   })
   node.addEventListener('pointermove',e=>{
    if(!point||e.pointerId!==point.id)return
    const dx=e.clientX-point.x,dy=e.clientY-point.y
    if(!point.axis){
     if(Math.hypot(dx,dy)<9)return
     point.axis=Math.abs(dx)>Math.abs(dy)*1.3?'x':'y'
     if(kind==='browse'&&point.axis!=='x'||kind==='mini'&&point.axis!=='y')return reset()
     if(kind==='face')point.el=point.axis==='y'?now:face.querySelector('.art')||face
     try{node.setPointerCapture(e.pointerId)}catch{}
    }
    if(calm())return
    const n=point.axis==='x'?dx:kind==='mini'?Math.min(0,dy):dy
    point.el.style.translate=point.axis==='x'?n*.55+'px 0':'0 '+n*.54+'px'
   })
   node.addEventListener('pointercancel',reset)
   node.addEventListener('pointerup',e=>{
    if(!point||point.id!==e.pointerId)return
    const {x,y,t,axis}=point,delta=axis==='y'?e.clientY-y:e.clientX-x
    reset()
    if(!axis)return
    suppress=performance.now()+340
    if(Math.abs(delta)<(performance.now()-t<280?39:65))return
    if(kind==='browse')change(delta<0?1:-1)
    else if(kind==='mini'){if(delta<0)open()}
    else if(axis==='x')turn(delta<0?1:-1)
    else if(delta>0)close()
    else lyrics()
   })
   node.addEventListener('click',e=>{
    if(performance.now()<suppress&&e.detail){e.stopImmediatePropagation();e.preventDefault()}
   },true)
  }
  gesture(browse,'browse');gesture(mini,'mini');gesture(face,'face')
 }
 return {calm,animate,slide,up,boot,mount,placeholder}
})()
