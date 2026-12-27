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
const dir=fs.mkdtempSync(require('os').tmpdir()+'/fg-joined-'),origin='http://127.0.0.1:18464'
Element.prototype.close=function(){this.open=false}
Element.prototype.showModal=function(){this.open=true}
ctx.setTimeout=(fn,n)=>setTimeout(fn,n).unref()
ctx.fetch=async(path,opts={})=>fetch(origin+path,{...opts,headers:{Origin:origin,...opts.headers}})
;(async()=>{
 let setup
 const {startServer}=await import('./server.mjs')
 const server=startServer({},undefined,18464,{dir,onSetup:code=>setup=code})
 await require('events').once(server,'listening')
 try{
 run(source)
 const password=crypto.randomUUID()
 async function signIn(first){
  await run('signin3()')
  assert.equal(el('modalTitle').textContent,first?'Create first administrator':'Staff sign in')
  el('user3').value='owner'
  el('pass3').value=password
  el('setup62').value=setup
  await el('login3').onsubmit({target:el('login3'),preventDefault(){}})
  assert.equal(el('err3').textContent,'')
  await run('pending9')
  assert.equal(run('staff3.role'),'Administrator')
  assert.equal(run('persistent'),true)
 }
 await signIn(true)
 await run('billing63()')
 assert.match(el('content').innerHTML,/Checkout disabled/)
 run("state.saved=['ANC-1.2'];save()")
 await run('pending9')
 await run("api3('logout')")
 run("staff3=null;vault9=null;state.saved=[]")
 await signIn(false)
 assert.equal(run('state.saved[0]'),'ANC-1.2')
 console.log('PASS client form logic with loopback HTTP, setup, disabled checkout, encrypted save, logout, re-login and restoration')
 }finally{await new Promise(r=>server.close(r));fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})
