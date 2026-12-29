// Regenerate the downloadable, offline collection from the same editions as the app.
const fs=require('node:fs'),vm=require('node:vm');
const scripts=['music','repertoire','classics'].map(x=>fs.readFileSync('src/'+x+'.js','utf8')).join('\n');
const collection=vm.runInNewContext(scripts+'\ncheckCollection(classicCollection())');
fs.writeFileSync('Nava-Classics.json',JSON.stringify(collection,null,2));
