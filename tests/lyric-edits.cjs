const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')

module.exports=async browser=>{
 const page=await browser.newPage({viewport:{width:1080,height:640}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(6000)
 try{
  await page.goto(pathToFileURL(resolve('ui/index.html')).href)
  await page.waitForSelector('#phrase .hot')
  const select=async key=>{
   await page.click('#lookMenu')
   await page.click('#editChoices [data-pack="'+key+'"]')
   await page.waitForSelector('#focusStage[data-theme="'+key+'"][data-look="'+key+'"] .composition')
   assert.equal(await page.locator('#looks input:checked').count(),1)
   if(key==='tidal')await page.screenshot({path:'shots/edits-menu.png'})
   await page.keyboard.press('Escape')
  }
  const jumpTo=async at=>page.evaluate(async at=>{
   jump(at)
   await new Promise(requestAnimationFrame)
   await document.fonts.ready
   await new Promise(requestAnimationFrame)
  },at)
  await page.evaluate(()=>{
   render(SelaTiming.lrc('[00:00]<00:00>Bi<00:00.40>ar <00:01>langit <00:02>menunggu\n[00:04]sampai matahari kembali\n[00:08]kita pulang membawa cerita lagi\n[00:12]melintasi kota tanpa suara\n[00:16]satu dua tiga empat lima enam tujuh delapan sembilan sepuluh sebelas duabelas tigabelas empatbelas\n[00:20]\n[00:24]pulang'),'Demo')
   jump(2.9)
  })
  for(const key of ['tidal','bloom','scarlet','encore']){
   await select(key)
   for(const [idx,at] of [2.9,7.7,11.8,15.7,19.9,25].entries()){
    await jumpTo(at)
    const bounds=await page.locator('.composition').boundingBox()
    assert(bounds&&bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=1081&&bounds.y+bounds.height<=641,key+' '+at)
    if(idx<3||idx===5&&key==='scarlet'||idx===4&&key==='scarlet')await page.screenshot({path:'shots/edits-'+key+'-'+idx+'.png'})
   }
   await jumpTo(22)
   assert.equal(await page.locator('.composition').count(),0)
   await jumpTo(2.9)
  }
  for(const [at,part] of [[.2,'Bi'],[.62,'ar'],[1.1,'langit'],[.1,'Bi']]){
   await jumpTo(at)
   assert.equal(await page.locator('.outline .lit').textContent(),part)
  }
  assert.equal(await page.locator('.outline span:not(.lit)').first().evaluate(el=>getComputedStyle(el).textShadow),'none')
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForSelector('body.calm')
  assert.equal(await page.locator('.editWord span:visible').count(),4)
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.evaluate(()=>{
   Director.select('effects',['bloom','tidal'])
   Director.select('backgrounds',['scarlet'])
  })
  for(const [at,look] of [[1,'bloom'],[7,'tidal'],[10,'bloom']]){
   await jumpTo(at)
   await page.waitForSelector('#focusStage[data-look="'+look+'"][data-theme=scarlet]')
  }
  await page.reload()
  await page.waitForSelector('.composition')
  assert.deepEqual(await page.evaluate(()=>FocusView.settings.effects),['bloom','tidal'])
  assert.deepEqual(errors,[])
  console.log('Video edits: quick selection, bounded layout, rest, syllables, seek, reduced motion, mix and reload passed')
 }finally{await page.close()}
}
