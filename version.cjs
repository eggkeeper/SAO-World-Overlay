// Une seule incrémentation par changement du contenu livré.
const fs=require('node:fs')
const path=require('node:path')
const hash=require('node:crypto').createHash('sha256')
const assets=fs.readdirSync('public',{recursive:true}).map(f=>'public/'+f.replaceAll('\\','/')).filter(f=>fs.statSync(f).isFile())
for(const file of ['access.js','worker.js','control.html','profiles.html','wrangler.jsonc',...assets.sort()]){
 const bytes=/\.(html|js|css|jsonc)$/.test(file)?fs.readFileSync(file,'utf8').replaceAll('\r\n','\n'):fs.readFileSync(file)
 hash.update(file).update(bytes)
}
const fingerprint=hash.digest('hex')
const previous=fs.existsSync('version.json')?JSON.parse(fs.readFileSync('version.json','utf8')):null
if(previous?.fingerprint!==fingerprint){
 const parts=previous?previous.version.split('.').map(Number):[1,0,-1]
 parts[2]++
 fs.writeFileSync('version.json',JSON.stringify({version:parts.join('.'),fingerprint},null,2)+'\n')
}
console.log('SAO World Overlay v'+JSON.parse(fs.readFileSync('version.json','utf8')).version)
