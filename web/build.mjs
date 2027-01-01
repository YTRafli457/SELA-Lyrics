import {mkdirSync,copyFileSync,readdirSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
const web=fileURLToPath(new URL('.',import.meta.url))
const ui=resolve(web,'../ui')
const out=resolve(web,'dist')
mkdirSync(join(out,'fonts'),{recursive:true})
for(const name of ['index.html','favorites.js','presets.js','presets.css','favicon-96x96.png','favicon.ico','robots.txt','sitemap.xml','google8f3a356c6d7c7916.html'])copyFileSync(join(web,name),join(out,name))
for(const name of ['design.js','timing.js','lyric-edits.js','lyric-edits.css','mark.svg'])copyFileSync(join(ui,name),join(out,name))
for(const font of readdirSync(join(ui,'fonts'))){
 if(/^(barlow|bebas|bodoni|caveat)/i.test(font)&&/\.(woff|txt)$/.test(font))
  copyFileSync(join(ui,'fonts',font),join(out,'fonts',font))
}
copyFileSync(resolve(web,'../LICENSE'),join(out,'LICENSE.txt'))
