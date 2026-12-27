const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm');
const s=fs.readFileSync('check.js','utf8'),ctx=vm.createContext({crypto,TextEncoder,TextDecoder});
vm.runInContext(s.slice(0,s.indexOf('const rows='))+s.slice(s.indexOf('const enc9='),s.indexOf('function persist9'))+s.slice(s.indexOf('function csv51'),s.indexOf('function status51')),ctx);
for(const q of ['Third trimester bleeding, antibiotic dose?','Antibiotic dose?','Teesra ANC kab hota hai?','Symptoms of common cold','BP १८०/११०','BP ௧௮௦/௧௧௦']){const a=ctx.answer(q);console.log(q,a.cited_section_ids,a.escalate,a.refused)}
for(const x of ['=abc',' +4','@a','-1','\tfoo'])assert.ok(ctx.csv51(x).startsWith("'"));
assert.equal(ctx.csv51('a"b'),'a""b');
(async()=>{const salt=vm.runInContext('salt9()',ctx),key=await ctx.key9('randomtestpass',salt),a=JSON.parse(await ctx.box9({salt,key},'record')),b=JSON.parse(await ctx.box9({salt,key},'record'));assert.notDeepEqual(a.iv,b.iv);
const read=k=>crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(a.iv)},k,new Uint8Array(a.data));
assert.equal(new TextDecoder().decode(await read(key)),'record');
await assert.rejects(read(await ctx.key9('wrong',salt)));a.data[0]^=1;await assert.rejects(read(key));console.log('CSV and encrypted backup checks passed')})()
for(const [q,id] of [['Third trimester bleeding, antibiotic dose?','ESC-2.1'],['Antibiotic dose?','SCP-1.2'],['Teesra ANC kab hota hai?','ANC-1.2'],['BP १८०/११०','ESC-6.4'],['BP ௧௮௦/௧௧௦','ESC-6.4']]){const a=ctx.answer(q);assert.equal(a.cited_section_ids[0],id);assert.equal(a.escalate,id.startsWith('ESC'));assert.equal(a.refused,id.startsWith('SCP'))}
vm.runInContext(s.slice(s.indexOf('const kb={'),s.indexOf('function card6(')),ctx)
const cold=ctx.exact6('Symptoms of common cold')
console.log('General library match:',cold?.q)
if(!cold){
 vm.runInContext(s.slice(s.indexOf("let lastHealth5="),s.indexOf('function options5'))+s.slice(s.indexOf('function route5('),s.indexOf('function routeQuestion(')),ctx)
 ctx.$=()=>({value:'auto'});ctx.show6=r=>r;ctx.info5=(t,b)=>({q:t})
 const result=ctx.route5('Symptoms of common cold',ctx.answer('Symptoms of common cold'))
 console.log(result.q);assert.match(result.q,/cold/i)
}else assert.match(cold.q,/cold/i)
