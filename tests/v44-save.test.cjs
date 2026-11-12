const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const app=fs.readFileSync(require.resolve('../web/app.js'),'utf8'),read=app.match(/function read\(\).*\n/)[0];
test('corrupt or non-object preferences do not prevent game startup',()=>{for(const value of ['null','[]','42','false','"text"','{broken'])assert.equal(JSON.stringify(vm.runInNewContext(read+'read()',{key:'save',localStorage:{getItem:()=>value}})),'{}');});
test('valid existing preferences remain available',()=>{assert.equal(vm.runInNewContext(read+'read().level',{key:'save',localStorage:{getItem:()=>'{"level":176}'}}),176);});
