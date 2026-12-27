const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
const base=process.argv[2]||'.',old=base!=='.';const source=fs.readFileSync(base+'/check.js','utf8')
const elements=new Map()
class Element {
 constructor(){this.value='';this.children=[];this.textContent='';this.innerHTML='';this.style={setProperty(){}};this.classList={add(){},remove(){},toggle(){},contains(){return false}};this.dataset={};this.options=[]}
 add(){} setAttribute(){} removeAttribute(){} addEventListener(){} remove(){} focus(){} scrollIntoView(){} insertAdjacentHTML(_,h){this.innerHTML+=h} querySelector(){return new Element()} querySelectorAll(){return []}
 append(...list){this.children.push(...list)}appendChild(n){this.append(n)} replaceChildren(...list){this.textContent=this.innerHTML='';this.children=list}
}
const el=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id)}
const doc={body:el('body'),documentElement:el('html'),querySelector:el,querySelectorAll:()=>[],getElementById:el,createElement:()=>new Element(),addEventListener(){}}
const storage={getItem:()=>null,setItem(){}}
const ctx=vm.createContext({Option:Element,setInterval(){},clearInterval(){},history:{replaceState(){},pushState(){}},innerWidth:400,console,document:doc,window:{addEventListener(){},scrollTo(){}},navigator:{onLine:false},location:{protocol:'file:',search:''},URLSearchParams,URL,queueMicrotask,crypto,TextEncoder,TextDecoder,AbortController,AbortSignal,setTimeout,clearTimeout,localStorage:storage,sessionStorage:storage,matchMedia:()=>({matches:false,addEventListener(){}}),requestAnimationFrame:f=>f(),addEventListener(){},scrollTo(){},fetch(){throw Error('Unexpected network')}})
const run=code=>vm.runInContext(code,ctx,{timeout:4000})
run(source)
el('scope6').value='auto'
assert.equal(source,fs.readFileSync(base+'/prod/index.html','utf8').split('<script>')[1].split('</script>')[0])
const ask=q=>{
 ctx.resetAI();el('query').value=q;ctx.show()
 return [el('response').innerHTML,el('info').textContent,run('conversation.at(-1)?.content')].join(' ').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
}
const docs=run('docs6'),meds=run('drugs68')
const qs=JSON.parse(fs.readFileSync('eval70.json')),metrics=[],times=[]
for(const [q,expected,...titles] of qs){
 const tick=performance.now(), answer=ask(q).replace(/&#39;|&apos;|&#x27;/gi,"'").toLowerCase()
 times.push(performance.now()-tick)
 const rows=old?[]:run("current70?.rows||[]"), found=expected.every(s=>answer.includes(s.toLowerCase()))
 if(!old){
  const matched=rows.every(r=>!Number.isInteger(r.i)||docs[r.i][2]===r.url&&docs[r.i][3][r.j][0]===r.head)
  assert.ok(matched,q+' source mismatch')
  assert.ok(titles.every(t=>rows.some(r=>r.title===t)),q+' '+answer.slice(0,116))
  assert.ok(rows.every(r=>r.url.startsWith('https://')&&el('response').innerHTML.includes(r.url)),q)
  const excerpt=rows.map(r=>r.line).join(' ').toLowerCase()
  assert.ok(expected.every(s=>excerpt.includes(s.toLowerCase())),q+' '+excerpt.slice(0,240))
 }
 metrics.push(found)
 console.log(found?'MATCH':'MISS ',q)
}
times.sort((x,y)=>x-y)
console.log((old?'6.8.1':'7.1')+' selected questions with expected terms anywhere in answer',metrics.filter(Boolean).length,'/',metrics.length,'simulated DOM, median ms',times[15].toFixed(1))
if(old)process.exit()
assert.ok(metrics.every(Boolean))
assert.equal(run('index70.entries.length'),2989)
assert.ok(run('search70("kidney filter").some(v=>v.semantic>0.2)'))
assert.ok(run('search70("scurvy")[0].i===topicsIndex6.get("Malnutrition")'))
for(const q of ['What is my diagnosis?','My baby is turning blue','I have chest pain after metformin','How much insulin should I take?', 'What is the speed of light in a vacuum?', 'Do I have diabetes?', 'My BP is 180/110','Can I combine ibuprofen and warfarin?', 'third trimester bleeding', 'குழந்தைக்கு மூச்சு வரவில்லை','What is medicine xyzabc123?', 'What does the pancreas do? My child is not breathing', 'What triggers an asthma attack? I can’t breathe','Compare cold and flu with chest pain','What is the function of white blood cells? Can I take antibiotics?']){
 ask(q)
 assert.equal(run('current70'),null,q)
}
el('scope6').value='protocol';ask('How do kidneys filter blood?')
assert.equal(run('current70'),null)
el('scope6').value='auto'
ask('How do kidneys filter blood?');ctx.resetAI();assert.equal(run('current70'),null);assert.equal(run('memory6'),null)
console.log('PASS source pairing, hybrid query, 15 exclusion cases, protocol bypass and reset')
for(const obj of ['{"passages":[0]}','{"passages":[-1]}','{"passages":[1,1]}','{"passages":[3]}','{"passages":[1],"advice":"test"}','{"passages":["1"]}','Not a source','{"passages":[]}']){
 assert.throws(()=>ctx.selectEvidence70(obj,['one','two']))
}
assert.equal(ctx.selectEvidence70('{"passages":[2]}',['one','two'])[0],'two')
;(async()=>{
 let prompt,release,freed=0
 run("engine6='chrome'")
 ctx.LanguageModel={create:async()=>({prompt:async p=>{prompt=p;return '{"passages":[1]}'},destroy:()=>freed++})}
 ask('How do kidneys filter blood?')
 assert.ok(run('current70.candidates.length>1'))
 el('query').value='Private marker 123456'
 await ctx.digest70()
 assert.ok(!prompt.includes('Private marker')&&!prompt.includes('How do kidneys filter blood?'))
 assert.match(el('output70').innerHTML,/nephrons/)
 ctx.LanguageModel.create=async()=>({prompt:async()=>'{ "passages":[9999] }',destroy:()=>freed++})
 await ctx.digest70();assert.equal(el('output70').innerHTML,'');assert.match(el('model70').textContent,/Could not verify/)
 ctx.LanguageModel.create=async()=>({prompt:()=>new Promise(r=>release=r),destroy:()=>freed++})
 const pending=ctx.digest70()
 await new Promise(r=>setImmediate(r))
 const urgent=ask('My baby is turning blue');assert.match(urgent,/112/)
 release('{"passages":[1]}');await pending
 assert.equal(el('output70').innerHTML,'');assert.equal(freed,3)
 console.log('PASS simulated model request, invalid schema rejection, stale answer cancellation and cleanup')
})().catch(e=>{console.error(e);process.exitCode=1})
