// Reuse the multi-monitor fixture. Only native window management is mocked.
const assert=require('node:assert/strict')
module.exports=async (context,control,checkLine)=>{
 const menu=control.locator('#moreMenu')
 const selected=()=>control.locator('#recording [aria-pressed=true]').getAttribute('data-ratio')
 const choose=async ratio=>{
  await control.locator('[data-ratio="'+ratio+'"]').click()
  await control.locator('#moreBox').waitFor({state:'hidden'})
  assert.equal(await selected(),ratio)
 }
 const errors=[]
 const capture=await context.newPage()
 capture.setDefaultTimeout(6500)
 capture.on('pageerror',e=>errors.push(e.message))
 await capture.addInitScript(()=>{
  window.__SELA_OUTPUT=-2
  window.actions=[]
  window.__TAURI__={core:{invoke:async(cmd,args)=>actions.push([cmd,args?.ratio])}}
 })
 const line=text=>capture.waitForFunction(s=>document.getElementById('phrase').textContent===s,text)
 const frame=async (width,height,name)=>{
  await capture.waitForFunction(([w,h])=>{
   const box=document.getElementById('focusStage').getBoundingClientRect()
   const p=document.getElementById('phrase').getBoundingClientRect()
   return box.width===w&&box.height===h&&p.width>0&&p.height>0&&
    p.left>=0&&p.top>=0&&p.right<=w&&p.bottom<=h
  },[width,height])
  assert.equal(await capture.locator('header:visible,footer:visible,#feedback:visible,#notice:visible,#welcome:visible').count(),0)
  await capture.screenshot({path:'shots/recording-'+name+'.png'})
 }
 try{
  const initial=await control.locator('#focusStage').boundingBox()
  assert.equal(await selected(),'default')
  await menu.click()
  await control.screenshot({path:'shots/recording-menu.png'})
  await choose('1:1')
  await capture.setViewportSize({width:720,height:720})
  await capture.goto('https://sela.test/index.html')
  await capture.waitForSelector('body.output.recording:not(.blankOutput)')
  await line('Kota menyalakan lampu')
  await checkLine(['Kota','menyalakan','lampu'])
  await frame(720,720,'square')
  await menu.click()
  await choose('9:16')
  await capture.setViewportSize({width:540,height:960})
  await control.evaluate(()=>jump(1))
  await line('Di ujung jalan')
  await checkLine(['Di','ujung','jalan'])
  await frame(540,960,'portrait')
  assert.deepEqual(await control.locator('#focusStage').boundingBox(),initial)
  // Update the live capture without touching the split or opening a new window.
  await menu.click()
  const setting=async (id,value,attr)=>{
   await control.selectOption('#capture'+id,value)
   await capture.waitForFunction(([key,v])=>document.body.dataset[key]===v,[attr,value])
  }
  const look=value=>setting('View',value,'captureView')
  const mark=value=>setting('Mark',value,'watermark')
  const corner=value=>setting('Corner',value,'corner')
  const snapshot=async (name,ms)=>{
   await capture.evaluate(at=>{
    for(const a of document.querySelector('header').getAnimations({subtree:true})){
     if(a.animationName?.startsWith('cap')){a.pause();a.currentTime=at}
    }
   },ms)
   await capture.screenshot({path:'shots/recording-'+name+'.png'})
  }
  const fits=()=>capture.evaluate(()=>{
   const rect=s=>document.querySelector(s).getBoundingClientRect()
   const header=rect('header b'),icons=rect('.actions'),verse=rect('#phrase')
   return header.right<=icons.left&&header.bottom<verse.top&&verse.bottom<rect('#trackInfo').top&&
    ['#artwork','#play','#seek','#song','#artist','#now','#end'].every(s=>{
     const b=rect(s)
     return b.width>0&&b.height>0&&b.left>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1
    })
  })
  await mark('living')
  await corner('br')
  await capture.waitForSelector('header:visible')
  assert.equal(await capture.locator('footer').isVisible(),false)
  assert(await capture.evaluate(()=>document.querySelector('#palm').getAnimations().some(a=>a.animationName==='capWave')))
  await snapshot('living',3750)
  assert(await capture.evaluate(()=>+getComputedStyle(document.querySelector('#palm')).opacity>.9))
  await look('mini')
  await capture.waitForSelector('footer:visible')
  assert.equal(await capture.getAttribute('body','data-corner'),'tr')
  assert.equal(await capture.locator('.actions').isVisible(),false)
  assert.equal(await capture.textContent('#song'),'Selepas Senja')
  assert.equal(await capture.textContent('#artist'),'Sela Studio')
  assert(await capture.evaluate(()=>ctx.getImageData(75,75,1,1).data[3]===255))
  await control.evaluate(()=>{jump(10.2);$('play').click()})
  await capture.waitForSelector('body.capturePlaying')
  await control.evaluate(()=>$('play').click())
  await capture.waitForSelector('body:not(.capturePlaying)')
  await line('Kota menyalakan lampu')
  await snapshot('mini',1200)
  await mark('signature')
  await capture.waitForSelector('.captureByline:visible')
  await snapshot('signature',2300)
  await look('full')
  await control.screenshot({path:'shots/recording-options.png'})
  await capture.waitForSelector('header .actions:visible')
  assert(await capture.evaluate(()=>['header','footer'].every(k=>document.querySelector(k).inert)))
  for(const [width,height] of [[540,960],[720,720],[360,640]]){
   await capture.setViewportSize({width,height})
   await snapshot('full-'+width,3100)
   assert(await fits(),'capture layout '+width)
  }
  await capture.emulateMedia({reducedMotion:'reduce'})
  await capture.waitForFunction(()=>!document.querySelector('header').getAnimations({subtree:true}).some(a=>a.animationName?.startsWith('cap')))
  assert(await capture.locator('.captureByline').isVisible())
  await capture.emulateMedia({reducedMotion:'no-preference'})
  await mark('off')
  assert(await capture.locator('header').isVisible())
  await look('clean')
  await capture.waitForSelector('header',{state:'hidden'})
  await capture.waitForSelector('footer',{state:'hidden'})
  await control.keyboard.press('Escape')
  await checkLine(['Kota','menyalakan','lampu'])
  console.log('Capture overlays: live corners, art, player, animated marks, reduced motion and restore passed')
  await capture.mouse.click(230,340)
  await capture.keyboard.press('Escape')
  assert.deepEqual(await capture.evaluate(()=>actions.map(([cmd,ratio])=>[cmd,ratio||''])),[
   ['drag_recording',''],['recording_window','default']
  ])
  await menu.click()
  await choose('default')
  assert.deepEqual(await control.evaluate(()=>captureRatios),['1:1','9:16','default'])
  assert.deepEqual(errors,[])
 }finally{
  await capture.close({runBeforeUnload:true})
  await control.evaluate(()=>jump(10.2))
 }
 await checkLine(['Kota','menyalakan','lampu'])
 console.log('Recording: default, square, portrait, clean controls, split isolation, seek, drag and close passed')
}
