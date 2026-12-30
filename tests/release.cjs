const assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve('ui/index.html')).href
module.exports=async browser=>{
 const p=await browser.newPage({viewport:{width:1100,height:740}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 p.setDefaultTimeout(6500)
 await p.route('https://lrclib.net/**',r=>r.fulfill({json:[]}))
 await p.route('https://api.github.com/**',r=>r.fulfill({json:[{tag_name:'v1.1.0',assets:[{name:'SELA-Lyrics-1.1.0-x64-Setup.exe',state:'uploaded'}]},{tag_name:'v1.0.2',assets:[{name:'setup.exe',state:'uploaded'}]}]}))
 await p.addInitScript(()=>{
  window.actions=[]
  window.level=.46
  window.__TAURI__={core:{invoke:async(cmd,args)=>{
   if(cmd==='current_media')return {app:'Spotify',title:'Do not show here',artist:'Test',position:1,duration:180,playing:true,controls:{pause:true,next:true,previous:true,seek:true}}
   if(cmd==='welcome_sound')actions.push(args.play)
   if(cmd==='windows_volume'){
    if(args.level!=null){level=args.level;actions.push(level)}
    return [level,false]
   }
   if(cmd==='screens'||cmd==='media_sources')return []
  }}}
 })
 try{
  await p.goto(url)
  await p.waitForSelector('body.intro')
  await p.click('#skipIntro')
  await p.waitForSelector('body:not(.greeting) #volumeControl:visible')
  await p.waitForSelector('#focusStage.lyricGap')
  assert.equal(await p.inputValue('#volume'),'46')
  assert.deepEqual(await p.evaluate(()=>actions),[true,false])
  assert.equal(await p.locator('#notice').textContent(),'')
  assert.equal(await p.locator('#focusStage .gapNote').isVisible(),false)
  await p.locator('#volume').press('ArrowLeft')
  await p.waitForFunction(()=>level===.45)
  await p.screenshot({path:'shots/volume-windows.png'})
  for(const [width,height] of [[820,600],[360,560],[360,260]]){
   await p.setViewportSize({width,height})
   await p.waitForFunction(()=>{
    const box=id=>document.getElementById(id).getBoundingClientRect()
    return box('volume').width>45&&box('big').right<=innerWidth+1&&box('volume').bottom<=innerHeight+1&&
      (box('volume').bottom<=box('seek').top||box('seek').right<=box('volume').left)
   })
  }
  await p.setViewportSize({width:1100,height:740})
  await p.click('#moreMenu');await p.click('#preferences')
  await p.selectOption('#gapStyle','note')
  await p.uncheck('#startupSound')
  await p.click('#prefTabs [data-section=updates]')
  await p.click('#prefBody button')
  await p.waitForSelector('.updateNotice span')
  assert.equal(await p.locator('.updateNotice a').count(),0)
  assert.match(await p.locator('.updateNotice').textContent(),/v1\.0\.2/)
  assert.match(await p.locator('#prefRail .railBrand small').textContent(),/1\.0\.2$/)
  assert.doesNotMatch(await p.locator('#options').textContent(),/\bR2\b/i)
  await p.click('#closeOptions')
  await p.locator('#focusStage .gapNote').waitFor()
  await p.reload()
  await p.waitForSelector('body.intro')
  await p.click('#skipIntro')
  await p.waitForSelector('body:not(.greeting) #focusStage .gapNote:visible')
  assert.deepEqual(await p.evaluate(()=>actions),[])
  await p.evaluate(()=>{
   change('local');track('Hidden title','Test',180)
   render([[3,'Visible'],[6,''],[10,'Again']],'LRC')
   audioEl.pause()
  })
  await p.waitForFunction(()=>document.getElementById('volumeScope').textContent==='SELA')
  await p.locator('#volume').press('Home')
  assert.deepEqual(await p.evaluate(()=>[fileAudio.volume,netAudio.volume,level]),[0,0,.46])
  await p.evaluate(()=>{change('demo');time=4;render([[3,'Visible'],[6,''],[10,'Again']],'LRC')})
  await p.waitForFunction(()=>document.getElementById('phrase').textContent==='Visible')
  await p.evaluate(()=>{time=8})
  await p.locator('#focusStage .gapNote').waitFor()
  assert.equal(await p.locator('#notice').textContent(),'')
  await p.evaluate(()=>{time=10;running=true;last=performance.now()})
  await p.waitForFunction(()=>document.getElementById('phrase').textContent==='Again')
  await p.evaluate(()=>{
   Date.prototype.getHours=()=>13
   detectGenre('ballad')
   const now=performance.now.bind(performance)
   performance.now=()=>now()+30000
  })
  await p.waitForFunction(()=>!document.querySelector('#livingMark').dataset.gesture)
  await p.waitForTimeout(250)
  await p.evaluate(()=>{const now=performance.now.bind(performance);performance.now=()=>now()+15500})
  await p.waitForSelector('#livingMark[data-gesture=cry]')
  await p.waitForTimeout(850)
  await p.screenshot({path:'shots/corner.png'})
  for(const [tag,hour,face] of [['pop',13,'cheer'],['hardstyle',13,'shout'],['folk',22,'sleep']]){
   await p.evaluate(([hint,h])=>{detectGenre(hint);Date.prototype.getHours=()=>h},[tag,hour])
   await p.waitForSelector('#livingMark:not([data-gesture])')
   await p.evaluate(()=>{const now=performance.now.bind(performance);performance.now=()=>now()+15500})
   await p.waitForSelector('#livingMark[data-gesture='+face+']')
   await p.waitForTimeout(720)
   assert.equal(await p.locator('#livingMark .'+face).evaluate(el=>getComputedStyle(el).opacity),'1')
   await p.screenshot({path:'shots/corner-'+face+'.png',clip:{x:0,y:0,width:220,height:90}})
  }
  await p.evaluate(()=>{running=false})
  await p.waitForSelector('#livingMark[data-state=paused]:not([data-gesture])')
  assert.deepEqual(errors,[])
  console.log('1.0.2: intro, gestures, lyrics/rests, both volume scopes, narrow layouts and stable channel passed')
 }finally{await p.close()}
}
