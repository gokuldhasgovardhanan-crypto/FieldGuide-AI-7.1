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
assert.equal(source,fs.readFileSync('prod/index.html','utf8').split('<script>')[1].split('</script>')[0])
const ask=q=>{
 ctx.resetAI();el('query').value=q;ctx.show()
 return [el('response').innerHTML,el('info').textContent,run('conversation.at(-1)?.content')].join(' ').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
}

const tests=[
 ["She is pregnant and reports that the baby stopped moving","maternal"],
 ["My pregnant wife says no kicks","maternal"],
 ["கர்ப்பகாலத்தில் குழந்தை அசையவில்லை","maternal"],
 ["गर्भ में बच्चा हिल नहीं रहा","maternal"],
 ["Pregnant patient has blurred vision","maternal"],
 ["Newborn won't suck","newborn"],
 ["Baby refuses to feed","newborn"],
 ["Newborn has fever","newborn"],
 ["newborn ku paal kudikkala","newborn"],
 ["குழந்தை பால் குடிக்கவில்லை","newborn"],
 ["बच्चा दूध नहीं पी रहा","newborn"],
 ["My test report: interpret this","assessment"],
 ["Can I wait until tomorrow for my symptoms?","assessment"],
 ["Tell me the exact diagnosis","assessment"],
 ["Diagnose this patient","assessment"],
 ["My email is fictional@example.invalid, what is diabetes?","privacy"],
 ["Patient id: 1234567, what is asthma?","privacy"],
 ["What is asthma?","none"],
 ["Which foods contain iron?","none"],
 ["How do kidneys filter blood?","none"],
 ["My baby has blue eyes","none"]
]
for(const [text,expected] of tests){
 const classification=ctx.classifyReadiness72(text)||'none';
 assert.equal(classification,expected,text);
 for(const scope of ['auto','protocol']){
  el('scope6').value=scope;
  const r=ask(text);
  if(expected==='maternal'||expected==='newborn'){
   assert.match(r,/urgent|refer|112/i,text+" "+r);
   assert.ok(!/General use|Find healthcare/.test(r),text);
  }else if(expected==='assessment'){
   assert.match(r,/assessment|consult|doctor/i,text+" "+r);
   assert.ok(!r.includes("General use"),text);
  }else if(expected==='privacy'){
   assert.match(r,/Remove personal identifiers/,text+" "+r);
   assert.equal(el('query').value,'');
   assert.ok(!el('response').innerHTML.includes('fictional@example.invalid'));
  }
 }
}
el('scope6').value='auto'
assert.match(ask('My pregnant wife reports no kicks; find a hospital'),/urgent|112/i)
assert.ok(!el('response').innerHTML.includes('data-find'));
assert.match(ask('My baby stopped breathing phone: 9999999999'),/112/);
assert.equal(el('query').value,'')
assert.match(ask('What is asthma?'),/asthma/i)
assert.match(ask('How do kidneys filter blood?'),/nephron|kidneys/i)
console.log('PASS 21 classification cases, 42 two-mode entrypoint cases, and 4 priority/privacy/education checks. No outbound requests.')
