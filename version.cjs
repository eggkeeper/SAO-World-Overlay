// Une seule incrémentation par changement du contenu livré.
const fs=require('node:fs')
function next(version,level='patch'){
 const [major,minor,patch]=version.split('.').map(Number)
 if(level==='major')return (major+1)+'.0.0'
 if(level==='minor')return major+'.'+(minor+1)+'.0'
 if(level==='patch')return major+'.'+minor+'.'+(patch+1)
 throw Error('Niveau attendu : patch, minor ou major')
}
module.exports=next
if(require.main===module){
const hash=require('node:crypto').createHash('sha256')
const assets=fs.readdirSync('public',{recursive:true}).map(f=>'public/'+f.replaceAll('\\','/')).filter(f=>fs.statSync(f).isFile())
for(const file of ['access.js','worker.js','kingsduels.js','control.html','profiles.html','wrangler.jsonc',...assets.sort()]){
 const bytes=/\.(html|js|css|jsonc)$/.test(file)?fs.readFileSync(file,'utf8').replaceAll('\r\n','\n'):fs.readFileSync(file)
 hash.update(file).update(bytes)
}
const fingerprint=hash.digest('hex')
const previous=fs.existsSync('version.json')?JSON.parse(fs.readFileSync('version.json','utf8')):null
if(previous?.fingerprint!==fingerprint){
 const version=previous?next(previous.version,process.argv[2]):'3.1.0'
 fs.writeFileSync('version.json',JSON.stringify({version,fingerprint},null,2)+'\n')
}
console.log('SAO World Overlay v'+JSON.parse(fs.readFileSync('version.json','utf8')).version)

}
