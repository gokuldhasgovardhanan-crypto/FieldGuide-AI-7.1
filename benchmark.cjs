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
const inputs=['Why is the sky blue?','Third trimester bleeding, antibiotic dose?','What is diabetes?','What are its symptoms?','27 multiplied by 14','Antibiotic dose?','Symptoms of common cold','Explain photosyntesis','What is the capital of India?','Teesra ANC kab hota hai?']
const times=[]
for(let i=0;i<220;i++){
 el('query').value=inputs[i%inputs.length]
 const t=performance.now()
 ctx.show()
 if(i>=20)times.push(performance.now()-t)
}
times.sort((a,b)=>a-b)
console.log('Node '+process.version+', '+process.platform+' '+process.arch+', '+require('os').cpus()[0].model)
console.log('Simulated DOM; 10 prompts, 20 warm-ups, 200 synchronous show() calls. No browser paint, network or generation.')
console.log('Median '+times[99].toFixed(3)+' ms, p95 '+times[189].toFixed(3)+' ms.')
console.log('HTML bytes '+fs.statSync('prod/index.html').size+'; directory bytes '+fs.statSync('prod/locations.bin').size)
