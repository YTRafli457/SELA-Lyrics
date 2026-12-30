const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const version=require('../src-tauri/tauri.conf.json').version
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
  const page=await browser.newPage()
  page.setDefaultTimeout(12000)
  const errors=[],calls=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('https://api.github.com/**',r=>{calls.push(r.request().url());return r.abort()})
  await page.addInitScript(v=>{
   localStorage.setItem('sela.media.v1',JSON.stringify({auto:false}))
   localStorage.setItem('sela.experience.1',JSON.stringify({lang:'id',releaseAlerts:true}))
   window.__TAURI__={window:{},app:{getVersion:async()=>v},core:{invoke:async name=>
    name==='media_sources'||name==='screens'?[]:null}}
  },version)
  await page.goto(pathToFileURL(require('node:path').resolve('ui/index.html')).href)
  await page.waitForFunction(()=>document.body.classList.contains('zen'))
  await page.click('#moreMenu')
  await page.click('#about')
  assert((await page.textContent('.aboutHero .installedVersion')).includes(version+' · Windows x64 · Microsoft Store'))
  await page.click('#prefTabs [data-section=updates]')
  assert.match(await page.textContent('.updateNotice'),/Microsoft Store/)
  assert.equal(await page.locator('#checkRelease,#releaseAlerts,#aboutUpdates').count(),0)
  assert(!await page.isVisible('#releaseAlert'))
  assert.deepEqual(calls,[])
  assert.deepEqual(errors,[])
  console.log('Microsoft Store update panel, version and startup checks passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
