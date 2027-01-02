// NHM-MIS, September 2024; Rajya Sabha Unstarred Q3671 Annexure III (2 Apr 2025).
const ASHA72_SOURCE='https://sansad.in/getFile/annex/267/AU3671_5gZQ3I.pdf?source=pqars#page=6'
const ASHA72_COUNTS=Object.freeze({10:96247,22:72000,2:8252,1:13894,20:42361,23:68584,21:49367,8:53914,9:172331,5:11996,12:4051,18:33542,14:3971,17:7073,15:1091,13:2147,11:676,16:7808,28:42518,24:44604,6:20299,29:40769,32:26448,27:76141,3:19295,33:4866,36:28000,19:70468,35:422,38:462,7:6306,37:655,31:103,34:331})
function ashaPublic72(regionId){
 const key=Number(regionId)
 if(Object.hasOwn(ASHA72_COUNTS,key))return {count:ASHA72_COUNTS[key],status:'reported'}
 if([4,30].includes(key))return {count:null,status:'not-operating-in-snapshot'}
 return {count:null,status:'unknown'}
}
function fictionalRoster72(locality,practice,staffRole,workspaceDistrict,practiceRole){
 if(!locality?.x?.[2]||!locality.k||!locality.region?.id)return null
 const allowed=['ASHA worker','ANM','Medical Officer']
 const detail=practice?allowed.includes(practiceRole):allowed.includes(staffRole)&&String(workspaceDistrict)===String(locality.k)
 const id=String(locality.x[2])
 // Explicitly artificial fixed rehearsal identifiers, no contact data, no real patient names.
 const prefix='FICT-'+id
 return {locality:id,detail,workers:2,patients:3,records:detail?[{id:prefix+'-A01',kind:'Mock ASHA worker',task:'Visit queue rehearsal'},{id:prefix+'-A02',kind:'Mock ASHA worker',task:'Handover rehearsal'},...['Routine visit workflow','Follow-up workflow','Referral workflow'].map((task,i)=>({id:prefix+'-P0'+(i+1),kind:'Fictional patient',task}))]:[]}
}
function renderRoster72(root,o){
 const publicData=ashaPublic72(o.region.id), roster=fictionalRoster72(o,practice4,staff3?.role,state.district3,state.role)
 if(!root||!roster)return
 root.innerHTML='<h3>Public workforce snapshot</h3><p><strong>'+esc9(o.region.n)+'</strong> · State/UT level only · September 2024</p><p>'+(publicData.status==='reported'?'<strong>'+publicData.count.toLocaleString('en-IN')+'</strong> ASHAs reported in position under NHM':publicData.status==='not-operating-in-snapshot'?'NHM reported that ASHAs were not operating here in this historical snapshot.':'No verified public figure available.')+'</p><p><a target="_blank" rel="noopener noreferrer" href="'+ASHA72_SOURCE+'">Official Rajya Sabha annexure (2 Apr 2025) ↗</a> · Historical, not live. No village-level estimate or local coverage inferred.</p><h3>Fictional local rehearsal roster</h3><p>Example only: 2 mock ASHA workers and 3 fictional patient records. Actual local ASHA workers, contacts, household and patient records are unavailable. This example is not a local coverage estimate.</p>'+(roster.detail?'<ul>'+roster.records.map(r=>'<li><strong>'+esc9(r.kind)+'</strong> · '+esc9(r.id)+' · '+esc9(r.task)+'</li>').join('')+'</ul>':'<p>Individual fictional records are visible only in an eligible signed-in district workspace or ASHA/ANM/Medical Officer rehearsal. No real patient data is included.</p>')
}
