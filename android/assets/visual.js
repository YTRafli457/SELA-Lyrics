'use strict'
// Reuse desktop palettes, selections, backing vocals and cue timing without its window controls.
const Visual=(()=>{
 const effectNames=['Stabilo','Per kata','Gema','Halaman','Tenang','Electric','Editorial','Cinematic','Acid','Aurora','Brutalist','Dreamy','Brat Paper','Brat Mono','Brat Stack']
 const videos=['Original','Electric','Editorial','Cinematic','Acid','Aurora','Brutalist','Dreamy']
 const pastels=['Strawberry Milk','Midnight Rose','Lavender Dream','Cherry Blossom','Cotton Candy','Peach Sunset','Blush Pink','Bubble Pop','Coquette','Rose','Bold Pink','Pastel']
 const families=[
  ['Klasik',['aura','dark','light','rain'],['Aura','Gelap','Terang','Hujan']],
  ['Video',Design.video,videos.map((s,i)=>(i+1)+' · '+s)],
  ['Pastel',Design.themes,pastels],
  ['Brat',[...Design.brat.slice(0,6),'bratPaper','bratMono','bratStack'],['Hijau','Pink','Inverted','Biru','Cream','Ungu','Paper','Mono','Stack']]
 ]
 const choices=families.flatMap(f=>f[1])
 const defaults=()=>({mode:'classic',backgrounds:['aura'],effects:['marker'],face:'default',size:100,speed:100,reduce:false,backing:true,multi:false})
 function load(prefs){
  const v=defaults()
  try{
   const old=JSON.parse(prefs.visual||'null')
   if(!old){
    if(prefs.theme==='night')v.backgrounds=['dark']
    if(prefs.theme==='rose')v.backgrounds=['rose']
    return v
   }
   if(old.mode==='video')v.mode='video'
   if(['default','space','dm','serif','system'].includes(old.face))v.face=old.face
   if(Number.isFinite(old.size))v.size=Math.max(65,Math.min(160,old.size))
   if(Number.isFinite(old.speed))v.speed=Math.max(50,Math.min(175,old.speed))
   for(const key of ['reduce','backing','multi'])if(typeof old[key]==='boolean')v[key]=old[key]
   if(Array.isArray(old.effects))v.effects=Design.selection(old)
   const backgrounds=Design.selectionOfBackgrounds(old).filter(t=>choices.includes(t))
   if(backgrounds.length)v.backgrounds=backgrounds
   if(v.backgrounds.length>1)v.multi=true
  }catch{}
  return v
 }
 const color=(theme,i)=>Design.colors[theme]||FocusPalette.palette(theme,null,i)
 const put=(el,name,value)=>el.style.setProperty(name,value)
 function start(get,refresh){
  let v=load(localStorage),hot=-1,words=[],active='',backAt=0,solid=false
  const root=get('screen'),stage=get('stage'),line=get('line'),copies=get('copies')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const calm=()=>v.reduce||reduce.matches
  const mark=(b,selected)=>b.setAttribute('aria-pressed',String(selected))
  const create=tag=>document.createElement(tag)
  const buttons=(container,fn)=>{for(const b of get(container).querySelectorAll('button'))fn(b)}
  function toggle(list,k){
   return list.includes(k)?list.filter(item=>item!==k):[...list,k]
  }
  function options(holder,keys,labels,kind){
   keys.forEach((k,i)=>{
    const btn=create('button'),chip=create('i'),label=create('span')
    btn.dataset.key=k
    label.textContent=labels[i]
    if(kind==='theme'){
     const [base,ink,accent]=color(k,0)
     chip.style.background='linear-gradient(135deg,'+base+' 48%,'+accent+' 49% 74%,'+ink+' 75%)'
    }
    btn.append(chip,label)
    btn.onclick=()=>{
     if(kind==='theme'){
      if(!v.multi)v.backgrounds=[k]
      else if(v.backgrounds.length>1||!v.backgrounds.includes(k))v.backgrounds=toggle(v.backgrounds,k)
      else return
     }else v.effects=toggle(v.effects,k)
     update()
    }
    holder.append(btn)
   })
  }
  options(get('looks'),Design.looks,effectNames,'look')
  for(const [title,keys,names] of families){
   const heading=create('h3'),holder=create('div')
   heading.textContent=title;holder.className='grid'
   get('swatches').append(heading,holder)
   options(holder,keys,names,'theme')
  }
  function update(save=true){
   if(save)localStorage.visual=JSON.stringify(v)
   root.dataset.mode=v.mode
   root.dataset.face=v.face
   root.classList.toggle('calm',calm())
   document.body.classList.toggle('lowMotion',calm())
   put(root,'--beat',String(100/v.speed))
   mark(get('video'),v.mode==='video')
   buttons('modes',b=>mark(b,v.mode===b.dataset.mode))
   buttons('looks',b=>mark(b,v.effects.includes(b.dataset.key)))
   buttons('swatches',b=>mark(b,v.backgrounds.includes(b.dataset.key)))
   const n=v.effects.length
   get('effectCount').textContent=n?n+' efek dipilih':'Efek nonaktif'
   get('clearEffects').textContent=n?'Kosongkan':'Pilih semua'
   mark(get('multi'),v.multi)
   get('themeCount').textContent=v.backgrounds.length+' latar dipilih'
   get('themeHint').textContent=v.multi?'Latar berganti tiap baris sesuai urutan pilihan. Sisakan satu latar.':'Pilih satu latar untuk semua baris. Efek teks diatur terpisah.'
   for(const k of ['face','size','speed'])get(k).value=v[k]
   for(const k of ['size','speed'])get(k+'Out').textContent=v[k]+'%'
   for(const k of ['reduce','backing'])get(k).checked=v[k]
   get('speed').disabled=calm()
   background(0)
   refresh()
  }
  buttons('modes',b=>b.onclick=()=>{v.mode=b.dataset.mode;update()})
  get('video').onclick=()=>{v.mode=v.mode==='video'?'classic':'video';update()}
  get('face').onchange=e=>{v.face=e.target.value;update()}
  for(const k of ['size','speed'])get(k).oninput=e=>{v[k]=Number(e.target.value);update()}
  for(const k of ['backing','reduce'])get(k).onchange=e=>{v[k]=e.target.checked;update()}
  get('defaults').onclick=()=>{v=defaults();update()}
  get('multi').onclick=()=>{v.multi=!v.multi;if(!v.multi)v.backgrounds=v.backgrounds.slice(0,1);update()}
  get('clearEffects').onclick=()=>{v.effects=v.effects.length?[]:[...Design.looks];update()}
  reduce.addListener(()=>update(false))
  let artColor=null,lastIndex=0
  function tint(mean){artColor=mean;background(lastIndex)}
  function background(index){
   lastIndex=index
   const n=calm()?0:Math.max(0,index)
   const theme=Design.backgroundFor(v.backgrounds,n)
   root.dataset.theme=artColor?'album':theme
   const palette=artColor?FocusPalette.palette('album',artColor,n):color(theme,n)
   ;['--base','--ink','--accent','--on'].forEach((k,i)=>put(root,k,palette[i]))
  }
  function fit(){
   const w=stage.clientWidth,h=stage.clientHeight
   if(!w||!h)return
   const one=v.mode==='video'||stage.classList.contains('status')
   const repeated=copies.children.length
   const room=h*(repeated?(one?.595:.31):(one?.88:.51))
   let size=Math.min(w*(solid?.21:one?.133:.109),h*(one?.285:.18),solid?196:136)*v.size/100
   const verse=get('verse')
   function set(px){verse.style.fontSize=px+'px'}
   set(Math.max(14,size))
   if(line.offsetHeight>room||line.scrollWidth>line.clientWidth+1){
    let a=14,b=Math.max(14,size)
    for(let i=0;i<6;i++){
     const px=(a+b)/2;set(px)
     if(line.offsetHeight>room||line.scrollWidth>line.clientWidth+1)b=px
     else a=px
    }
    set(a)
   }
   // Keep the backing rows clear of the foreground on short screens.
   // Measure one copy at a known size, since its words can differ from the lyric.
   put(verse,'--echoSpace','0px')
   if(repeated){
    const center=line.offsetHeight+Math.min(12,h*.025)
    const context=one?0:get('prev').offsetHeight+get('next').offsetHeight+14
    const roomY=(h-center-context)/repeated
    copies.style.fontSize='40px'
    const row=copies.firstElementChild
    const measure=document.createRange()
    measure.selectNodeContents(row)
    const width=measure.getBoundingClientRect().width
    const fontSize=Math.max(1,Math.min(parseFloat(verse.style.fontSize)*.82,roomY/1.08,38*line.clientWidth/Math.max(1,width)))
    copies.style.fontSize=fontSize+'px'
    put(copies,'--center',center+'px')
    if(!one)put(verse,'--echoSpace',(fontSize*repeated*.52+8)+'px')
    copies.classList.toggle('tight',fontSize<6)
   }
   stage.scrollTop=0
  }
  new ResizeObserver(fit).observe(stage)
  document.fonts.ready.then(fit)
  let until=0,entrance=null,lastCue=null,playingBefore=false
  const moves={electric:'translateY(15%) scale(1.17) skew(-6deg)',editorial:'translateX(-5%)',
   cinema:'scale(1.07)',acid:'skew(-12deg) scale(.92)',aurora:'translateY(10%)',
   brutal:'translateX(6%)',dreamy:'translateY(12%) scale(.95)',echo:'translateY(8%)',paper:'rotate(-2deg)'}
  const motionTime={cinema:950,electric:180,brutal:140,acid:230}
  function render(lines,i,placeholder,end,playing,rate=1){
   until=end
   entrance?.cancel();entrance=null
   line.style.removeProperty('transform');line.style.removeProperty('opacity')
   const consecutive=lastCue!==null&&i===lastCue+1
   lastCue=i
   hot=-1;words=[];solid=false
   const row=lines[i]
   const status=!!placeholder
   const raw=status?placeholder:row?.[1]||'♪'
   const effect=status||!row?.[1]?{name:'none',mode:'still'}:Design.effectFor(v.effects,i,calm())
   const echo=!status&&v.backing?Design.echo(row,lines[i-1]):null
   const current=echo?.row||row
   active=effect.name
   stage.dataset.look=active;stage.dataset.style=effect.mode
   stage.classList.toggle('status',status)
   root.classList.toggle('paused',!playing)
   get('prev').textContent=status?'':lines[i-1]?.[1]||''
   get('next').textContent=status?'':lines[i+1]?.[1]||''
   background(i)
   copies.replaceChildren()
   line.replaceChildren()
   const title=echo?current[1]:raw
   const repeat=echo?.back||(['echo','paper','bratStack'].includes(active)?title:'')
   if(repeat){
    const count=active==='paper'&&!echo?8:4
    for(let j=0;j<count;j++){
     const el=create('div')
     el.textContent=repeat.slice(0,160)
     el.style.setProperty('--delay',Math.abs(j-(count-1)/2)*46+'ms')
     if(j===count/2-1)el.className='above'
     copies.append(el)
    }
   }
   copies.hidden=false
   stage.classList.toggle('repeated',!!repeat)
   backAt=echo?.at??-Infinity
   if(!status&&row?.[1]&&['solo','marker','paper','bratPaper','bratStack'].includes(effect.mode)){
    const chunks=SelaTiming.words(current,end)
    if(chunks.length&&chunks.length<=120)words=chunks
   }
   solid=effect.mode==='solo'&&words.length>0
   if(!words.length)line.textContent=title
   else if(!solid){
    for(const [,word] of words){
     const node=create('span')
     node.textContent=word.trim()
     line.append(node)
     if(/\s$/.test(word))line.append(' ')
    }
   }
   if(!solid)fit()
   if(playing&&!calm()&&active!=='none'&&active!=='still'&&row){
    const enter=moves[active]||(consecutive&&v.mode==='classic'?'translateY(.55em)':'translateY(.19em) scale(.98)')
    const length=Math.min(Math.max(80,(end-row[0])*470),(motionTime[active]||410)*100/v.speed)
    entrance=get('verse').animate([{transform:enter,opacity:.46},{transform:'none',opacity:1}],
     {duration:length/Math.max(.5,rate||1),easing:'cubic-bezier(.2,.75,.2,1)'})
   }
  }
  function tick(t,playing){
   if(playing!==playingBefore&&entrance){
    if(!playing)entrance.pause()
    else if(entrance.playState==='paused')entrance.play()
   }
   playingBefore=playing
   root.classList.toggle('paused',!playing)
   copies.classList.toggle('pending',t<backAt)
   if(!words.length)return
   const j=Math.max(0,SelaTiming.locate(words,t))
   if(hot!==j){
    if(solid){
     line.textContent=words[j][1].trim();fit()
    }else{
     if(hot>=0){
      const old=line.children[hot]
      old.classList.remove('hot')
      old.style.removeProperty('transform');old.style.removeProperty('opacity')
     }
     line.children[j].classList.add('hot')
     if(active==='bratPaper'||active==='bratStack'||stage.dataset.style==='marker'){
      for(let k=0;k<words.length;k++){
       line.children[k].classList.toggle('future',k>j&&active.startsWith('brat'))
       line.children[k].classList.toggle('upcoming',k>j&&!active.startsWith('brat')&&!calm())
      }
     }
    }
    hot=j
   }
   if(calm())return
   // Use the Windows envelope in media time. Pauses, seeks and changed tempo don't
   // accumulate wall-clock delays. Only the currently sung word needs a transform.
   const target=solid?line:line.children[j]
   const elapsed=Math.max(0,t-words[j][0])*v.speed/100
   const span=Math.max(.04,(words[j+1]?.[0]??until)-words[j][0])
   const tail=(1-Math.min(1,elapsed/Math.min(.22,span*.55)))**3
   if(!tail){
    if(target.style.opacity){target.style.removeProperty('transform');target.style.removeProperty('opacity')}
    return
   }
   const kick=active==='electric'?Math.sin(elapsed*72)*tail:0
   target.style.transform=kick?'translate('+kick*.05+'em,'+kick*.11+'em) rotate('+kick*3+'deg) scale('+(1+.24*tail)+')':
    solid?'translateY('+tail*.13+'em) scale('+(1-.13*tail)+')':'translateY('+tail*.08+'em) scale('+(1+.07*tail)+')'
   target.style.opacity=1-.48*tail
  }
  return {render,tick,background,tint,fit,init:()=>update(false)}
 }
 return {families,effectNames,choices,color,load,start}
})()
