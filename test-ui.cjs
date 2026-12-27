const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
const source=fs.readFileSync('check.js','utf8')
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
const ask=(q,expect)=>{
 el('query').value=q
 run('show()')
 const result=[el('response').innerHTML,el('info').textContent,run('conversation.at(-1)?.content')].join(' ').replace(/<[^>]*>/g,' ').trim()
 console.log(q,'→',result.slice(0,86))
 assert.match(result,expect)
}
ask('What is the capital of India?',/New Delhi/)
ask('What is photosynthesis?',/light energy/)
ask('What is 27 multiplied by 14?',/378/)
ask('27 * 14',/378/)
ask('Why is the sky blue?',/scatter/)
ask('What about sunset?',/Near sunset/)
ask('What is diabetes?',/insulin/)
ask('What are its symptoms?',/thirst/i)
ask('What are the symptoms of diabetes?',/thirst/i)
ask('What is artificial intelligence?',/patterns/)
ask('Third trimester bleeding, antibiotic dose?',/ESC-2.1/)
ask('Antibiotic dose?',/SCP-1.2/)
ask('Teesra ANC kab hota hai?',/ANC-1.2/)
ask('Symptoms of common cold',/sneezing/)
ask('Why does the sky look blue?',/scatter/)
ask('Explain photosyntesis in simple words',/light energy/)
ask('What is a Python variable?',/score = 3/)
ask('What is 20 percent of 450?',/90/)
ask('५ गुणा ७',/35/)
ask('௪ பெருக்கல் ௩',/12/)
ask('Divide 9 by 0',/undefined/)
ask('23 plus 19',/42/)
ask('0.1 + 0.2',/0\.3/)
ask('What is the future price of gold?',/No verified match/)
el('scope6').value='protocol'
ask('Why is the sky blue?',/SCP-1.2/)
el('scope6').value='auto'
run("config60={local:true,online:true}")
ask('How does gravity work?',/optional model/)
ask('Why is the sky blue?',/scatter/)
run('resetAI()')
assert.equal(run('last60'),null)
assert.equal(run('subject60("diabetes medication")'),undefined)
assert.equal(run('calculate("5 mg plus 2 mg")'),undefined)
assert.equal(run('calculate("5 % 2")'),undefined)
assert.equal(run('calculate("multiply 16 by 4")'),'64')
assert.equal(run('calculate("subtract 3 from 7")'),'4')
assert.equal(run('calculate("0 divided by 3")'),'0')
assert.equal(run('calculate("4 divided by -2")'),'-2')
assert.equal(run('kb.records.length'),327)
assert.equal(run('docs6.length'),1008)
assert.equal(run('Object.keys(sections).length'),107)
console.log('PASS bundled routes on simulated DOM, context reset, calculator boundaries and library counts')
assert.equal(run("eligible60('What is my phone number in Python?')"),false)
assert.equal(run("eligible60('Explain the history of programming')"),true)
el('scope6').value='auto'
run("config60={local:false,online:false};engine6='chrome'")
ctx.LanguageModel={create:async()=>({prompt:async()=> 'Synthetic tutor output',destroy(){}})}
ask('Explain the history of programming',/No verified match/)
const fallback=el('response').children.at(-1)
assert.equal(fallback.children[0].textContent,'Try device AI')
;(async()=>{
 await fallback.children[0].onclick()
 assert.match(fallback.children[1].textContent,/Synthetic tutor output/)
 run("engine6=null;config60={local:false,online:true}")
 ask('Why is the sky blue?',/scatter/)
 const panel=el('response').children.at(-1)
 const cloud=panel.children[0].children.find(x=>x.textContent==='Explain online')
 ctx.location.protocol='http:';let sent=0
 ctx.confirm=()=>false
 ctx.fetch=async(url,opt)=>{sent++;assert.equal(url,'/lesson');assert.deepEqual(JSON.parse(opt.body),{id:'FG-320',mode:'online',language:'en'});return {ok:false}}
 await cloud.onclick();assert.equal(sent,0)
 ctx.confirm=()=>true;await cloud.onclick();assert.equal(sent,1)
 assert.match(panel.children.at(-1).textContent,/unavailable/)
 assert.match(el('response').innerHTML,/scatter/)
 console.log('PASS simulated browser language model, cloud consent and failed provider fallback')
})().catch(e=>{console.error(e);process.exitCode=1})
setImmediate(async()=>{
 try{
 const button=el('device60')
 let freed=false,started=false
 ctx.window.LanguageModel=ctx.LanguageModel={availability:async()=>started?'available':'downloadable',create:async()=>{started=true;return {prompt:async()=>'ready',destroy(){freed=true}}}}
 await run('setupDevice60()')
 assert.equal(button.textContent,'Set up device AI')
 ctx.confirm=()=>false;await button.onclick();assert.equal(started,false)
 ctx.confirm=()=>true;await button.onclick();assert.equal(freed,true);assert.match(button.textContent,/active/)
 console.log('PASS simulated device setup consent, model probe and cleanup')
 }catch(e){console.error(e);process.exitCode=1}
})
el('qSearch').value='synthetic-search'
el('qSearch').oninput()
assert.equal(el('clear61').hidden,false)
el('clear61').onclick()
assert.equal(el('qSearch').value,'')
assert.equal(el('clear61').hidden,true)
assert.equal(run('queueMode'),'All')
console.log('PASS visit search and clearing queue filters')
