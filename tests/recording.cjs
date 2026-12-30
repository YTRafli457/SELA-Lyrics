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
  // Simulate the periodic playback sample arriving one frame before the
  // controller corrects its line. Keep the clock paused at the new time.
  await capture.evaluate(()=>{
   const read=Displays.line
   window.resumeCues=()=>{Displays.line=read}
   Displays.line=()=>2
  })
  await control.evaluate(()=>jump(1))
  await capture.waitForFunction(()=>!running&&time===1)
  await capture.evaluate(async()=>{
   await new Promise(requestAnimationFrame)
   await new Promise(requestAnimationFrame)
   resumeCues()
  })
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
   // CSS keeps ownership of the animations when reduced motion is toggled.
   const freeze=await capture.addStyleTag({content:
    'header * {animation-play-state:paused!important;animation-delay:-'+ms+'ms!important}'})
   try{
    await capture.screenshot({path:'shots/recording-'+name+'.png'})
    if(name==='living')assert(await capture.evaluate(()=>+getComputedStyle(document.querySelector('#palm')).opacity>.9))
   }finally{await freeze.evaluate(el=>el.remove())}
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
  await look('mini')
  await capture.waitForSelector('footer:visible')
  assert.equal(await capture.getAttribute('body','data-corner'),'tr')
  assert.equal(await capture.locator('.actions').isVisible(),false)
  assert.equal(await capture.textContent('#song'),'Selepas Senja')
  assert.equal(await capture.textContent('#artist'),'Sela Studio')
  assert(await capture.evaluate(()=>ctx.getImageData(75,75,1,1).data[3]===255))
  // Freeze only these brief gestures so screenshots don't depend on CI speed.
  await capture.locator('#play').evaluate(el=>el.addEventListener('animationstart',e=>{
   for(const a of e.target.getAnimations())if(a.animationName?.startsWith('player'))a.pause()
  }))
  await control.evaluate(()=>{jump(10.2);$('play').click()})
  const symbol=async name=>{
   for(const page of [capture,control]){
    await page.waitForSelector('#play[data-symbol='+name+']')
    const button=page.locator('#play')
    assert.equal(await button.getAttribute('aria-label'),name==='play'?'Play':'Pause')
    assert.equal((await button.textContent()).trim(),'')
    assert.equal(await button.locator('.playEyes rect[rx]').count(),2)
    assert.equal(await page.getAttribute('#previewPlay','data-symbol'),name)
   }
  }
  const pose=async (name,at)=>{
   const seen=await capture.locator('#play').evaluate((button,ms)=>{
    const animations=button.getAnimations({subtree:true}).filter(a=>a.animationName?.startsWith('player'))
    for(const a of animations){a.pause();a.currentTime=ms}
    return animations.map(a=>a.animationName)
   },at)
   await capture.screenshot({path:'shots/recording-'+name+'.png'})
   return seen
  }
  await symbol('pause')
  assert((await pose('wink',680)).includes('playerWink'))
  await capture.locator('#play').evaluate(el=>el.getAnimations({subtree:true}).forEach(a=>a.finish()))
  await capture.screenshot({path:'shots/recording-pause.png'})
  await control.evaluate(()=>{$('play').click();jump(10.2)})
  await symbol('play')
  assert((await pose('wave',130)).includes('playerWave'))
  await capture.locator('#play').evaluate(el=>el.getAnimations({subtree:true}).forEach(a=>a.finish()))
  console.log('Vector play/pause, playback action labels, wink and spectrum passed')
  await line('Kota menyalakan lampu')
  await snapshot('mini',1200)
  await mark('signature')
  assert.equal(await capture.locator('header .wordmark').textContent(),'sela')
  assert.doesNotMatch(await capture.locator('header').textContent(),/rafli studio/i)
  assert(await capture.evaluate(()=>document.querySelector('#spectrum').getAnimations().some(a=>a.animationName==='capWrite')))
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
  assert(await capture.locator('header .wordmark').isVisible())
  await control.evaluate(()=>$('play').click())
  await symbol('pause')
  assert.equal(await capture.locator('#play').evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.animationName?.startsWith('player')).length),0)
  await control.evaluate(()=>{$('play').click();jump(10.2)})
  await symbol('play')
  assert.equal(await capture.locator('#play').evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.animationName?.startsWith('player')).length),0)
  await capture.emulateMedia({reducedMotion:'no-preference'})
  await mark('off')
  assert(await capture.locator('header').isVisible())
  await look('clean')
  await capture.waitForSelector('header',{state:'hidden'})
  await capture.waitForSelector('footer',{state:'hidden'})
  await control.keyboard.press('Escape')
  await checkLine(['Kota','menyalakan','lampu'])
  console.log('Capture overlays: live corners, art, player, animated marks, reduced motion and restore passed')
  // Drop the slow periodic clock. A paused seek must still deliver text,
  // theme and effect from the same rendered frame in either aspect ratio.
  await control.evaluate(()=>{
   window.initialLayout={backgrounds:[...FocusView.settings.backgrounds],effects:[...FocusView.settings.effects]}
   Director.select('backgrounds',['rain','editorial','dark'])
   Director.select('effects',['electric','dreamy','cinema'])
  })
  const synced=(seek,theme,look)=>capture.waitForFunction(([at,bg,fx])=>{
   const stage=$('focusStage').dataset
   const i=SelaTiming.locate(rows,at)
   return !running&&Math.abs(time-at)<.01&&stage.theme===bg&&stage.look===fx&&$('phrase').textContent===(fx==='electric'?'ujung':rows[i][1])
  },[seek,theme,look])
  await synced(10.2,'dark','cinema')
  await control.evaluate(()=>{
   const send=BroadcastChannel.prototype.postMessage
   window.resumeClock=()=>{BroadcastChannel.prototype.postMessage=send}
   BroadcastChannel.prototype.postMessage=function(data){
    if(data.type!=='time')return send.call(this,data)
   }
  })
  try{
   for(const [width,height,seek,bg,fx] of [[720,720,1,'rain','electric'],[540,960,5,'editorial','dreamy'],[540,960,10.2,'dark','cinema']]){
    await capture.setViewportSize({width,height})
    await control.evaluate(v=>jump(v),seek)
    await synced(seek,bg,fx)
   }
   for(const [width,height,fx] of [[720,720,'tidal'],[540,960,'bloom'],[720,720,'scarlet'],[540,960,'encore']]){
    await capture.setViewportSize({width,height})
    await control.evaluate(fx=>{
     Director.select('backgrounds',[fx])
     Director.select('effects',[fx])
     jump(3.7)
    },fx)
    await capture.waitForFunction(fx=>Math.abs(time-3.7)<.01&&$('focusStage').dataset.look===fx&&$('focusStage').dataset.theme===fx&&document.querySelector('.composition .lit'),fx)
    const box=await capture.locator('.composition').boundingBox()
    assert(box&&box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1)
    await capture.screenshot({path:'shots/edits-capture-'+fx+'.png'})
   }
  }finally{
   await control.evaluate(()=>{
    resumeClock()
    for(const k of ['backgrounds','effects'])Director.select(k,initialLayout[k])
    jump(10.2)
   })
  }
  console.log('Recording: synchronized lyrics, backgrounds and effects without polling passed')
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
