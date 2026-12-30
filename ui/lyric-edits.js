// Each arrangement is a pure choice from the line index and its timed words.
// Layout is measured once, with all words present. Animation samples the lyric
// clock, including paused seeks and the independent capture window.
const LyricEdits=(()=>{
 const stage=$('focusStage'),verse=$('verse'),phrase=$('phrase'),copies=$('copies')
 const make=(parent,cls,text)=>{
  const el=document.createElement('div')
  el.className=cls
  if(text!=null)el.textContent=text
  parent.append(el)
  return el
 }
 function palette(theme,colors,at,index,still){
  if(!Object.hasOwn(Design.edits,theme)||still)return colors
  const flip=Studio.config.noFlash?Math.floor(Math.max(0,at)/5)%2:index%2
  if(!flip)return colors
  const [paper,ink]=colors
  return [ink,paper,paper,ink]
 }
 function group(seq){
  const list=[]
  for(const [k,[,chunk]] of seq.entries()){
   const prev=list.at(-1)
   // Enhanced LRC can split a word into timed syllables. Keep those together.
   const join=prev&&!/\s$/u.test(seq[k-1][1])&&!/^\s/u.test(chunk)&&
    !/[\u3040-\u30ff\u3400-\u9fff]/u.test(chunk)
   const word=join?prev:{start:k,parts:[],text:''}
   if(!join)list.push(word)
   word.end=k
   word.parts.push(chunk.trim())
   word.text+=chunk.trim()
  }
  return list
 }
 function arrangement(look,i,n,still){
  if(n>16)return 'flow'
  if(look==='tidal')return 'mosaic'
  if(look==='bloom'){
   if(n===1)return 'script'
   if(n<=5&&i%3===0)return 'bouquet'
   return ['shine','split','shine','bouquet'][i%4]
  }
  if(look==='scarlet'){
   if(n===1||n<=3&&!still)return 'signature'
   const mode=['poster','signature','type','shine'][i%4]
   return mode==='signature'&&(n>7||still)?'type':mode
  }
  if(n===1)return 'punch'
  if(!still&&n<=6&&i%4===1)return 'punch'
  return ['outline','type','poster','shine'][i%4]
 }
 // Partition in reading order, balancing approximate widths instead of splitting mid-word.
 function lines(list,count){
  const result=[],widths=list.map(w=>Math.sqrt(w.text.length+1)*(w.size||1))
  let start=0
  for(let left=Math.min(count,list.length);left;left--){
   const mean=widths.slice(start).reduce((x,y)=>x+y,0)/left
   let end=start+1,sum=widths[start]
   while(end<=list.length-left&&(left===1||sum+widths[end]*.5<mean))sum+=widths[end++]
   result.push(list.slice(start,end))
   start=end
  }
  return result
 }
 function mount(look,i,seq,until,calm){
  const list=group(seq),n=list.length
  if(!n)return null
  const prefs=Experience.prefs,level=calm?0:Math.min(prefs.intensity,Director.opt.limit)
  const kind=arrangement(look,i,n,!level)
  const single=kind==='signature'||kind==='punch'
  const tiled=kind==='mosaic',stack=kind==='poster',split=kind==='split'
  const bloom=kind==='bouquet'||kind==='script'
  const wrap=make(phrase,'composition '+kind)
  const map=[],last=list.at(-1)
  const lineText=seq.map(s=>s[1]).join('').trim()
  wrap.setAttribute('aria-label',lineText)
  if(tiled){
   const sizes=[1.3,.8,1.02,.71,1.47,.88,1.14]
   for(const [j,w] of list.entries())w.size=n===1?1:sizes[(j+2*i)%sizes.length]
   for(let j=0;j<2;j++)make(copies,'drift',lineText)
  }
  function add(parent,w,style=''){
   const el=w.el=make(parent,'editWord '+style)
   if(w.size)el.style.fontSize=w.size+'em'
   if(style||single||kind==='shine')el.dataset.text=w.text
   for(const [j,text] of w.parts.entries()){
    const part=document.createElement('span')
    part.textContent=text;el.append(part)
    map[w.start+j]={part,w}
   }
  }
  function row(words,style='',parent=wrap){
   const band=make(parent,'editBand '+style)
   for(const w of words)add(band,w)
  }
  if(single){
   for(const w of list)add(wrap,w,'impact')
  }else if(split){
   const prefix=make(wrap,'prefix'),count=Math.ceil((n-1)/5)
   wrap.style.setProperty('--opening',(.024+count*.16)+'em')
   wrap.style.minHeight=(1.1+.32*count)+'em'
   for(const a of lines(list.slice(0,-1),count))row(a,'',prefix)
   add(wrap,last,'halves')
  }else if(bloom){
   const a=list.slice(0,-1)
   for(const r of lines(a,Math.min(a.length,3)))row(r)
   add(wrap,last,'hand')
  }else if(stack){
   const foot=look==='scarlet'&&n>=5?Math.min(4,Math.round(n*.37)):0
   const a=list.slice(0,n-foot),rows=lines(a,Math.min(a.length,5))
   rows.forEach((r,j)=>row(r,j===Math.floor(rows.length*.62)?'red':''))
   if(foot)row(list.slice(-foot),'caption')
  }else{
   const count=tiled?Math.ceil(Math.sqrt(n)):Math.ceil(n/5)
   for(const a of lines(list,count))row(a)
  }
  // Do not measure moving nodes in the animation loop.
  function fit(w,h,room,multiplier){
   const limit=single?.51:split?.46:stack||tiled||bloom?.69:.31
   const desired=Math.min(w*(single?.36:split?.27:stack?.175:tiled||bloom?.16:.081),h*limit)
   verse.style.fontSize='100px'
   const width=wrap.offsetWidth,height=wrap.offsetHeight
   const maxW=w*(single||split?.76:.84),maxH=h*Math.min(room,limit*1.15)
   const size=Math.min(desired*multiplier,100*maxW/Math.max(1,width),100*maxH/Math.max(1,height))
   verse.style.fontSize=size+'px'
  }
  const flower=bloom&&look==='bloom'&&!calm&&Director.opt.motion==='both'
  let previous=-2,current
  function sample(k,t){
   const point=map[k],word=point?.w
   if(k!==previous){
    if(current){
     current.style.removeProperty('transform')
     current.style.removeProperty('opacity')
     current.style.removeProperty('--reveal')
     current.style.removeProperty('--lift')
    }
    previous=k
    for(const [j,token] of map.entries()){
     const show=!level||(single?token.w===word&&j<=k:kind==='shine'||kind==='outline'||j<=k)
     token.part.style.visibility=show?'visible':'hidden'
     token.part.classList.toggle('lit',j===k)
    }
    for(const w of list){
     const show=!level||(single?w===word:kind==='shine'||kind==='outline'||k>=w.start)
     // Visibility retains the measured width across every syllable and seek.
     w.el.style.visibility=show?'visible':'hidden'
     w.el.classList.toggle('lead',w===word)
     if(w.el.dataset.text!=null)w.el.dataset.text=w===word&&level&&k<w.end?w.parts.slice(0,k-w.start+1).join(''):w.text
    }
    if(tiled){
     const echo=level?seq.slice(0,k+1).map(s=>s[1]).join('').trim():lineText
     for(const d of copies.children)d.textContent=echo
    }
    current=word?.el
   }
   if(!level||!point)return
   if(flower)wrap.style.setProperty('--petalAngle',(-11+Math.min(5,t-seq[0][0])*9*level)+'deg')
   const at=seq[k][0],duration=Math.max(.05,(seq[k+1]?.[0]??until)-at)
   const u=Math.min(1,Math.max(0,(t-at)/Math.min(.36/prefs.speed,.8*duration)))
   const tail=(1-u)**3*level
   if(current.classList.contains('hand')||kind==='signature'){
    const elapsed=t-seq[word.start][0]
    const span=(seq[word.end+1]?.[0]??until)-seq[word.start][0]
    const reveal=Math.min(1,Math.max(0,elapsed/Math.max(.06,Math.min(span*.8,.54/prefs.speed))))
    current.style.setProperty('--reveal',(100*reveal)+'%')
   }
   if(kind==='shine'||split)current.style.setProperty('--lift',tail)
   if(kind==='punch'){
    const zoom=Studio.config.noCamera?.32:2.5
    current.style.transform='scale('+(1+tail*zoom)+')'
   }else if(tiled){
    current.style.transform='translateY('+tail*.45+'em) scale('+(1-.24*tail)+')'
   }else if(kind!=='outline'){
    current.style.transform='translateY('+tail*.18+'em)'
   }
   current.style.opacity=1-tail*.68
  }
  return {fit,sample}
 }
 return {palette,mount}
})()
