function village65(o,b){
 if(b.nextElementSibling?.classList.contains('v65')){
 b.nextElementSibling.remove();b.setAttribute('aria-expanded','false');return}
 const root=document.createElement('section')
 root.className='v65';b.after(root);b.setAttribute('aria-expanded','true')
 const id=String(o.x[2]), key='fg67:'+(practice4?'practice':staff3?'staff':'open')+':'+id, area=[o.n,o.x[1],districtRows.find(d=>String(d.id)===o.k)?.n,o.region.n,'India'].join(', ')
 const groups=[
 ['Community','Population','Households','Children under 5','Adults 60+'],
 ['Maternal care','Registered pregnancies','Pending antenatal checks'],
 ['Immunisation','Eligible children','Fully immunised'],
 ['Surveillance','Reported cases this week','Open outbreak alerts'],
 ['Services','Health centres','ASHA workers','ANMs','Medicines out of stock']]
 const fields=groups.flatMap(g=>g.slice(1))
 const protected66=!!vault9&&!vault9.team&&!practice4
 let data=null
 try{data=staff3?null:protected66?state.village66?.[id]||null:JSON.parse(sessionStorage.getItem(key))}catch{}
 const $v=s=>root.querySelector(s)
 const today=new Date().toLocaleDateString('sv-SE')
 const link=(label,term)=>'<a target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(term+' '+area)+'">'+label+' ↗</a>'
 async function write66(next){
 if(staff3)return true
 if(!protected66){
 try{if(next)sessionStorage.setItem(key,JSON.stringify(next));else sessionStorage.removeItem(key);return true}catch{return false}
 }
 if(!persistent||!vault9||vault9.team)return false
 const vault=vault9,previous=state.village66
 state.village66={...previous}
 if(next)state.village66[id]=next;else delete state.village66[id]
 try{persist9();await pending9;if(persistent&&vault9===vault&&localStorage.getItem(vault.id)===vault.last)return true}catch{}
 if(vault9===vault)state.village66=previous
 return false
 }
 function render(edit=false){
 const vals=data?.values||[],n=i=>vals[i]??null,rate=n(6)>0&&n(7)!=null?(100*n(7)/n(6)).toFixed(1)+'%':'Unavailable'
 let i=0
 root.innerHTML='<header><small>VILLAGE HEALTH · LGD '+esc9(id)+'</small><h2>'+esc9(o.n)+'</h2>'+esc9(o.desc)+'</header>'+
 (staff3?'<p>Staff preview only · Discarded when the village panel closes.</p>':protected66?'<p>Encrypted on this device · Back up before clearing browser data.</p>':'<p>Unencrypted tab only · Shared within this tab until cleared.</p>'+(!vault9&&!practice4?'<button data-vault>Open encrypted workspace</button>':''))+
 '<p>Planning only · Use fictional or public aggregate figures. No names, private contacts or patient records.</p>'+
 (edit?'<label>Public source or exercise name<input maxlength="80" id="src65" required></label><label>Reporting date<input type="date" max="'+today+'" id="date65" required></label><p>Leave unknown counts blank. Existing reports are replaced on save.</p>':
 '<p>'+(data?'User-entered · Unverified · '+esc9(String(data.source))+' · '+esc9(String(data.date)):'No local report yet. A dash means unknown.')+'</p><button class="primary" data-edit>'+ (data?'Edit figures':'Enter figures')+'</button>')+
 groups.map(([title,...labels])=>'<h3>'+title+'</h3><div class="grid65">'+labels.map(label=>{
 let j=i++;return '<label>'+label+(edit?'<input type="number" min="0" max="99999999" step="1" inputmode="numeric" value="'+esc9(String(n(j)??''))+'">':'<strong>'+esc9(String(n(j)??'—'))+'</strong>')+'</label>'}).join('')+'</div>').join('')+
 (edit?'<p role="alert"></p><button class="primary" data-save>'+(staff3?'Preview figures':protected66?'Save encrypted report':'Save in this tab')+'</button> <button data-cancel>Cancel</button>':
 '<h3>Planning checks</h3><p>Immunisation coverage · '+rate+'</p><ul>'+[
 n(5)>0?'Review pending antenatal checks.':'',n(6)>n(7)&&n(7)!=null?'Check immunisation follow-up for '+(n(6)-n(7))+' children.':'',n(9)>0?'Confirm reported alerts with the district team.':'',n(13)>0?'Check stock records and resupply needs.':'',
 fields.some((_,j)=>n(j)==null)?'Some figures are missing. Verify the source before planning.':'Check the reporting date before using these figures.'
 ].filter(Boolean).map(t=>'<li>'+t+'</li>').join('')+'</ul><section class="roster72"></section><section class="near66"></section><section class="directory67"></section><h3>Find services online</h3><p>Opens an external search with the village location. Confirm exact location, hours and availability independently.</p><nav>'+link('Village map','')+link('PHCs','Primary health centre near')+link('Hospitals','Hospital near')+link('Pharmacies','Pharmacy near')+
 '<a target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q='+encodeURIComponent('weather and AQI '+area)+'">Weather &amp; AQI ↗</a><a href="https://112.gov.in/" target="_blank" rel="noopener noreferrer">India emergency services ↗</a></nav><p>Local staff contacts, live inventory and ambulance availability are unavailable.</p><p>Text downloads are unencrypted.</p><button class="primary" data-report>Download report</button> '+(data?'<button data-clear>Clear figures</button>':''))
 if($v('[data-vault]'))$v('[data-vault]').onclick=()=>accounts9()
 if(!edit){renderRoster72($v('.roster72'),o);nearby66($v('.near66'),districtRows.find(d=>String(d.id)===o.k)?.n,o.region.n);hospitals67($v('.directory67'),districtRows.find(d=>String(d.id)===o.k)?.n,o.region.n)}
 if(edit){
 const src=$v('#src65'),date=$v('#date65')
 src.value=data?.source||'';date.value=data?.date||today
 $v('[data-cancel]').onclick=()=>render()
 $v('[data-save]').onclick=async()=>{
 const err=msg=>$v('[role=alert]').textContent=msg
 const inputs=[...root.querySelectorAll('input[type=number]')]
 if(!src.value.trim()||!date.value||!date.checkValidity())return err('Supply a source and a reporting date up to today.')
 if(inputs.some(x=>!x.checkValidity()))return err('Enter whole numbers between 0 and 99,999,999.')
 const v=inputs.map(x=>x.value===''?null:Number(x.value))
 if(v.every(x=>x==null))return err('Enter at least one count.')
 if(v[7]!=null&&v[6]!=null&&v[7]>v[6])return err('Fully immunised cannot exceed eligible children.')
 if(v[0]!=null&&((v[2]||0)+(v[3]||0)>v[0]||v[6]>v[0]||v[4]>v[0]))return err('Check counts against the population.')
 const next={date:date.value,source:src.value.trim(),values:v}
 if(!await write66(next))return err('Could not confirm storage. Check the workspace and available space.')
 data=next;render()
 }
 }else{
 $v('[data-edit]').onclick=()=>render(true)
 if(data)$v('[data-clear]').onclick=async()=>{if(confirm('Clear this village report from the current storage?')){if(!await write66(null))return alert('Could not confirm removal.');data=null;render()}}
 $v('[data-report]').onclick=()=>{
 const report=['FieldGuide | Village health planning',area,o.desc,'Unverified aggregate figures',data?data.source+' | '+data.date:'No report supplied',...fields.map((f,j)=>f+': '+(n(j)??'Unknown')),'Immunisation coverage: '+rate,$v('ul').innerText].join('\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));a.download='Village-'+id+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 }
 root.scrollIntoView({block:'start'})
 }
 render()
}
