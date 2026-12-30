const assert=require('node:assert/strict')
module.exports=async(browser,url)=>{
 const p=await browser.newPage({viewport:{width:360,height:734}})
 const problems=[]
 p.on('pageerror',e=>{console.error(e);problems.push(String(e))})
 p.setDefaultTimeout(3500)
 await p.addInitScript(()=>{
  window.calls=[]
  window.Sela={broadcastOnly:()=>true,library(){},open(){},photo(){},fullscreen(){},cover(){},
   choose:kind=>calls.push(kind),control:(cmd,v)=>calls.push(cmd+':'+v),queue:()=>musicQueue({ids:['b','a']}),
   installed:key=>localStorage.getItem('active-'+key)==='1',
   extension:(key,hash,on)=>{
    localStorage.setItem('active-'+key,on?'1':'0')
    extensionResult({key,ok:true})
   },
   retain:()=>true,
   feed:(token,source,mode,value)=>{
    calls.push([source,mode,value])
    const result=fixture.filter(x=>mode!=='search'||x.title.toLowerCase().includes(value.toLowerCase()))
    setTimeout(()=>feedResult({token,source,sections:[{title:'Pilihan hari ini',items:result}]}),20)
   },
   remote:(id,cmd,n)=>calls.push([id,cmd,n]),
   streaming:(key,mode,term)=>calls.push([key,mode,term]),
   streamFile:(url,title,artist)=>calls.push([url,title,artist]),
   paired:id=>response({id,type:'paired',text:'[00:00]Warna ungu\n[00:12]Warna lain'}),
   begin:(id,list)=>{
    calls.push(JSON.parse(list))
    window.session({...[...items,...fixture].find(x=>x.id===id),app:'local',localId:id,position:4000,playing:true,speed:1})
   },lookup(){}}
  window.fixture=['Hening','Ruang ungu','Di bawah hujan','Langit'].map((title,i)=>({
   id:'fx'+i,title,artist:'Rafli Studio',duration:120000,extension:'ytmusic',kind:'track',stream:true
  }))
  window.items=[
   {id:'a',title:'Seperti dahulu',album:'Tengah malam',artist:'Studio',duration:180000},
   {id:'b',title:'Warna ungu',artist:'Rafli Studio',duration:202000,paired:true}
  ]
 })
 const snap=async name=>{
  await p.waitForTimeout(200)
  await p.screenshot({path:'layouts/hub-'+name+'.png'})
  const errors=await p.evaluate(()=>{
   const result=[]
   for(const node of document.querySelectorAll('#hubTop,#browse,#mini,#destinations,#transport,#popCard,#player,#screen,#hub,#hub button')){
    const b=node.getBoundingClientRect()
    if(!b.width)continue
    if(node.closest('.rail'))continue
    if(b.left < -1||b.right>innerWidth+1||node.scrollWidth>node.clientWidth+2&&node.id!=='browse')result.push([node.id||node.className,b.left,b.right,node.scrollWidth,node.clientWidth])
   }
   return result
  })
  if(errors.length)problems.push([name,errors])
 }
 const click=s=>p.locator(s).first().click()
 const button=name=>p.getByRole('button',{name,exact:true}).first().click()
 const tab=name=>click('#destinations [data-page='+name+']')
 const inject=()=>p.evaluate(()=>collection({songs:items}))
 await p.goto(url)
 await snap('start')
 await button('Tambah lagu');await button('Pilih folder musik')
 assert.equal(await p.evaluate(()=>calls[0]),'folder')
 await inject()
 await tab('search');await p.fill('#query','TENGAH')
 assert.equal(await p.locator('#results .songRow').count(),1)
 await tab('library');await snap('koleksi')
 await button('Opsi Warna ungu');await button('Tambahkan ke favorit')
 await button('Opsi Warna ungu');await button('Tambahkan ke playlist');await button('Playlist baru')
 await p.fill('.name','Sore');await button('Simpan')
 await button('Playlist');await button('Sore')
 assert.equal(await p.locator('#results .songRow').count(),1)
 await p.reload();await inject()
 await tab('library');await button('Favorit')
 assert.equal(await p.locator('#results .songRow').count(),1)
 await button('Playlist');await button('Sore')
 assert.equal(await p.locator('#results .songRow').count(),1)
 await tab('library');await button('Warna ungu')
 assert.deepEqual(await p.evaluate(()=>calls[0]),['b','a'])
 assert.equal(await p.evaluate(()=>origin),'local')
 assert(await p.isVisible('#transport'))
 await snap('play')
 await button('Acak');await button('Jeda')
 assert.deepEqual(await p.evaluate(()=>calls.slice(1)),['shuffle:0','toggle:0'])
 await button('Opsi pemutaran');await button('Lihat antrean')
 await snap('queue')
 await click('#popCard .action')
 for(const [w,h] of [[720,340],[800,1280],[1100,720],[320,620]]){
  await p.setViewportSize({width:w,height:h})
  await snap('player-'+w)
  await click('#goHome');await tab('home')
  await snap('home-'+w)
  await click('#mini .item');await click('#nowPlaying [aria-label=Lirik]')
 }
 await p.setViewportSize({width:390,height:805})
 await click('#goHome');await tab('home');await snap('home')
 await tab('plugin');await button('Impor .eapk')
 assert.equal(await p.evaluate(()=>calls.at(-1)),'extension')
 await p.evaluate(()=>musicEvent({detail:{name:'<script>test</script>',supported:false}}))
 assert.equal(await p.locator('#popCard script').count(),0)
 await button('Tutup')
 await p.evaluate(()=>musicEvent({detail:{name:'LRCLIB',adapter:'lyrics',version:'b4a08d5',author:'shub39',supported:true}}))
 await button('Impor dan aktifkan LRCLIB')
 assert(await p.isChecked('#online'))
 await snap('extension')
 await button('Lepas ekstensi')
 assert(!await p.isChecked('#online'))
 await p.evaluate(()=>musicEvent({detail:{name:'YouTube Music',version:'vba0fa73',author:'demo',kind:'music',adapter:'ytmusic',supported:true}}))
 await button('Impor dan aktifkan YouTube Music')
 await p.waitForSelector('[data-shelf] .sleeve')
 await snap('stream-services')
 await tab('plugin')
 await button('Tautan audio')
 assert(!await p.isVisible('#notice'))
 await p.evaluate(()=>musicEvent({message:'Tautan tidak valid'}))
 assert((await p.locator('#notice').boundingBox()).height<85)
 await p.fill('#audioUrl','http://example.org/movie')
 await button('Simpan dan putar')
 assert.notEqual((await p.evaluate(()=>calls.at(-1)))?.[0],'http://example.org/movie')
 await p.fill('#audioUrl','https://media.example.org/milik-saya.mp3')
 await p.fill('#audioTitle','Milik saya')
 await p.fill('#audioArtist','Artis')
 await button('Simpan dan putar')
 assert.deepEqual(await p.evaluate(()=>calls.at(-1)),['https://media.example.org/milik-saya.mp3','Milik saya','Artis'])
 await snap('direct')
 await click('#popCard .action')
 await button('Cloud')
 assert.equal(await p.evaluate(()=>calls.at(-1)),'cloud')
 await tab('search')
 await button('YouTube Music')
 await p.fill('#query','Hening')
 await p.keyboard.press('Enter')
 await button('Hening')
 assert.deepEqual(await p.evaluate(()=>calls.at(-1)),['fx0'])
 assert(await p.isVisible('#mini'))
 assert(await p.isVisible('#hub'))
 await tab('home')
 await snap('shelves')
 await click('[data-shelf] .sleeve')
 assert.deepEqual(await p.evaluate(()=>calls.at(-1)),['fx0','fx1','fx2','fx3'])
 await click('#mini .item')
 await snap('expanded')
 await click('#nowPlaying .addTrack');await button('Sore')
 assert(await p.evaluate(()=>JSON.parse(localStorage['music.lists'])[0].ids.includes('fx0')))
 await click('#nowPlaying .npPlay')
 assert.equal(await p.evaluate(()=>calls.at(-1)),'toggle:0')
 await click('#nowPlaying [aria-label=Selanjutnya]');await click('#popCard .action')
 await p.setViewportSize({width:720,height:340});await snap('expanded-wide')
 await p.setViewportSize({width:390,height:805})
 await click('#nowPlaying [aria-label=Lirik]')
 await p.evaluate(()=>{
  window.session({app:'com.google.android.apps.youtube.music',title:'Tes sesi',artist:'Studio',duration:90000,playing:true,position:2500,speed:1,generation:81,remote:{toggle:true,seek:true,next:true}})
 })
 assert(!await p.isVisible('#hub'))
 assert(await p.isVisible('#remoteKeys'))
 assert(!await p.isVisible('#transport'))
 assert(!await p.isVisible('#remoteKeys [aria-label=Sebelumnya]'))
 await click('#remoteKeys [aria-label=Jeda]')
 assert.deepEqual(await p.evaluate(()=>calls.at(-1)),[81,'pause',0])
 await click('#goHome')
 await tab('home');await click('#tools [aria-label=Pengaturan]')
 await snap('settings')
 await button('Tampilan dan nuansa')
 assert(await p.isVisible('#sheet'))
 await click('#close')
 assert(await p.isVisible('#hub'))
 console.log('Library, navigation, favorites, playlists, controls, extension consent, search and layouts',JSON.stringify(problems))
 assert.deepEqual(problems,[])
 await p.close()
}
