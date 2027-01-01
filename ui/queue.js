// Pure queue rules. No DOM, native calls, storage, or network activity.
const SelaQueue = (() => {
 const stem = file => file.name.replace(/\.[^.]+$/, '')
 const normalize = str => str.normalize('NFKC').toLowerCase().trim()
 const folder = f => (f.webkitRelativePath || '').split('/').slice(0,-1).join('/')
 function pair(files) {
  const lyrics = files.filter(f => /\.lrc$/i.test(f.name))
  const audio = files.filter(f => /^audio\//i.test(f.type) || /\.(mp3|m4a|flac|wav|ogg|opus|aac|weba|webm)$/i.test(f.name))
  const candidates = new Map()
  const scoped = (f,base) => JSON.stringify([folder(f),normalize(base)])
  for (const f of lyrics) {
   const k = scoped(f,stem(f))
   candidates.set(k, candidates.has(k) ? null : f)
  }
  const shorts = audio.map(f => scoped(f,stem(f).split(' - ').slice(1).join(' - ')))
  const counts = new Map()
  for (const k of shorts) counts.set(k,(counts.get(k)||0)+1)
  const used = new Set()
  const entries = audio.map((file,i)=>{
   const name=stem(file), parts=name.split(' - '), artist=parts.length>1?parts.shift():''
   let lrc = candidates.get(scoped(file,name))
   if (!lrc && artist && counts.get(shorts[i])===1) lrc=candidates.get(shorts[i])
   if (audio.length===1 && lyrics.length===1 && files.length===2) lrc=lyrics[0]
   if (lrc) used.add(lrc)
   const id=JSON.stringify(['file',file.name,file.size,file.lastModified,folder(file)])
   return {id,title:parts.join(' - ')||file.name,artist,file,lrc}
  })
  return {entries,ignored:files.length-audio.length-used.size}
 }
 function fromCommons(song) {
  if (!song || !/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\//.test(song.url) ||
      ![song.file,song.artist,song.title].every(v=>typeof v==='string')) return null
  return {id:'commons:'+song.file,title:song.title,artist:song.artist,song}
 }
 class Queue {
  constructor(random=Math.random) {
   this.random=random
   this.repeat=0 // Off, all, one.
   this.shuffle=false
   this.replace([],null)
  }
  replace(items,current) {
   this.ids=[...new Set(items)]
   this.current=this.ids.includes(current)?current:null
   this.history=[];this.forward=[];this.refill()
  }
  refill() { this.bag=this.ids.filter(id=>id!==this.current) }
  toggle() { this.shuffle=!this.shuffle;this.history=[];this.forward=[];this.refill() }
  add(id) {
   if (this.ids.includes(id)) return false
   this.ids.push(id);this.bag.push(id);return true
  }
  remove(id) {
   if (id===this.current) return false
   for (const k of ['ids','bag','history','forward']) this[k]=this[k].filter(item=>item!==id)
   return true
  }
  move(id,delta) {
   const a=this.ids.indexOf(id), b=a+delta
   if (a<0||b<0||b>=this.ids.length) return
   this.ids.splice(a,1);this.ids.splice(b,0,id)
  }
  choose(id) {
   if(!this.ids.includes(id))return null
   if (this.current && this.current!==id) this.remember()
   this.current=id;this.forward=[];this.bag=this.bag.filter(v=>v!==id)
   return id
  }
  remember(){this.history.push(this.current);if(this.history.length>500)this.history.shift()}
  step(delta,ended=false) {
   if (!this.ids.length) return null
   if (ended && this.repeat===2 && this.current) return this.current
   if (!this.current) return this.choose(this.ids[0])
   if (this.shuffle) {
    if (delta<0) {
     if (!this.history.length) return this.current
     this.forward.push(this.current)
     return this.current=this.history.pop()
    }
    if (this.forward.length) {this.remember();return this.current=this.forward.pop()}
    if (!this.bag.length) {
     if (ended && this.repeat!==1) return null
     this.refill()
    }
    return this.choose(this.bag.length?this.bag[Math.floor(this.random()*this.bag.length)]:this.current)
   }
   const n=this.ids.length, i=this.ids.indexOf(this.current)+delta
   if (ended && i>=n && this.repeat!==1) return null
   return this.choose(this.ids[(i+n)%n])
  }
 }
 return {pair,fromCommons,Queue}
})()
if(typeof module==='object')module.exports=SelaQueue
