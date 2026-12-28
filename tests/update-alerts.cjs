const assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve('ui/index.html')).href
module.exports=async browser=>{
 const p=await browser.newPage({viewport:{width:1040,height:700}})
 p.setDefaultTimeout(5000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const release=(tag,extra={})=>({tag_name:tag,assets:[{state:'uploaded',name:'setup.exe'}],...extra})
 let remote=[release('v1.2.3')],count=0
 await p.route('https://api.github.com/**',r=>{
  count++
  return remote?r.fulfill({json:remote}):r.abort()
 })
 await p.addInitScript(()=>{
  localStorage.setItem('sela.media.v1',JSON.stringify({auto:false}))
  if(!localStorage.getItem('sela.experience.1'))localStorage.setItem('sela.experience.1',JSON.stringify({lang:'id',autoUpdate:false}))
  const set=window.setInterval
  window.setInterval=(fn,ms,...args)=>{
   if(ms===1800000)window.timerCheck=fn
   return set(fn,ms,...args)
  }
  window.calls=[]
  window.__TAURI__={window:{},app:{getVersion:async()=>'1.2.3'},core:{invoke:async(name,args)=>{
   calls.push(name)
   if(name==='media_sources'||name==='screens')return []
   return null
  }}}
 })
 try{
  await p.goto(url)
  await p.waitForFunction(()=>document.body.classList.contains('zen'))
  await p.waitForFunction(()=>$('buildVersion').textContent.endsWith('1.2.3'))
  await p.click('#moreMenu');await p.click('#about')
  assert.match(await p.textContent('.aboutHero .installedVersion'),/Versi 1\.2\.3/)
  assert.equal(await p.locator('#releaseAlert').isVisible(),false)
  await p.screenshot({path:'shots/about-version.png'})
  await p.click('#closeOptions')
  remote=[release('v4.0.0',{draft:true}),release('v3.0.0-beta.1',{prerelease:true}),
   release('v2.0.0',{assets:[]}),release('v1.9.9'),release('v1.10.0'),release('v1.2.3')]
  await p.evaluate(()=>timerCheck())
  await p.waitForSelector('#releaseAlert:visible')
  assert.equal(await p.textContent('#releaseTag'),'SELA Lyrics · v1.10.0')
  await p.screenshot({path:'shots/update-alert.png'})
  await p.click('#releaseHide')
  const prior=count
  await p.evaluate(()=>timerCheck())
  await p.waitForTimeout(200)
  assert(count>prior)
  assert(!await p.isVisible('#releaseAlert'))
  await p.click('#moreMenu');await p.click('#releaseEntry')
  const current='.updateNotice a'
  assert.equal(await p.getAttribute(current,'href'),'https://github.com/YTRafli457/SELA-Lyrics/releases/tag/v1.10.0')
  await p.click('.updateNotice button:has-text("Lewati")')
  assert.equal(await p.locator('#moreMenu.available').count(),0)
  await p.click('#closeOptions')
  await p.reload()
  await p.waitForFunction(()=>document.body.classList.contains('zen'))
  await p.waitForTimeout(250)
  assert(!await p.isVisible('#releaseAlert'))
  remote=[release('v1.10.1')]
  await p.evaluate(()=>timerCheck())
  await p.waitForSelector('#releaseAlert:visible')
  await p.click('#releaseShow')
  await p.waitForSelector('.updateNotice a')
  await p.screenshot({path:'shots/updates-id.png'})
  await p.click('.updateNotice button:has-text("Ingatkan")')
  assert(await p.evaluate(()=>Experience.prefs.remind>Date.now()))
  await p.uncheck('#releaseAlerts')
  const stopped=count
  await p.evaluate(()=>timerCheck())
  await p.reload();await p.waitForFunction(()=>document.body.classList.contains('zen'))
  assert.equal(count,stopped)
  await p.click('#moreMenu');await p.click('#about')
  remote=null
  await p.click('#aboutUpdates')
  await p.waitForSelector('.updateNotice:has-text("tidak dapat dijangkau")')
  remote=[release('v1.2.3')]
  await p.click('#checkRelease')
  await p.waitForSelector('.updateNotice:has-text("terkini")')
  assert(!await p.isVisible(current))
  assert(!await p.evaluate(()=>calls.some(x=>['finish_update','prepare_update','open_link'].includes(x))))
  assert.deepEqual(errors,[])
  console.log('Installed version, scheduled checks, fullscreen alert, stable filtering, skip, reminder, opt-out, offline recovery passed')
 }finally{await p.close()}
}
