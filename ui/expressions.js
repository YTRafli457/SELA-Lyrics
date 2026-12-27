// Local hints, not an audio classifier. Never start capture to animate the logo.
const SelaExpressions=(()=>{
 const faces=['cry','cheer','shout']
 function mood({choice,manual,tag='',title='',genre,energy=0}){
  if(faces.includes(choice))return choice
  if(manual)return ({Ballad:'cry',Pop:'cheer',EDM:'shout',Rock:'shout','Hip-hop':'cheer'})[manual]||''
  const hint=tag+' '+title
  if(/\b(galau|sedih|patah hati|kehilangan|menangis|tangis|terluka|perpisahan|pilu|rindu|putus cinta|sad|tears?|heartbreak|heartbroken|crying|melanchol\w*|broken heart)\b/i.test(hint))return 'cry'
  if(/\b(hardstyle|hardcore|metal|metalcore|dubstep|drum and bass|dnb|rave|headbang\w*|punk|remix|phonk|hard rock|jedag jedug)\b/i.test(hint)||/^\(?9\)?$/.test(tag))return 'shout'
  if(/\b(gembira|senang|bahagia|semangat|happy|joy|party|upbeat|dance|disco|funk|ceria|koplo)\b/i.test(hint))return energy>.82?'shout':'cheer'
  if(/\b(ballad|balada|blues|mellow|emo)\b/i.test(tag)||/^\(?(116|0)\)?$/.test(tag))return 'cry'
  if(energy>.82||genre==='EDM'||genre==='Rock')return 'shout'
  if(energy>.48||genre==='Pop'||genre==='Hip-hop')return 'cheer'
  return ''
 }
 function pick(input,turn,hour){
  const night=hour>=22||hour<5
  if(input.home)return night?'sleep':''
  if(night&&turn%4===0)return 'sleep'
  const face=mood(input)
  if(face&&turn%2===(night?1:0))return face
  return ['wave','peek','wink'][(face?Math.floor(turn/2):turn)%3]
 }
 return {mood,pick}
})()
if(typeof module!=='undefined')module.exports=SelaExpressions
