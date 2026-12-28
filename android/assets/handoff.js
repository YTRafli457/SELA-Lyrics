'use strict'
// A successfully dispatched Android intent is only a request. Use the service's
// reported clock for acknowledgement, never the interpolated lyric timer alone.
const Handoff=(()=>{
 const services={spotify:'com.spotify.music',ytmusic:'com.google.android.apps.youtube.music'}
 const identity=s=>JSON.stringify([s?.app,s?.trackId,s?.title,s?.artist])
 const begin=(provider,route,previous,term,now)=>{
  const pkg=services[provider]
  const linkId=provider==='spotify'?term.match(/^https:\/\/open\.spotify\.com\/(?:intl-[\w]+\/)?track\/([a-zA-Z0-9]{22})(?:[?#/]|$)/)?.[1]:''
  return {pkg,provider,route,start:now,old:previous?.app===pkg&&previous.playing?identity(previous):null,
   first:null,confirmed:false,linkId,term}
 }
 const observe=(request,s,env,now)=>{
  const elapsed=now-request.start
  const late=elapsed>=8000
  const same=s?.app===request.pkg&&!s.localId
  const buffering=same?s.buffering:env.state==='buffering'
  if(!buffering)request.bufferSince=null
  if(!same||!s.playing||s.buffering){
   request.first=null
   if(!same&&env.installed===false)return 'missing'
   if(env.state==='error')return 'error'
   if(buffering){
    if(request.bufferSince==null)request.bufferSince=request.confirmed?now:request.start
    return now-request.bufferSince>=8000?'stalled':'buffering'
   }
   if(same&&!s.playing||env.state==='paused')return 'paused'
   if(env.mode==='session'&&env.access===false)return 'access'
   if(env.mode==='broadcast'&&!same)return 'limited'
   if(request.route==='web')return 'web'
   if(env.state==='playing')return 'unavailable'
   if(env.network==='offline')return 'offline'
   if(request.route==='search'||request.route==='app')return late?'absent':'choose'
   return late?'absent':'waiting'
  }
  if(request.linkId&&s.trackId&&request.linkId!==s.trackId)return 'different'
  const key=identity(s)
  if(request.old===key&&!request.confirmed)return 'unchanged'
  const position=s.reportedPosition??s.position
  if(!(position>=0))return 'unknown'
  if(!request.first||request.first.key!==key||position<request.first.position){
   request.first={key,position,at:now}
   return 'checking'
  }
  if(position-request.first.position>=150){
   request.confirmed=true
   request.first={key,position,at:now}
   return 'progress'
  }
  if(now-request.first.at>=8000)return 'stationary'
  return request.confirmed?'progress':'checking'
 }
 return {services,begin,observe}
})()
if(typeof module==='object')module.exports=Handoff
