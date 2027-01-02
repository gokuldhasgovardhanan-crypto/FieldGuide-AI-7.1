// Offline readiness must reflect the current release's complete pinned asset set,
// not an unresolved serviceWorker.ready promise or an old active registration.
const cache75Name='fg5-health-71a'
const cache75Assets=['index.html','locations.bin','manifest.webmanifest','mark.svg','centres71.json','mapped71.json']
let cache75Registration=null,cache75Busy=false,cache75Failed=false,cache75Timer
const cache75Seen=new WeakSet()
function cache75Status(text,retry=false){
 cacheStatus51(text)
 const button=$('cacheRetry75');if(button){button.hidden=!retry;button.disabled=cache75Busy}
}
async function cache75Complete(){
 try{
  if(!(await caches.keys()).includes(cache75Name))return false
  const c=await caches.open(cache75Name)
  const copies=await Promise.all(cache75Assets.map(n=>c.match(new URL(n,location.href).href)))
  return copies.every(r=>r?.ok)
 }catch{return false}
}
function cache75Watch(worker){
 if(!worker||cache75Seen.has(worker))return
 cache75Seen.add(worker)
 worker.addEventListener('statechange',()=>{
  if(worker.state==='redundant'){cache75Failed=true;cache75Status('Offline copy interrupted · Retry when connected',true)}
  cache75Inspect()
 })
}
async function cache75Inspect(){
 const r=cache75Registration
 if(!r)return
 clearTimeout(cache75Timer)
 cache75Watch(r.installing);cache75Watch(r.waiting);cache75Watch(r.active)
 if(r.installing){cache75Status('Preparing offline copy · Keep app open');return}
 if(r.waiting){cache75Status('Offline update ready · Close other app tabs and reopen');return}
 // The pinned set is complete only after installation, and active worker selection
 // must not be confused with the previous release.
 if(await cache75Complete()&&r.active?.state==='activated'&&navigator.serviceWorker.controller){
  cache75Failed=false;cache75Status('Offline copy ready');return
 }
 if(r.active&&r.active.state!=='activated'){cache75Status('Activating offline copy · Keep app open');cache75Timer=setTimeout(cache75Inspect,1500);return}
 cache75Failed=true
 cache75Status(navigator.onLine?'Offline copy incomplete · Retry installation':'Offline copy interrupted · Connect then retry',true)
}
async function cache75Start(retry=false){
 if(cache75Busy)return
 cache75Busy=true
 cache75Status('Checking offline copy…')
 try{
  const r=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
  if(cache75Registration!==r){cache75Registration=r;r.addEventListener('updatefound',()=>{cache75Failed=false;cache75Inspect()})}
  if(retry&&navigator.onLine&&!r.installing&&!r.waiting){
   try{await r.update()}catch{}
   if(!r.installing&&!r.waiting&&r.active&&!(await cache75Complete())){
    const channel=new MessageChannel()
    const result=new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Repair pending')),120000);channel.port1.onmessage=e=>{clearTimeout(timeout);resolve(e.data)}})
    r.active.postMessage({type:'fieldguide-cache-repair',cache:cache75Name},[channel.port2])
    await result
   }
  }
  await cache75Inspect()
 }catch{
  cache75Failed=true;cache75Status('Offline copy unavailable · Retry when connected',true)
 }finally{
  cache75Busy=false
  const button=$('cacheRetry75');if(button)button.disabled=false
 }
}
if('serviceWorker' in navigator&&location.protocol!=='file:'&&'caches' in globalThis){
 const button=$('cacheRetry75');if(button)button.onclick=()=>cache75Start(true)
 navigator.serviceWorker.addEventListener('controllerchange',()=>cache75Inspect())
 window.addEventListener('online',()=>{if(cache75Failed)cache75Start(true)})
 window.addEventListener('offline',()=>{if(cache75Registration?.installing)cache75Status('Offline copy interrupted · Reconnect to finish',true)})
 cache75Start()
}else cache75Status(location.protocol==='file:'?'Local file':'No offline cache')
