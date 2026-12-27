const assert=require('node:assert/strict')
const {parse,restore,rotate}=require('../assets/online.js')
const song=parse('https://youtu.be/abcdefghijk?si=share')
assert.equal(song.url,'https://music.youtube.com/watch?v=abcdefghijk')
for(const link of ['https://www.youtube.com/watch?v=abcdefghijk&list=abc','https://m.youtube.com/watch?v=abcdefghijk','https://youtube.com/shorts/abcdefghijk','https://music.youtube.com/watch?v=abcdefghijk']){
 assert.deepEqual(parse(link),song)
}
const sp=parse('https://open.spotify.com/intl-id/track/1234567890123456789012?si=foo','Judul')
assert.equal(sp.url,'https://open.spotify.com/track/1234567890123456789012')
assert.equal(parse('https://music.youtube.com/playlist?list=PL01234567890').kind,'playlist')
for(const bad of ['https://music.youtube.com.evil.org/watch?v=abcdefghijk','http://youtu.be/abcdefghijk','https://youtu.be/%3Cscript%3E','https://youtube.com/watch?v=abc','https://user@youtu.be/abcdefghijk','https://open.spotify.com/album/a','javascript:alert(1)'])assert.equal(parse(bad),null)
assert.equal(restore([song,null,sp,{id:'fake',url:song.url}]).size,2)
const order=['local',song.id,sp.id];rotate(order,sp.id,-1);assert.deepEqual(order,['local',sp.id,song.id])
console.log('Provider links, canonical IDs, duplicate imports and playlist order passed')
