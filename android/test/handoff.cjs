const assert=require('node:assert/strict')
const {begin,observe,services}=require('../assets/handoff.js')
let cases=0
function expect(request,data,at,want,env={}){
 assert.equal(observe(request,data,env,at),want)
 cases++
}
for(const provider of ['spotify','ytmusic']){
 const active={app:services[provider],title:'Nada',artist:'Uji',playing:true,position:123,reportedPosition:123}
 const other={...active,app:services[provider==='spotify'?'ytmusic':'spotify']}
 const start=(old=null)=>begin(provider,'session',old,'Nada',0)
 expect(start(),null,2000,'waiting')
 expect(start(),null,8000,'absent')
 expect(start(),null,1000,'missing',{installed:false})
 expect(start(),null,1000,'access',{mode:'session',access:false})
 expect(start(),null,12000,'limited',{mode:'broadcast'})
 expect(start(),null,500,'error',{state:'error'})
 expect(start(),null,1000,'offline',{network:'offline'})
 expect(start(),other,10000,'absent')
 expect(start(),null,9000,'stalled',{state:'buffering'})
 expect(start(),{...active,buffering:true},100,'buffering')
 expect(start(),{...active,playing:false},2000,'paused')
 expect(start(active),{...active,position:9999,generation:4},3000,'unchanged')
 expect(start(),{...active,reportedPosition:-1},3000,'unknown')
 const task=start()
 expect(task,active,0,'checking')
 expect(task,{...active,position:9999},9000,'stationary') // Only the lyric clock moved
 expect(task,{...active,reportedPosition:1000},9500,'progress')
 expect(task,{...active,reportedPosition:1000},18000,'stationary')
 expect(task,{...active,buffering:true},21000,'buffering')
 expect(task,{...active,buffering:true},29000,'stalled')
 const next=start(active)
 expect(next,{...active,title:'Berikutnya'},200,'checking')
 expect(next,{...active,title:'Berikutnya',reportedPosition:1198},1100,'progress')
}
expect(begin('spotify','link',null,'https://open.spotify.com/track/1234567890123456789012',0),
 {app:services.spotify,playing:true,trackId:'other'},1000,'different')
console.log(cases+' handoff checks passed for Spotify / YouTube Music')
