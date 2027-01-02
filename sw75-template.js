const cache='FG_CACHE_NAME'
const pinned71=FG_CACHE_PINS
const files=['./index.html','./locations.bin','./manifest.webmanifest','./mark.svg','./centres71.json','./mapped71.json']
const absolute=name=>new URL(name,self.registration.scope).href
const assets=new Set(files.map(absolute))
async function populate75(){
 const c=await caches.open(cache)
 // Cache.addAll commits the entire integrity-pinned set atomically. Existing active
 // releases are untouched until a complete worker activates.
 await c.addAll(files.map(name=>new Request(absolute(name),{cache:'reload',integrity:pinned71[name]})))
}
self.addEventListener('install',e=>e.waitUntil(populate75()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('fg5-health-')&&k!==cache)await caches.delete(k)
 await self.clients.claim()
})()))
// Repair after eviction of a cached asset, without unregistering or changing staff data.
let repair75
self.addEventListener('message',e=>{
 if(e.data?.type!=='fieldguide-cache-repair'||e.data.cache!==cache||!e.ports?.[0])return
 if(!repair75)repair75=populate75().finally(()=>repair75=null)
 e.waitUntil(repair75.then(()=>e.ports[0].postMessage({ok:true}),()=>e.ports[0].postMessage({ok:false})))
})
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const u=new URL(e.request.url)
 if(u.origin!==location.origin)return
 const url=u.origin+u.pathname
 const key=url===absolute('./')?absolute('./index.html'):url
 if(!assets.has(key))return
 e.respondWith((async()=>{
  const copy=await caches.match(key,{cacheName:cache})
  if(copy)return copy
  // Integrity also applies after incomplete eviction; do not cache APIs or mismatched releases.
  const name=files.find(n=>absolute(n)===key)
  return fetch(new Request(key,{cache:'reload',integrity:pinned71[name]}))
 })())
})
