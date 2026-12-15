const {test}=require('node:test');
const {readdirSync}=require('node:fs');
const {join}=require('node:path');
const {execFileSync}=require('node:child_process');
test('JavaScript syntax',()=>{function walk(dir){for(const item of readdirSync(dir,{withFileTypes:true})){if(item.name==='node_modules'||item.name.startsWith('.'))continue;const file=join(dir,item.name);if(item.isDirectory())walk(file);else if(item.name.endsWith('.js'))execFileSync(process.execPath,['--check',file],{stdio:'pipe'});}}walk(join(__dirname,'..'));});
