const cache='fg5-health-71a'
const pinned71={"./centres71.json":"sha256-wWYrCVMSDtNOUL8uwXVqM6VSzBvR6E97EF2Xj1BGFFw=","./mapped71.json":"sha256-2CmLGm071Q88FaHntSKBp0sFrYf4WKrHLCHONiBMfkU="}
const files=['./index.html','./locations.bin','./manifest.webmanifest','./mark.svg','./centres71.json','./mapped71.json']
const absolute=name=>new URL(name,self.registration.scope).href
const assets=new Set(files.map(absolute))
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cache)
 await c.addAll(files.map(name=>new Request(absolute(name),{cache:'reload',integrity:pinned71[name]||''})))
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('fg5-health-')&&k!==cache)await caches.delete(k)
 await self.clients.claim()
})()))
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
 return fetch(e.request)
 })())
})
