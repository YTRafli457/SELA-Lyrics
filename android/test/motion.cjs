const assert=require('node:assert/strict')
module.exports=async(browser,url)=>{
 const p=await browser.newPage({viewport:{width:390,height:819},isMobile:true,hasTouch:true})
 const issues=[]
 p.on('pageerror',e=>{issues.push(String(e));console.error(e)})
 p.setDefaultTimeout(4000)
 await p.addInitScript(()=>{
  window.log=[]
  const song={title:'Sinar Malam',id:'seed',artist:'Studio',extension:'ytmusic',kind:'track',stream:true,duration:198000}
  window.Sela={
   broadcastOnly:()=>true,library(){},cover(){},fullscreen(){},photo(){},lookup(){},open(){},
   installed:k=>k==='ytmusic',playerSettings:()=>localStorage.opts||'{}',
   preference:(key,v)=>{
    const prefs=JSON.parse(localStorage.opts||'{}')
    if(key==='resetAudio')Object.assign(prefs,{speed:100,bass:0,pitch:0,linkPitch:false})
    else prefs[key]=v==='true'||v==='false'||!isNaN(v)?JSON.parse(v):v
    localStorage.opts=JSON.stringify(prefs)
   },
   resumeQueue:()=>log.push('resume'),equalizer:()=>log.push('eq'),control:(action,v)=>log.push(action),choose:x=>log.push(x),
   retain:()=>true,retainList:(token,s)=>{log.push(JSON.parse(s));setTimeout(()=>playlistResult({token,ok:true}),20)},
   feed:(token,source,mode,value)=>{
    log.push(mode)
    const kinds={albums:'album',artists:'artist',playlists:'playlist'}
    const items=mode==='item'?[song,{...song,id:'two',title:'Pulang'}]:kinds[mode]?
     [{id:mode,kind:kinds[mode],title:'Langit '+mode,artist:'Studio',extension:'ytmusic'}]:[song]
    setTimeout(()=>feedResult({token,source,sections:[{title:'Pilihan',items}]}),65)
   },
   begin:(id,s)=>window.session({...song,localId:id,app:'stream',speed:1.2,position:2400,playing:true,quality:0,qualities:['WebM Opus · 160 kbps']})}
 })
 const click=s=>p.locator(s).first().click()
 const button=name=>p.getByRole('button',{name,exact:true}).first().click()
 const shot=async name=>{
  await p.waitForTimeout(410)
  await p.screenshot({path:'layouts/motion-'+name+'.png'})
  const clipped=await p.evaluate(()=>[...document.querySelectorAll('.prefBlock,.prefRow,.prefWords,.speedHero,.prefBar,.fxControl,#browse,#mini,#hub,.npPanel,#nowPlaying')].filter(e=>e.clientWidth>0&&
   (e.getBoundingClientRect().right>innerWidth+1||e.getBoundingClientRect().left< -1||e.scrollWidth>e.clientWidth+2)).map(e=>e.id||e.className))
  assert.deepEqual(clipped,[],name+' overflow '+clipped)
 }
 try{
 await p.goto(url)
 await p.waitForTimeout(850)
 await p.evaluate(()=>window.collection({songs:[],saved:{id:'seed',ids:['seed'],items:[{id:'seed',title:'Uji antrean'}],position:2000}}))
 await button('Lanjutkan antrean')
 assert.equal(await p.evaluate(()=>log.at(-1)),'resume')
 await p.evaluate(()=>document.getElementById('resumeQueue')?.remove())
 await click('#tools [aria-label=Pengaturan]')
 await shot('settings')
 await button('Pemutar')
 await shot('player')
 assert(await p.evaluate(()=>{
  const knob=document.getElementById('pref-remember')
  const style=getComputedStyle(knob,'::before')
  return knob.checked&&style.transform==='none'&&parseFloat(style.translate)+parseFloat(style.width)<=knob.clientWidth-6
 }))
 await p.selectOption('#pref-quality','high')
 await p.selectOption('#pref-wifi','medium')
 await click('#pref-skipSilence');await click('#pref-extraBuffer');await click('#pref-autoRadio')
 await button('Efek suara')
 await button('Slowed');await click('#pref-linkPitch')
 assert(!await p.isVisible('#pref-pitch'))
 await click('#pref-linkPitch')
 await p.evaluate(()=>{
  for(const [k,n] of [['pitch',-2],['bass',30]]){
   const el=document.getElementById('pref-'+k);el.value=n;el.dispatchEvent(new Event('input'));el.dispatchEvent(new Event('change'))
  }
 })
 await shot('sound')
 await button('Equaliser sistem')
 assert.equal(await p.evaluate(()=>log.at(-1)),'eq')
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.opts)),{quality:'high',wifi:'medium',skipSilence:true,extraBuffer:true,autoRadio:true,speed:80,linkPitch:false,pitch:-2,bass:30})
 await p.setViewportSize({width:320,height:612});await shot('small')
 await p.setViewportSize({width:760,height:345});await shot('side')
 await p.setViewportSize({width:390,height:819})
 await button('Atur ulang efek')
 assert.equal(await p.inputValue('#pref-speed'),'100')
 await button('Kembali');await button('Kembali');await button('Kembali')
 await click('#destinations [data-page=search]')
 await button('YouTube Music');await p.fill('#query','Langit')
 for(const type of ['albums','artists','playlists']){
  await click('.types [data-kind='+type+']')
  await p.waitForSelector('.sleeve')
  assert.equal(await p.evaluate(()=>log.at(-1)),type)
 }
 await shot('playlists')
 await button('Buka Langit playlists')
 await button('Simpan sebagai playlist');await button('Simpan')
 await p.waitForFunction(()=>localStorage['music.lists']?.includes('Langit playlists'))
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage['music.lists'])[0].ids),['seed','two'])
 await click('#destinations [data-page=library]');await button('Playlist');await button('Langit playlists')
 await button('Sinar Malam');await click('#mini .item');await button('Acak')
 assert.equal(await p.evaluate(()=>log.at(-1)),'shuffle')
 await p.waitForTimeout(380)
 const swipe=async(selector,dx,dy)=>{
  const box=await p.locator(selector).boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:7});await p.mouse.up();await p.waitForTimeout(360)
 }
 await swipe('.npFace',-110,2)
 assert.equal(await p.evaluate(()=>log.at(-1)),'next')
 await swipe('.npFace',0,130)
 assert(!await p.isVisible('#nowPlaying'))
 await swipe('#mini',0,-100)
 assert(await p.isVisible('#nowPlaying'))
 await button('Opsi pemutaran');await button('Efek suara')
 await shot('with-mini')
 await button('Kembali')
 assert(await p.isVisible('#nowPlaying'))
 await button('Lirik')
 await p.evaluate(()=>{
  content([[0,'Gelap terang'],[2,'Malam berjalan perlahan'],[5,'Kembali']], 'local')
  const stage=document.getElementById('stage')
  if(!stage.querySelector('.hot'))throw Error('No active word')
 })
 await shot('lyric')
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.waitForFunction(()=>document.body.classList.contains('lowMotion'))
 assert.equal(await p.evaluate(()=>document.querySelector('#verse').getAnimations({subtree:true}).length),0)
 assert.deepEqual(issues,[])
 console.log('Motion, playback preferences, queue, swipes, catalogue filters, playlists and reduced motion passed')
 }catch(err){await p.screenshot({path:'layouts/motion-failure.png'});throw err}
 finally{await p.close()}
}
