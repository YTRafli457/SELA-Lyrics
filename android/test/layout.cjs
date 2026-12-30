const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const root=fs.mkdtempSync(path.join(os.tmpdir(),'selatest-'))
fs.mkdirSync('layouts',{recursive:true})
fs.cpSync('android/assets',root,{recursive:true})
for(const f of ['timing.js','sync.js','design.js','mark.svg','fonts'])fs.cpSync('ui/'+f,root+'/'+f,{recursive:true})
fs.writeFileSync(root+'/palette.js',fs.readFileSync('ui/focus.js','utf8').split('if(typeof window')[0])
;(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{channel:'chrome'}),args:['--allow-file-access-from-files']})
 try{
 const p=await browser.newPage({viewport:{width:360,height:735}})
 p.setDefaultTimeout(5000)
 const errors=[]
 p.on('pageerror',err=>{console.error(err);errors.push(err.message)})
 p.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())})
 await p.addInitScript(()=>{
  window.Sela={broadcastOnly:()=>true,open:id=>window.fileId=id,fullscreen:value=>window.full=value,
   cover:id=>window.coverId=id,photo:id=>window.photoId=id,lookup:()=>{}}
 })
 await p.goto(pathToFileURL(root+'/index.html').href)
 const shot=async name=>{await p.waitForTimeout(500);await p.screenshot({path:'layouts/'+name+'.png'})}
 const click=selector=>p.locator(selector).click()
 const check=async name=>{
  await p.waitForTimeout(150)
  const issue=await p.evaluate(()=>{
   const el=id=>document.getElementById(id)
   const bounds=id=>el(id).getBoundingClientRect()
   const errors=[]
   for(const id of ['screen','stage','verse','line','sheet','tabs','panels','header']){
    if(!el(id)||!el(id).offsetWidth)continue
    const b=bounds(id)
    if(b.left< -1||b.right>innerWidth+1||b.bottom>innerHeight+1||b.top< -1)errors.push([id,'viewport',b.toJSON()])
    if(el(id).scrollWidth>el(id).clientWidth+2&&id!=='tabs'&&id!=='stage')errors.push([id,'overflow',el(id).scrollWidth,el(id).clientWidth])
   }
   const a=bounds('stage'),b=bounds('poster'),c=bounds('sheet'),l=bounds('line')
   if(l.height<1||l.top<a.top-1||l.bottom>a.bottom+1)errors.push(['text',a.toJSON(),l.toJSON()])
   for(const x of [b,c])if(x.width&&x.right>a.left+1&&x.left<a.right-1&&x.bottom>a.top+1&&x.top<a.bottom-1)errors.push('overlap')
   if(!el('sheet').hidden&&bounds('panels').height<96)errors.push('panel not usable')
   return errors
  })
  if(issue.length){console.log(name,issue);errors.push(name)}
 }
 await shot('start')
 await click('#sample')
 await check('classic')
 await shot('classic')
 await click('#video')
 await click('#settings')
 await click('[data-page=themes]')
 await click('#swatches [data-key=aurora]')
 await click('[data-page=effects]')
 await click('[data-key=marker]')
 await click('[data-key=echo]')
 await click('#close')
 await shot('video')
 await click('#expand')
 assert(await p.evaluate(()=>window.full))
 await click('#stage')
 assert.equal(await p.evaluate(()=>window.full),false)
 await click('#poster')
 assert(await p.isVisible('#art'))
 await click('#photo')
 await p.evaluate(()=>{
  const c=document.createElement('canvas')
  c.width=c.height=140
  const ctx=c.getContext('2d')
  ctx.fillStyle='#dd779a';ctx.fillRect(0,0,140,140)
  window.artwork({token:window.photoId,kind:'photo',jpeg:c.toDataURL('image/jpeg').split(',')[1]})
 })
 await p.waitForSelector('#poster .photo:visible')
 await click('#tint')
 assert.equal(await p.getAttribute('#screen','data-theme'),'album')
 await click('#tint')
 await click('[data-art=off]')
 assert(!await p.isVisible('#poster'))
 await click('[data-art=mini]')
 await click('#close')
 assert(await p.isVisible('#thumb'))
 await click('#settings')
 await click('[data-page=art]')
 await click('[data-art=large]')
 await click('#restoreArt')
 await click('#autoArt')
 await click('#close')
 await click('#stop')
 await p.evaluate(()=>window.session({app:'com.spotify.music',title:'Test',artist:'Studio',trackId:'1234567890123456789012',duration:60000,playing:true,position:5000,speed:1}))
 await p.evaluate(()=>{
  const c=document.createElement('canvas')
  window.artwork({token:window.coverId,kind:'auto',jpeg:c.toDataURL('image/jpeg').split(',')[1]})
 })
 await p.waitForSelector('#poster .photo:visible')
 await p.evaluate(()=>{
  const stale=window.coverId
  window.session({app:'com.spotify.music',title:'Test 2',artist:'Studio',trackId:'9876543210123456789012',duration:60000,playing:true,position:1000,speed:1})
  window.artwork({token:stale,kind:'auto',jpeg:'stale'})
 })
 assert(!await p.isVisible('#poster .photo'))
 await p.evaluate(()=>window.session({access:true}))
 await click('#pick')
 await p.evaluate(()=>window.response({type:'local',id:window.fileId,text:'[00:00]Cahaya di langit kota saat malam datang perlahan\n[00:05]Bersamamu (bersamamu)\n[00:10]Jeda'}))
 await click('#play')
 await click('#play')
 const sizes=[[320,580],[360,735],[393,810],[740,324],[832,360],[768,1024],[1180,760],[600,870],[1024,600]]
 for(const [width,height] of sizes){
  await p.setViewportSize({width,height})
  await check('timer '+width)
  if([360,832,1180].includes(width))await shot('timer-'+width)
  await click('#settings')
  for(const name of ['display','effects','themes','art','lyrics']){
   await click('[data-page='+name+']')
   await check(name+' '+width)
   if((width===360&&name==='themes')||(width===832&&name==='art')||(width===1180&&name==='effects'))await shot('settings-'+width)
  }
  await click('#close')
 }
 await click('#settings')
 await click('[data-page=themes]')
 await click('#swatches [data-key=rain]')
 await click('#close')
 await click('#stop')
 await p.reload()
 await click('#sample')
 assert.equal(await p.getAttribute('#screen','data-theme'),'rain')
 assert.equal(await p.getAttribute('#screen','data-mode'),'video')
 await click('#settings');await click('[data-page=effects]')
 await click('#clearEffects');await click('#clearEffects');await click('#close')
 const effects=await p.evaluate(()=>{
  const names=[]
  for(let i=0;i<15;i++){
   const items=Array.from({length:15},(_,n)=>[n,'Satu baris panjang untuk uji'])
   visual.render(items,i,'',i+1,true);visual.tick(i+.1,true)
   names.push(document.querySelector('#stage').dataset.look)
  }
  return names
 })
 assert.equal(new Set(effects).size,15)
 assert.equal(await p.locator('#swatches button').count(),33)
 const fonts=await p.evaluate(()=>{
  const styles=[]
  for(const face of ['default','space','dm','serif','system']){
   const menu=document.getElementById('face')
   menu.value=face;menu.dispatchEvent(new Event('change'))
   for(const i of [0,12,13,14]){
    const rows=Array.from({length:15},(_,n)=>[n,'Cahaya malam'])
    visual.render(rows,i,'',i+1,false);visual.tick(i+.2,false)
    const css=getComputedStyle(document.getElementById('line'))
    styles.push([face,i,css.fontFamily,css.fontWeight])
   }
  }
  return styles
 })
 for(const [face,i,font,weight] of fonts){
  if(face==='default'&&i>=12){assert.match(font,/Arial/);assert.equal(weight,'400')}
  else assert.match(font,({default:/Space/,space:/Space/,dm:/DM/,serif:/Georgia/,system:/system-ui/})[face])
 }
 console.log('Default Brat and explicit overrides passed')
 await require('./music.cjs')(browser,pathToFileURL(root+'/index.html').href)
 await require('./motion.cjs')(browser,pathToFileURL(root+'/index.html').href)
 assert.deepEqual(errors,[])
 console.log('All layout, poster, timer, fullscreen, selection and persistence checks passed',sizes,effects)
 }finally{await browser.close();fs.rmSync(root,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})
