'use strict'
// Store references to canonical pages only. Do not keep tracking params or media URLs.
const OnlineTracks=(()=>{
 const spotify='spotify',youtube='ytmusic'
 function parse(raw,title=''){
  try{
   if(!raw||raw.length>1600)return null
   const u=new URL(raw)
   if(u.protocol!=='https:'||u.username||u.password||u.port)return null
   const route=u.pathname.split('/').filter(Boolean)
   let provider,url,key,kind
   if(u.hostname==='open.spotify.com'){
    if(/^intl-[a-z]{2,4}$/i.test(route[0]))route.shift()
    if(route.length!==2||!/^(track|playlist|album|show|episode|artist)$/.test(route[0])||!/^[\da-zA-Z]{22}$/.test(route[1]))return null
    provider=spotify;[kind,key]=route;url='https://open.spotify.com/'+kind+'/'+key
   }else{
    provider=youtube
    if(u.hostname==='youtu.be'&&route.length===1)key=route[0]
    else if(['m.youtube.com','youtube.com','music.youtube.com','www.youtube.com'].includes(u.hostname)){
     if(u.pathname==='/watch')key=u.searchParams.get('v')
     else if(u.pathname==='/playlist'){kind='playlist';key=u.searchParams.get('list')}
     else if(/^(shorts|live|embed)$/.test(route[0])&&route.length===2)key=route[1]
    }
    if(!key||!(kind?/^[\w-]{8,100}$/:/^[\w-]{11}$/).test(key))return null
    url='https://music.youtube.com/'+(kind?'playlist?list=':'watch?v=')+key
    kind=kind||'video'
   }
   const artist=provider===youtube?'YouTube Music':'Spotify'
   const label=String(title||'').trim().slice(0,140)
   return {id:['web',provider,kind,key].join(':'),url,provider,kind,artist,title:label||artist+' · '+key.slice(-7)}
  }catch{return null}
 }
 const restore=items=>{
  const map=new Map()
  if(Array.isArray(items))for(const raw of items.slice(0,1200)){
   const item=parse(raw?.url,raw?.title)
   if(item)map.set(item.id,item)
  }
  return map
 }
 function rotate(list,id,by){
  const i=list.indexOf(id),to=i+by
  if(i<0||to<0||to>=list.length)return
  list.splice(i,1);list.splice(to,0,id)
 }
 return {parse,restore,rotate}
})()
if(typeof module!=='undefined')module.exports=OnlineTracks
