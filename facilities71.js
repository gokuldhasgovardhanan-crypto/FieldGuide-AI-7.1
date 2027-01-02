// Two independent, version-pinned sources. Never send names or the search point to the index host.
const meta71=FACILITY_META_71,loaded71=new Map(),districtCache71=new Map()
const facilityTypes71=['District hospital','Taluk hospital','Community health centre','Primary health centre','Sub-centre']
const src71='https://yashveeeeeeer.github.io/india-geodata/datasets/healthcare-facilities/'
const credit71='<a target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> · Geofabrik · <a target="_blank" rel="noopener noreferrer" href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0</a>'
function load71(id){
 if(loaded71.has(id))return loaded71.get(id)
 const request=(async()=>{
  const fallback=document.getElementById('pack-'+id)
  const bytes=fallback?Uint8Array.from(atob(fallback.content.textContent),x=>x.charCodeAt(0)):await (async()=>{
   const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),12000)
   try{
    const res=await fetch('./'+id+'.json',{signal:ac.signal,credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'})
    if(!res.ok)throw Error('Directory unavailable')
    return new Uint8Array(await res.arrayBuffer())
   }finally{clearTimeout(timer)}
  })()
  const h=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')
  if(bytes.length!==meta71[id].size||h!==meta71[id].sha)throw Error('Index mismatch')
  return JSON.parse(new TextDecoder().decode(bytes))
 })().catch(err=>{loaded71.delete(id);throw err})
 loaded71.set(id,request);return request
}
async function district71(db,i){
 if(districtCache71.has(i))return districtCache71.get(i)
 const buf=Uint8Array.from(atob(db.blocks[i]),x=>x.charCodeAt(0))
 const rows=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
 if(districtCache71.size>=8)districtCache71.delete(districtCache71.keys().next().value)
 districtCache71.set(i,rows)
 return rows
}
function km71(a,b,x,y){
 const r=Math.PI/180
 const h=Math.sin((x-a)*r/2)**2+Math.cos(x*r)*Math.cos(a*r)*Math.sin((y-b)*r/2)**2
 return 12742*Math.asin(Math.sqrt(Math.min(1,h)))
}
function rank71(items,radius){
 return items.filter(r=>Number.isFinite(r.km)&&r.km<=radius).sort((a,b)=>a.km-b.km||a.name.localeCompare(b.name))
}
function mappedNear71(db,a,b,radius){
 const hits=[]
 for(const [name,k,p,q] of db.rows){
  const x=p/10000,y=q/10000
  if(Math.abs(a-x)>.26||Math.abs(b-y)>.36)continue
  hits.push({name,kind:k?'Clinic':'Hospital',x,y,km:km71(a,b,x,y)})
 }
 return rank71(hits,radius)
}
async function publicNear71(db,a,b,radius,active){
 const hits=[]
 // Query just the districts touching the bounding square, including across state lines.
 const delta=radius/110,wide=delta/Math.cos((Math.abs(a)+delta)*Math.PI/180)
 for(const [i,[state,district,,tiles]] of db.groups.entries()){
  if(!tiles.some(k=>{const x=Math.floor(k/100),y=k%100;return x<=a+delta&&x+1>=a-delta&&y<=b+wide&&y+1>=b-wide}))continue
  if(!active())return []
  for(const [name,place,k,p,q] of await district71(db,i)){
   const x=p/10000,y=q/10000
   if(!p||Math.abs(x-a)>delta||Math.abs(y-b)>wide)continue
   hits.push({name,kind:facilityTypes71[k],place:district+', '+state,x,y,km:km71(a,b,x,y)})
  }
 }
 return rank71(hits,radius)
}
function add71(parent,tag,txt,cls){
 const e=document.createElement(tag);if(cls)e.className=cls
 if(txt!=null)e.textContent=txt
 parent.append(e);return e
}
function link71(parent,label,url){
 const a=add71(parent,'a',label);a.href=url;a.rel='noopener noreferrer';a.target='_blank';return a
}
function cards71(box,hits,max=6){
 box.replaceChildren()
 if(!hits.length){add71(box,'p','No matches in this source. Coverage is incomplete.');return}
 let offset=0
 function more(){
  for(const row of hits.slice(offset,offset+max)){
   const item=add71(box,'article',null,'hit71')
   if(row.km!=null)add71(item,'span',row.km<0.1?'< 0.1 km':row.km.toFixed(1)+' km','dist71')
   add71(item,'strong',row.name)
   add71(item,'div',[row.kind,row.place].filter(Boolean).join(' · '))
   add71(item,'small','Operational status unverified · confirm directly before travel')
   if(row.x)link71(item,'View map ↗','https://www.openstreetmap.org/?mlat='+row.x+'&mlon='+row.y+'#map=16/'+row.x+'/'+row.y)
   else add71(item,'small','No distinct map point')
  }
  offset+=max
  if(offset<hits.length){
   const btn=add71(box,'button','Show more ('+(hits.length-offset)+')')
   btn.type='button';btn.onclick=()=>{btn.remove();more()}
  }
 }
 more()
}
function browse71(root,district,region){
 const g=s=>root.querySelector(s),state=g('[data-state]'),sel=g('[data-district]'),q=g('[data-name]'),cat=g('[data-type]'),out=g('[data-dir]'),msg=g('[data-count]'),retry=g('[data-retry]')
 let seq=0,db
 const norm=x=>String(x||'').toLowerCase().replace(/^the |[^a-z0-9]/g,'')
 const match=(a,b)=>!!norm(a)&&norm(a)===norm(b)
 const option=(node,value,title)=>{const el=add71(node,'option',title);el.value=String(value)}
 facilityTypes71.forEach((v,i)=>option(cat,i,v))
 function error(){msg.textContent='Public centre list unavailable. Reconnect or use the district contacts below.';retry.hidden=false}
 async function show(){
  const turn=++seq
  out.replaceChildren()
  if(sel.value===''){msg.textContent='Select a covered district. Some district names and boundaries have changed.';return}
  msg.textContent='Reading district…'
  try{
   const rows=await district71(db,+sel.value)
   if(turn!==seq||!root.isConnected)return
   const words=q.value.toLowerCase().trim().split(/\s+/).filter(Boolean)
   const results=rows.filter(([name,place,k])=>(!cat.value||String(k)===cat.value)&&words.every(w=>(name+' '+place).toLowerCase().includes(w)))
   msg.textContent=results.length+' of '+rows.length+' entries · '+db.groups[+sel.value][1]+' · by type and name'
   cards71(out,results.map(([name,place,k,x,y])=>({name,kind:facilityTypes71[k],place,x:x/10000,y:y/10000})),8)
  }catch{if(turn===seq)error()}
 }
 function change(){
  sel.replaceChildren();option(sel,'','Select district')
  db.groups.forEach(([s,d,n],idx)=>{if(state.value===s)option(sel,idx,d+' ('+n+')')})
  q.value=cat.value=''
 }
 async function init(){
  retry.hidden=true;msg.textContent='Opening public directory…'
  try{
   db=await load71('centres71')
   if(!root.isConnected)return
   state.replaceChildren();option(state,'','Select state or UT')
   const states=[...new Set(db.groups.map(g=>g[0]))]
   for(const s of states)option(state,s,s)
   state.value=states.find(s=>match(s,region))||''
   change()
   const ix=db.groups.findIndex(([s,d])=>state.value===s&&match(d,district))
   if(ix>=0)sel.value=String(ix)
   state.onchange=()=>{change();show()}
   sel.onchange=()=>{q.value=cat.value='';show()}
   q.oninput=cat.onchange=show
   await show()
   if(ix<0&&district)msg.textContent='No exact district match in this snapshot. Choose one manually.'
  }catch{error()}
 }
 retry.onclick=init;return init
}
function finder71(){
 dialog('Find healthcare','<section class="v65 finder71"><section class="near66"></section><details class="contacts71"><summary>District hospital contacts · Tamil Nadu</summary><section class="directory67"></section></details></section>')
 const root=$('content').querySelector('.finder71')
 nearby66(root.querySelector('.near66'))
 hospitals67(root.querySelector('.directory67'),'','')
}
function askFacility71(q){
 if(!/^(?:(?:please )?(?:find|show|locate|where (?:is|are)) (?:me )?(?:the )?)?(?:nearby |nearest |closest )?(?:a )?(?:hospitals?|health cent(?:re|er)s?|phcs?|clinics?|healthcare facilities|pharmacies|pharmacy)(?: (?:near me|nearby|in my area))?[?.! ]*$/i.test(q.trim()))return false
 memory6=null;lastDrug68=null;lastHealth5='';clinicalThread=false;conversation=[];drawTurns()
 $('response').innerHTML='<article class="panel"><h2>Find healthcare</h2><p>Search from a point you choose or browse the public directory by district. Confirm services directly.</p><button class="primary" type="button" data-find>Open facility search</button></article>'
 $('response').querySelector('[data-find]').onclick=finder71
 $('response').scrollIntoView({block:'nearest'});return true
}
