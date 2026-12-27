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
