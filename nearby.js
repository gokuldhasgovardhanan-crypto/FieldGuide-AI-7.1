function nearby66(host,district='',region=''){
 host.innerHTML=`<div class="switch71"><button type="button" data-by-point aria-pressed="true">Nearby</button><button type="button" data-by-place aria-pressed="false">By district</button></div>
 <section data-point>
 <h3>Nearby healthcare</h3><p class="notice71"><b>Emergency?</b> Call <a href="tel:112">112</a> in India. Do not delay emergency care for this directory. Listings are not verified for referral availability.</p><p>Choose a point in India. Distances start here, even if you selected a different village.</p>
 <div class="grid65"><label>Latitude<input type="number" step="any" min="6" max="38" placeholder="e.g. 11.017" autocomplete="off"></label><label>Longitude<input type="number" step="any" min="68" max="98" placeholder="e.g. 76.956" autocomplete="off"></label></div>
 <div class="controls71"><button type="button" data-gps>Preview GPS location</button><button type="button" data-reset>Clear point</button></div>
 <div class="controls71"><label><span>Radius</span><select aria-label="Search radius" data-radius><option value="5">5 km</option><option value="10">10 km</option><option value="25">25 km</option></select></label><button type="button" data-search class="primary">Search nearby</button></div>
 <p class="quiet71">This search runs on your device. Your point stays out of reports and is not sent to map providers.</p>
 <p role="status" data-message></p><button type="button" data-skip hidden>Online map options ↓</button>
 <section data-results hidden>
 <div class="set71"><h4>Hospitals &amp; clinics</h4><small>Mapped sites · 27 Nov 2026 · ${credit71}</small><p data-mapcount></p><div data-local></div></div>
 <div class="set71"><h4>Public health facilities</h4><small>NIC HealthGIS · Date unknown · Government Open Data License – India</small><p data-niccount></p><div data-public></div></div>
 </section>
 <div class="online71"><h4>Check online · 5 km</h4><p>Only use a public test point. On click, sends the approximate area to overpass-api.de (two decimals); the service may log its request and IP address. Map freshness is not facility availability.</p>
 <button type="button" data-live>Check live map</button><p role="status" data-online></p><div data-list></div><small>${credit71}</small><div class="maps67"></div></div>
 </section>
 <section data-place hidden>
 <h3>Public health facilities</h3><p>Search within a district. Older names and boundaries may appear. Entries are listed without a distance ranking.</p>
 <div class="filters71"><label>State or UT<select data-state></select></label><label>District<select data-district></select></label>
 <label>Facility type<select data-type><option value="">All facilities</option></select></label><label>Name or locality<input data-name type="search" maxlength="90" autocomplete="off" placeholder="Filter this district"></label></div>
 <p role="status" data-count></p><button type="button" data-retry hidden>Retry directory</button><div data-dir></div>
 <small>NIC HealthGIS · Date unknown · Government Open Data License – India</small></section>
 <p class="notice71">Coverage is partial. A facility may appear in both sources. Distances are straight-line estimates to approximate points. Confirm services before travelling.</p>
 <details class="sources71"><summary>Data sources and limits</summary>
 <p>National Informatics Centre, NIC HealthGIS, year unknown. INDIA_HEALTH_FACILITIES_NIC.geojson. India Geodata, undated edition accessed 22/12/2026. Published under <a href="https://www.data.gov.in/government-open-data-license-india" target="_blank" rel="noopener noreferrer">Government Open Data License – India</a>. We cleaned and grouped records. Shared and invalid points are excluded from distance searches. No endorsement implied.</p>
 <p>${credit71}. India Geodata, osm-healthcare-2026-11-27.geojson.zip, accessed 22/12/2026. Approximate points from named site boundaries. <a data-adapt download="mapped71.json">Download adapted ODbL data</a>.</p>
 <a href="${src71}" target="_blank" rel="noopener noreferrer">India Geodata · source files ↗</a>
 <p>Public centre records can predate administrative changes. Neither source establishes that a facility is operating. Map links open external sites. For information only.</p></details>`
 const get=s=>host.querySelector(s),lat=get('[data-point] input'),lon=host.querySelectorAll('[data-point] input')[1],msg=get('[data-message]'),online=get('[data-online]'),list=get('[data-list]'),maps=get('.maps67'),search=get('[data-search]'),gps=get('[data-gps]'),live=get('[data-live]'),rad=get('[data-radius]'),results=get('[data-results]')
 const aPack=document.getElementById('pack-mapped71')
 get('[data-adapt]').href=aPack?'data:application/json;base64,'+aPack.content.textContent:'./mapped71.json'
 const init=browse71(get('[data-place]'),district,region)
 let started=false,seq=0,controller
 function reset(){
  seq++;controller?.abort();list.replaceChildren();maps.replaceChildren();msg.textContent=online.textContent=''
  get('[data-skip]').hidden=true;results.hidden=true;get('[data-local]').replaceChildren();get('[data-public]').replaceChildren()
  search.disabled=live.disabled=gps.disabled=false
 }
 function toggle(byPlace){
  get('[data-point]').hidden=byPlace;get('[data-place]').hidden=!byPlace
  get('[data-by-point]').setAttribute('aria-pressed',String(!byPlace));get('[data-by-place]').setAttribute('aria-pressed',String(byPlace))
  if(byPlace&&!started){started=true;init()}
 }
 get('[data-by-point]').onclick=()=>toggle(false)
 get('[data-by-place]').onclick=()=>toggle(true)
 get('[data-skip]').onclick=()=>{live.focus({preventScroll:true});get('.online71').scrollIntoView({block:'center'})}
 lat.oninput=lon.oninput=rad.onchange=reset
 get('[data-reset]').onclick=()=>{reset();lat.value=lon.value='';lat.focus()}
 gps.onclick=()=>{
  reset();lat.value=lon.value=''
  const t=seq
  const fail=()=>{if(t===seq){live.disabled=search.disabled=gps.disabled=false;msg.textContent='Location unavailable. Enter coordinates or choose By district.'}}
  if(!navigator.geolocation)return fail()
  live.disabled=search.disabled=gps.disabled=true;msg.textContent='Waiting for location permission…'
  navigator.geolocation.getCurrentPosition(({coords:c})=>{
   if(t!==seq||!host.isConnected)return
   live.disabled=search.disabled=gps.disabled=false;lat.value=c.latitude.toFixed(3);lon.value=c.longitude.toFixed(3)
   msg.textContent='Device accuracy about '+Math.round(c.accuracy)+' m. Review the rounded point before searching.'
  },fail,{timeout:12000,maximumAge:0})
 }
 function point(){
  if([lat,lon].some(e=>!e.value||!e.checkValidity()||!Number.isFinite(+e.value))){
   msg.textContent='Enter a valid latitude and longitude in the India coverage area.';return
  }
  const a=lat.value=Number(lat.value).toFixed(3),b=lon.value=Number(lon.value).toFixed(3)
  maps.replaceChildren()
  add71(maps,'p','Google Maps links share this point to three decimals when opened.')
  for(const type of ['Hospitals','Clinics','Pharmacies'])link71(maps,type+' ↗','https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(type+' near '+a+','+b))
  return [+a,+b]
 }
 async function local(){
  const xy=point();if(!xy)return
  const [a,b]=xy,km=+rad.value,t=seq,active=()=>t===seq&&host.isConnected
  get('[data-skip]').hidden=false;results.hidden=false;search.disabled=true;msg.textContent='Checking saved listings…'
  const run=async(id,fn,target,where)=>{
   const box=get(target),count=get(where);box.replaceChildren();count.textContent='Searching…'
   try{
    const rows=await fn(await load71(id),a,b,km,active)
    if(!active())return
    count.textContent=rows.length+' within '+km+' km';cards71(box,rows,4)
    return rows.length
   }catch{
    if(active())count.textContent='This index is unavailable. Reconnect and retry.'
    return null
   }
  }
  const totals=await Promise.all([run('mapped71',mappedNear71,'[data-local]','[data-mapcount]'),run('centres71',publicNear71,'[data-public]','[data-niccount]')])
  if(!active())return
  search.disabled=false
  msg.textContent=totals.every(x=>x===null)?'Indexes unavailable. Try the online map or district contacts.':totals.includes(null)?'Partial results · one index unavailable.':totals.some(Boolean)?'Saved listings · nearest in each source first.':'No saved matches here. Try a wider radius or By district.'
 }
 search.onclick=()=>{reset();return local()}
 live.onclick=async()=>{
  const xy=point();if(!xy||live.disabled)return
  if(results.hidden)local()
  get('.online71').scrollIntoView({block:'center'})
  const [a,b]=xy,t=seq,active=()=>t===seq&&host.isConnected
  list.replaceChildren()
  if(navigator.onLine===false){online.textContent='Offline. Use the saved directory above.';return}
  // The rounded search centre can shift by up to ~790 m. Enlarge the live request and trim locally.
  const query='[out:json][timeout:8];nwr(around:5800,'+a.toFixed(2)+','+b.toFixed(2)+')[amenity~"^(hospital|clinic|pharmacy|doctors|health_post)$"][name];out center 150;'
  const c=controller=new AbortController(),timer=setTimeout(()=>c.abort(),11000)
  live.disabled=gps.disabled=true;online.textContent='Checking OpenStreetMap…'
  try{
   const res=await fetch('https://overpass-api.de/api/interpreter?'+new URLSearchParams({data:query}),{method:'GET',redirect:'error',signal:c.signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'})
   if(!active())return
   if(!res.ok){online.textContent='Live lookup unavailable. '+(res.status===429?'Map service busy. Try later.':'Map service returned HTTP '+res.status+'.')+' Use the saved directory.';return}
   if(+res.headers.get('content-length')>2000000)throw Error()
   const raw=await res.text()
   if(!active())return
   if(raw.length>2000000)throw Error()
   const data=JSON.parse(raw)
   if(data.remark||!Array.isArray(data.elements)||data.elements.length>150)throw Error()
   const hits=[],seen=new Set()
   for(const e of data.elements){
    const {lat:x,lon:y}=e?.center||e||{},tags=e?.tags
    if(!Number.isFinite(x)||!Number.isFinite(y)||Math.abs(x)>90||Math.abs(y)>180||typeof tags?.name!=='string'||!tags.name.trim()||!['hospital','clinic','health_post','pharmacy','doctors'].includes(tags.amenity))continue
    const key=[tags.name,x,y].join('|')
    if(seen.has(key))continue
    seen.add(key);hits.push({name:tags.name.slice(0,110),kind:tags.amenity.replace('_',' '),x,y,km:km71(a,b,x,y)})
   }
   if(data.elements.length&&!hits.length)throw Error()
   const rows=rank71(hits,5)
   online.textContent=(rows.length?'Showing '+Math.min(12,rows.length)+' of '+rows.length+' mapped matches':'No matches returned within 5 km')+' · map queried '+new Date().toLocaleTimeString()+' · up to 150 candidates · operational availability not verified'
   if(rows.length)cards71(list,rows.slice(0,12),12)
  }catch{
   if(active())online.textContent='Live lookup unavailable. '+(c.signal.aborted?'Request timed out. ':'')+'Use the saved directory or map links.'
  }finally{clearTimeout(timer);if(active())live.disabled=gps.disabled=false}
 }
}
