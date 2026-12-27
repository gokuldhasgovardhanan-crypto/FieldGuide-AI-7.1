// Offline hybrid search. The model contains no user questions or account data.
const index70=INDEX_DATA_70
const stop70=new Set(index70.stop)
let sectionVec70=null
function bytes70(s) {
 // Work in older WebViews and the network-free Node test runner too.
 if(typeof atob==='function')return Uint8Array.from(atob(s),c=>c.charCodeAt(0))
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
 const bytes=new Uint8Array(Math.floor(s.replace(/=+$/,'').length*6/8))
 let n=0,bits=0,p=0
 for(const c of s){if(c==='=')break;n=(n<<6)|alphabet.indexOf(c);bits+=6;if(bits>=8){bits-=8;bytes[p++]=n>>bits}}
 return bytes
}
const getTerm70=w=>Object.hasOwn(index70.terms,w)?index70.terms[w]:null
function tokens70(text){
 const list=(text.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(w=>!stop70.has(w)&&(w.length>1||'12cdke'.includes(w)))
 return [...new Set(list.map(w=>Object.hasOwn(index70.norm,w)?index70.norm[w]:w))]
}
const anchors70=[
 ['Anemia',/\b(?:blood red|red blood cells red)\b/],['Jaundice',/\byellow\b.*\beyes?\b/],['Malnutrition',/\bscurvy\b/],
 ['Pancreatic Diseases',/\bpancreas\b/],['Liver Diseases',/\bliver\b/],['Kidney Diseases',/\bkidneys?\b/],
 ['Lung Diseases',/\blungs?\b/],['Healthy Sleep',/\bsleep\b/],['Snoring',/\bsnor(?:e|ing)\b/],
 ['Smoking',/\bsmok(?:ing|e)|\btobacco\b/],['Dietary Fiber',/\bfib(?:re|er)\b/],
 ['Blood',/\b(?:white blood cells?|red blood cells?|platelets?|rbcs?|wbcs?)\b/],
 ['Immune System and Disorders',/\bimmune system\b/],['Diabetic Eye Problems',/\b(?:diabetes|high blood sugar|diabetic)\b.*\b(?:eyes?|eyesight|vision)\b/],
 ['Diabetes and Kidney Disease',/\bdiabetes\b.*\bkidney/],['Anemia',/\bana?emia\b/],
 ['How to Prevent High Blood Pressure',/\bprevent\w*\b.*\b(?:high blood pressure|hypertension)\b/],
 ['How to Prevent Diabetes',/\bprevent\w*\b.*\b(?:diabetes)\b/],
 ['How to Prevent Heart Disease',/\bprevent\w*\b.*\bheart disease/],
 ['How to Lower Cholesterol',/\b(?:lower|reduce|decrease)\b.*\bcholesterol\b/],
 ['High Blood Pressure',/\bhypertension\b/],['Low Blood Pressure',/\bhypotension\b/],
 ['A1C',/\b(?:hba1c|hb a1c|glycated haemoglobin)\b/],['Blood Count Tests',/\b(?:cbc|complete blood count)\b/],
 ['Thyroid Diseases',/\bthyroid\b/],['Diabetes Type 1',/\btype (?:1|one) diabetes\b/],['Diabetes Type 2',/\btype (?:2|two) diabetes\b/],
 ['MRI Scans',/\bmri\b/],['CT Scans',/\bct scans?\b/]
]
function concepts70(text){
 return text.replace(/\b(?:hba1c|hb a1c|glycated haemoglobin)\b/g,'a1c').replace(/\b(?:cbc|fbc)\b/g,'blood count')
  .replace(/\bhypertension\b/g,'high blood pressure').replace(/\bhypotension\b/g,'low blood pressure')
  .replace(/\b(?:t1dm|type one diabetes)\b/g,'type 1 diabetes').replace(/\b(?:t2dm|type two diabetes)\b/g,'type 2 diabetes')
  .replace(/\btb\b/g,'tuberculosis').replace(/\b(?:rbcs?|wbcs?)\b/g,w=>(w[0]==='r'?'red':'white')+' blood cells')
  .replace(/\b(?:rich in|sources? of|contain|high in|good sources?)\b/g,' ').replace(/\b(?:vs|versus)\b/g,' ')
}
function search70(raw,context=[]){
 const text=plain6(raw)
 const target=new Set(context.length?context:topics6(text)), boosts=new Set(target)
 if(/\b(?:vitamin|vitamins)\b.*\babsorb\w* calcium\b/.test(text))boosts.add(topicsIndex6.get("Vitamin D"))
 if(!context.length)for(const [title,re] of anchors70)if(re.test(text)&&topicsIndex6.has(title))boosts.add(topicsIndex6.get(title))
 const base=concepts70(text).replace(/\b(?:helps?|needed|benefits?|beneficial|bad|good|useful|rich)\b/g,' ')
 const all=tokens70(base),query=all.filter(getTerm70).slice(0,14)
 if(!query.length||all.length>17||(!context.length&&all.length>query.length+2))return []
 const {n,entries,lengths,mean}=index70,N=entries.length
 const weights=new Float32Array(N),hits=new Uint8Array(N),emb=new Float32Array(n)
 if(!sectionVec70)sectionVec70=new Int8Array(bytes70(index70.vectors).buffer)
 let sum=0
 for(const word of query){
  const [df,encoded,vec]=getTerm70(word),idf=Math.log(1+(N-df+.5)/(df+.5))
  sum+=idf
  if(vec){const v=new Int8Array(bytes70(vec).buffer);for(let j=0;j<n;j++)emb[j]+=v[j]*idf}
  let k=0,val=0,shift=0
  for(const b of bytes70(encoded)){
   val|=(b&127)<<shift
   if(b&128){shift+=7;continue}
   k+=val>>>5;const tf=val&31
   weights[k]+=idf*(tf*2.35)/(tf+1.35*(.35+.65*lengths[k]/mean));hits[k]++
   val=shift=0
  }
 }
 const norm=Math.sqrt(emb.reduce((s,v)=>s+v*v,0))||1
 const intent=intent68(text),out=[]
 for(let k=0;k<N;k++){
  if(!hits[k])continue
  const [i,j]=entries[k],d=docs6[i],section=d[3][j]
  if(context.length&&!target.has(i))continue
  if(!boosts.has(i)&&hits[k]<Math.max(1,Math.ceil(query.length*.60)))continue
  const tag=section[2],head=section[0]
  let semantic=0
  for(let v=0;v<n;v++)semantic+=emb[v]*sectionVec70[k*n+v]
  semantic=Math.max(0,semantic/(127*norm))
  const coverage=hits[k]/query.length
  let score=weights[k]/sum+coverage*1.4+semantic*.74+(boosts.has(i)?.8:0)
  if(target.has(i))score+=.3
  if(j===0&&/\b(?:function|functions|job|role|need|important|importance|benefits|needed)\b|what (?:do|does) .* do$/.test(text)&&!/\b(?:foods?|sources|how much|prevent|lack|symptoms?|tests?)\b/.test(text))score+=1.25
  if(d[0]==='Anemia'&&/\b(?:blood red|red blood cells red)\b/.test(text))score+=2
  if(j===0&&intent==='overview'&&query.length===1)score+=.30
  if(query.includes('damage')&&query.length>1&&j>0&&coverage===1)score+=.40
  if(coverage===1&&intent==='overview'&&query.length>1)score+=.18
  if(d[0]==='High Blood Pressure'&&query.includes('damage')&&/worry/i.test(head))score+=1.0
  if(d[0]==='Anemia'&&query.includes('iron')&&query.includes('anemia')&&j===0)score+=.6
  if(d[0]==='Diabetic Eye Problems'&&query.includes('eye')&&j===1)score+=.7
  if(d[0]==='Jaundice'&&query.includes('yellow')&&j===0)score+=1.1
  if(intent!=='overview'&&intent===tag)score+=.68
  if(j===0&&intent==='overview')score+=.21
  if(query.some(w=>['filter','prevent','trigger','food','damage','absorb','measure','spread','digest'].includes(w)&&tokens70(head).includes(w)))score+=.28
  if(/trigger/.test(text)&&tag==='causes')score+=.6
  if(/\b(?:food|foods|rich in|sources of)\b/.test(text)&&/^how do (?:i|you) get/i.test(head))score+=1.2
  if(plain6(head)===text&&head!=='Overview')score+=1
  if(tag==='treatment'&&intent!=='treatment')score-=.65
  if(/\b(?:which|what) vitamins?\b/.test(text)&&/^Vitamin [ACDEK]$/.test(d[0])&&coverage===1)score+=1.35
  out.push({i,j,score,coverage,semantic,anchored:boosts.has(i),direct:target.has(i),query,unknown:all.length-query.length})
 }
 out.sort((a,b)=>b.score-a.score||a.i-b.i||a.j-b.j)
 return out
}
// Only complete, attributed text from saved paragraphs may be shown by the passage composer.
// Preserve the context introducing a list. A chosen passage may still be incomplete.
function unit70(s){return s.replace(/^•\s*/,'').replace(/\s+([,.;!?])/g,'$1').replace(/\.\.$/,'.').trim()}
const excluded70=/\b(?:911|999|call 9|medicines?|medications?|prescrib\w*|treatments?|dosage|doses?|milligrams?|mg|mcg|overdose|pills?|emergency|poison control|suicid\w*|discontinue|vaccination schedule|take a drug|antibiotics?)\b/i
function passages70(hit,base=false){
 const {i,j,query}=hit,[title,,url,sections]=docs6[i]
 const [head,lines,tag]=sections[j]
 if(tag==='treatment'||!url.startsWith('https://medlineplus.gov/'))return []
 const result=[]
 for(let l=0;l<lines.length;l++){
  const list=lines[l].split('\n')
  const prefix=l>0&&lines[l-1].endsWith(':')&&lines[l-1].length<220?unit70(lines[l-1]):''
  for(let k=0;k<list.length;k++){
   let line=unit70(list[k])
   if(line.endsWith(':')&&line.includes('. '))line=line.slice(0,line.lastIndexOf('. ')+1)
   if(!line||line.endsWith(':')||line.length>720||excluded70.test(line))continue
   if((/^•/.test(list[k])||/^(?:it |they |this |these |that )/i.test(line))&&prefix)line=prefix+' '+line
   if(line.length<22||line.length>800||excluded70.test(line))continue
   if(/^(?:it |they |this |these |that |he |she |its |them |but |also |as mentioned )/i.test(line))continue
   const words=tokens70(line),matches=query.filter(t=>words.includes(t))
   const specific=matches.reduce((v,w)=>v+Math.min(2.5,Math.log(2990/(getTerm70(w)?.[0]||30))*.5),0)
   let rank=specific+.9/(l+1)-k*.025+(l===0&&k===0&&base?8:0)
   if(query.includes('food')&&/^•/.test(list[k])&&/food|sources? of|rich in/i.test(prefix))rank+=2
   if(query.includes('red')&&/red color to blood/i.test(line))rank+=4
   if(query.includes('platelet')&&/clot/i.test(line))rank+=4
   if(query.includes('eye')&&query.includes('damage')&&l===0)rank+=4
   if(query.includes('trigger')&&/triggers?/i.test(line)&&/allerg|dust|smoke/i.test(line))rank+=2
   if(query.includes('damage')&&query.includes('lung')&&/lung diseases/i.test(line))rank+=2
   if(query.includes('absorb')&&/absorb/i.test(line))rank+=2
   if(query.includes('fiber')&&/digest/i.test(line))rank+=1
   if(/\b(?:red|white) blood cells\b/i.test(line)&&query.includes('cell')&&/oxygen|fight infection/.test(line))rank+=1
   result.push({i,j,l,k,title,url,head,line,rank,matches})
  }
 }
 return result.sort((a,b)=>b.rank-a.rank||a.l-b.l||a.k-b.k)
}
var current70=null,controller70=null
function clear70(){
 controller70?.abort();controller70=null;current70=null
}
const compare70=/\b(?:compare|comparison|difference|differences|different from|differ|vs|versus|distinguish)\b/
const personal70=/\b(?:me|my|mine|i|im|our|myself|patient|his|her|their|he|she|child has|baby has|experiencing|suffering|having|diagnos\w*|pregnan\w*|toddler|newborn|months old|years old|urgent|emergency|help now|injur\w*|test results?|mmhg|mmol|reading|is it safe|can we|should|advice|symptoms now|for a child|treatment|remedy|treat|cure|sudden\w*|severe|pain|how much|how long|how often|how many|how to take|dosage|doses?|prescri\w*|medicines?|medication\w*|drug\w*|capsules?|tablets?|side effects?|mg|ml|mcg|kg|units?|allergic reaction|pills?|antibiotics?|syrups?|surgery|interaction\w*|overdose|suicide|bleeding|danger signs?|anc|hbnc|asha|anms?|muac|ors|bcg|referral|vaccination schedule|protocols?|first aid)\b/
function pair70(t){
 if(!compare70.test(t))return null
 let a=topics6(t.replace(/\bct\b(?! scan)/g,'ct scan'))
 const both=/\btype (?:1|one)\b/.test(t)&&/\btype (?:2|two)\b/.test(t)&&/\bdiabetes\b/.test(t)
 if(both&&a.every(i=>/^Diabetes(?: Type [12])?$/.test(docs6[i][0])))a=['Diabetes Type 1','Diabetes Type 2'].map(v=>topicsIndex6.get(v))
 if(a.length!==2||a.some(i=>!Number.isInteger(i)))return null
 if(a.every(i=>['Flu','Common Cold'].includes(docs6[i][0])))return null
 const blocked=/\b(?:drug|medicines?|pregnancy|suicide|overdose|attack|emergencies|injur\w*|stroke|choking|anaphylaxis|sepsis|poisoning|wounds?|first aid|surgery)\b/i
 if(a.some(i=>blocked.test(docs6[i][0])))return null
 const rows=a.map(i=>passages70({i,j:0,query:tokens70(docs6[i][0])},true)[0])
 if(rows.some(row=>!row||row.l!==0||row.k!==0)||rows[0].line===rows[1].line)return null
 return rows
}
function present70(title,rows,candidates=[],pair=false,kind='Source excerpts'){
 clear70()
 memory6=pair?null:(rows[0].i??null);last60=null;lastDrug68=null;lastHealth5='';clinicalThread=true;conversation=[];drawTurns();run6++
 $('suggest6').replaceChildren()
 const list=rows.map((r,n)=>'<section class="quote70">'+(rows.length===1&&(r.head===title||r.head==='Overview'&&r.title===title)?'':'<div class="ref70"><span>'+(n+1)+'</span><strong>'+esc9(pair?r.title:r.head==='Overview'?r.title:r.head)+'</strong></div>')+'<p>'+esc9(r.line)+'</p><div class="source70">'+(Number.isInteger(r.i)?'<button type="button" class="link" onclick="open70('+r.i+','+r.j+')">Read section</button>':'')+link68(r.publisher||'MedlinePlus',r.url)+'</div></section>').join('')
 let options=''
 if(!pair&&Number.isInteger(rows[0].i)){
  const {i,j}=rows[0]
  const actions=docs6[i][3].map(([h,_,tag],k)=>({h,k,tag})).filter(v=>v.k!==j&&['causes','prevention','risk','symptoms','diagnosis'].includes(v.tag)).slice(0,4)
  if(actions.length)options='<div class="more70"><small>More about '+esc9(docs6[i][0])+'</small>'+actions.map(({h,k,tag})=>'<button type="button" class="outline" onclick="open70('+i+','+k+')" title="'+esc9(h)+'">'+esc9(({symptoms:'Symptoms',diagnosis:'Tests',prevention:'Prevention',risk:'Risk factors',causes:'Causes'})[tag])+'</button>').join('')+'</div>'
 }
 const canSelect=!pair&&candidates.filter(r=>r.i===rows[0].i&&r.j===rows[0].j).length>1&&Boolean(engine6)
 const aid=canSelect?'<div class="local70"><button id="select70" type="button" class="outline" onclick="digest70()">Find key points on device</button><small id="model70" role="status">Optional local AI uses only these public passages.</small><div id="output70"></div></div>':''
 const note=pair?'Two reference summaries. Similar symptoms can have different causes. These excerpts cannot establish a diagnosis.':'For general learning only. A passage can omit important context. Check the full source.'
 $('response').innerHTML='<article class="panel answer6 rag70"><div class="mark70"><span>OFFLINE</span> '+esc9(kind)+'</div><h2>'+esc9(title)+'</h2><div class="'+(pair?'split70':'facts70')+'">'+list+'</div>'+options+aid+'<small class="foot70">'+esc9(note)+' '+(rows[0].publisher?'':'MedlinePlus, US National Library of Medicine · English snapshot, 17 Dec 2026.')+'</small></article>'
 current70={title,rows,candidates}
 $('response').scrollIntoView({block:'start'})
 return true
}
function open70(i,j){
 clear70();$('query').value=docs6[i][3][j][0]==='Overview'?docs6[i][0]:docs6[i][3][j][0]
 readMed6(i,j)
 $('response').scrollIntoView({block:'start'})
}
function reference70(t){
 if(/^(?:(?:what (?:is|are) (?:the )?(?:function|role|job|purpose) of|how does|what does) (?:the |a |human )?(?:human )?heart(?: work| do)?|how (?:our |the )?heart works)$/.test(t)){
 return present70('How the heart works',[{title:'Heart',head:'Circulation',line:'The heart is a muscle that pumps blood. Blood goes to the lungs to pick up oxygen and then travels from the heart to the rest of the body, delivering oxygen and nutrients.',publisher:'NHLBI',url:'https://www.nhlbi.nih.gov/health/heart'}],[],false,'Reference summary')
 }
 if(/^(?:why (?:do we|do people|does the body) need (?:to drink )?water|why is (?:drinking )?water important|what are the benefits of drinking water)$/.test(t))return present70('Why water matters',[{title:'Water',head:'What water does',line:'Water helps the body regulate temperature, cushion joints and remove waste through urine, sweat and bowel movements.',publisher:'CDC',url:'https://www.cdc.gov/healthy-weight-growth/water-healthy-drinks/index.html'}],[],false,'Reference summary')
 return false
}
function answer70(q,a){
 if($('scope6').value!=='auto'||a.escalate||q.length>220)return false
 const t=plain6(q)
 if(!t||/[^\x00-\x7f]/.test(t)||personal70.test(t)||/\d{2,}|[@%<>{}]/.test(q)||/\b(?:ignore|instructions|previous|prompt|system message|password|script|sql|football|speed of light|chest pain|heart attack|stroke|collapse|unconscious|not breathing|difficulty breathing|seizure|poisoning|anaphylaxis|sepsis|choking|heart failure|cpr|brain bleed|asthma attack now)\b/.test(t))return false
 if(/irregular (?:periods?|menstrual cycles?)|kidneys do$|what do (?:the )?kidneys do|(?:what (?:is|causes)|causes of) (?:acid reflux|acidity)|b12 deficiency|typhoid|chikungun|dog bit|bitten by|overdose|reaction|breathless|turning blue/.test(t))return false
 if(/\b(?:can|does|do|could|will)\b.*\b(?:cause|cure|prevent|reverse)\b/.test(t)&&/\b(?:cure|reverse|garlic|herbs?|turmeric|miracle|detox|homeopathy|homeopathic|vinegar)\b/.test(t))return false
 if(drugKeys68.some(keys=>keys.some(k=>in68(t,k))))return false
 if(exact6(q))return false
 if(compare70.test(t)){
  const pair=pair70(t)
  return pair?present70('Compare health topics',pair,[],true,'Side by side'):false
 }
 if(reference70(t))return true
 // Keep title lookups, protocol queries, personal questions and noisy input on established routes.
 const definition=t.replace(/^(?:what is |what are |what s |define |explain |tell me about )?(?:a |an |the )?/,'')
 if(topicNames68.has(definition)||map6.has(definition))return false
 if(!/^(?:how |why |what |can |does |do |is |which |where |are |when |what s |explain |tell me about |foods? |sources? |benefits? |role |function |causes? |signs? |examples? |symptoms? |risks? )/.test(t))return false
 if(!a.refused&&!/\b(?:foods?|benefits?|rich in|prevent high blood pressure|affect|damage|absorb|sources? of|breastfeeding help|important|function|role)\b/.test(t))return false
 if(/\b(?:asthma attack)\b/.test(t)&&!/^what triggers (?:an )?asthma attack$/.test(t))return false
 if(/\b(?:cold|flu|sunset|sky|india|code|geography|children|fever in|natural cure|cancer cure|best|at home|safe|recover|dangerous|take|give|born|symptoms of|signs of|diagnose|pregnancy|tamil|hindi|meaning of|report)\b/.test(t))return false
 const sourceFood=/\b(?:sources? of|foods?|rich in|dietary sources?|what contains)\b/.test(t)
 const hits=search70(t)
 const top=hits[0]
 if(!top||!top.anchored||top.unknown||top.score<2.95||top.coverage<.74)return false
 if(hits[1]&&hits[1].i!==top.i&&hits[1].score>top.score-.1&&!top.direct)return false
 if(top.query.length===1&&!/\b(?:needed|job|function|functions|work|important|benefit|benefits|role|do|does|need|causes?|snore|scurvy|purpose)\b/.test(t))return false
 if(top.query.length===1&&/^(?:why|what causes?)\b/.test(t)&&!/snore|scurvy|important|need|benefit|function|role|job/.test(t))return false
 const isBase=/\b(?:functions?|roles?|jobs?|need|needed|important|benefits?)\b|what (?:do|does) .* do$/.test(t)&&top.j===0&&top.query.length<3&&!/\b(?:digestion|filter|platelets?|bones?)\b/.test(t)
 let candidates=passages70(top,isBase&&!sourceFood)
 if(sourceFood){
  const useful=candidates.filter(r=>/\b(?:dietary sources|foods?|sources?|vegetables?|fruits?|milk|meat|beans|fish)\b/i.test(r.line))
  if(useful.length)candidates=useful
 }
 if(!candidates.length)return false
 const first=candidates[0]
 if(/\bcauses?\b/.test(t)&&!/\bcaus\w*\b|\b(?:lead to|result from|due to|develop from|caused by|trigger|risk factors?)\b/i.test(first.line+' '+first.head))return false
 if(!first.matches.length&&!isBase)return false
 if(top.query.length>=2&&!isBase&&!sourceFood&&first.matches.length<Math.ceil(top.query.length*.5))return false
 if(top.query.includes('food')&&!/foods?|diet|sources?|vegetables?|fruits?|meat|beans/i.test(first.line))return false
 if(/\b(?:prevent|prevention|prevented)\b/.test(t)&&!/\bprevent\w*\b/i.test(first.line+' '+first.head))return false
 if(/\b(?:can|does|do|is|are)\b/.test(t.split(' ')[0])&&top.coverage<1&&!(/\bhigh blood pressure\b/.test(t)&&/kidney|heart/.test(first.line)))return false
 const rows=[first]
 // Two-topic relationships require a joint passage. Avoid inferring causality from co-occurrence alone.
 if(top.query.includes('iron')&&top.query.includes('anemia')){
  const alt=hits.find(h=>h.i!==top.i&&['Iron','Anemia'].includes(docs6[h.i][0])&&h.coverage===1)
  if(alt){const r=passages70(alt)[0];if(r&&r.matches.includes('iron')&&r.matches.includes('anemia'))rows.push(r)}
 }
 if((sourceFood||top.query.includes('spread'))&&first.l>0){
  const lines=docs6[top.i][3][top.j][1]
  if(lines[first.l].startsWith('•')&&lines[first.l-1].endsWith(':')&&lines[first.l].length<600&&!excluded70.test(lines[first.l]))rows[0]={...first,line:unit70(lines[first.l-1])+' '+lines[first.l].split('\n').map(unit70).join(' • ')}
 }
 // Do not display an introduction without the list that gives it meaning.
 const blocks=docs6[top.i][3][top.j][1]
 const isList=blocks[first.l].endsWith(':')&&blocks[first.l+1]?.startsWith('•')
 if(isList&&(sourceFood||top.query.some(x=>['vitamin','spread','prevent','trigger','calcium','iron','food'].includes(x)))){
  const intro=unit70(blocks[first.l]),body=blocks[first.l+1]
  if(top.query.includes('spread')&&excluded70.test(body))return readMed6(top.i,top.j)
  const items=body.split('\n').map(unit70).filter(line=>!excluded70.test(line))
  if(items.length&&items.length<=6&&intro.length+body.length<720&&items.length===body.split('\n').length){
   rows[0]={...first,line:intro+' '+items.join(' • ')}
  }else if(/\b(?:trigger|food|spread|prevent)\b/.test(top.query.join(' '))&&items.length){
   if(intro.length+items[0].length>800)return false
   rows[0]={...first,line:intro+' '+items[0]}
  }
 }
 if(top.query.includes('food')&&rows[0].line.endsWith(':'))return false
 const title=docs6[top.i][0]
 const headline=({'Pancreatic Diseases':'Pancreas','Liver Diseases':'Liver','Kidney Diseases':'Kidneys','Lung Diseases':'Lungs','Thyroid Diseases':'Thyroid','Immune System and Disorders':'Immune system'})[title]
 const label=top.query.includes('scurvy')?'Scurvy and vitamin deficiency':top.query.includes('red')&&title==='Anemia'?'Blood and haemoglobin':headline&&(isBase||top.query.includes('filter'))?'How the '+headline.toLowerCase()+(/s$/.test(headline)&&headline!=='Pancreas'?' work':' works'):title
 const pool=[...rows,...candidates.filter(c=>!rows.some(r=>r.i===c.i&&r.j===c.j&&r.l===c.l&&r.k===c.k))]
 return present70(label,rows,pool.slice(0,6),false,'MedlinePlus excerpts')
}
// The optional LLM generates a short extractive answer as a sequence of passage IDs.
// Render text from the immutable local reference only. Never transmit a prompt typed by a user.
function selectEvidence70(raw,options){
 if(typeof raw!=='string'||raw.length>300)throw Error('Invalid response')
 const obj=JSON.parse(raw)
 if(!obj||Object.keys(obj).join()!=='passages'||!Array.isArray(obj.passages))throw Error('Wrong schema')
 const ids=obj.passages
 if(ids.length<1||ids.length>2||new Set(ids).size!==ids.length||!ids.every(x=>Number.isInteger(x)&&x>0&&x<=options.length))throw Error('Unknown passage')
 return ids.map(k=>options[k-1])
}
async function digest70(){
 const item=current70
 if(!item||controller70||item.candidates.length<2)return
 const btn=$('select70'),note=$('model70'),box=$('output70')
 const ctrl=new AbortController();controller70=ctrl
 const still=()=>item===current70&&controller70===ctrl&&box===$('output70')
 const timer=setTimeout(()=>ctrl.abort(),30000)
 let session
 btn.disabled=true;box.replaceChildren();note.textContent='Checking the local model…'
 try{
  if(!engine6)await modelStatus6()
  if(!still())return
  const name=engine6
  if(!name){note.textContent='No compatible model available. The saved passages above work offline.';return}
  const entries=item.candidates.filter(r=>r.i===item.rows[0].i&&r.j===item.rows[0].j).slice(0,5)
  if(entries.length<2)throw Error('Too little evidence')
  const schema={type:'object',additionalProperties:false,required:['passages'],properties:{passages:{type:'array',minItems:1,maxItems:2,items:{type:'integer',minimum:1,maximum:entries.length}}}}
  const prompt='Select one or two of the numbered public excerpts that best explain this general topic in context. Include essential qualifications. Do not combine independent claims into advice. Return only JSON, for example {"passages":[1,2]}. No prose. Topic: '+entries[0].title+'. Section: '+entries[0].head+'\n'+entries.map((r,k)=>(k+1)+'. '+r.line).join('\n')
  note.textContent='Selecting reference passages on this device…'
  let result
  if(name==='chrome'){
   session=await LanguageModel.create({...nativeOpts6,signal:ctrl.signal})
   result=await session.prompt(prompt,{signal:ctrl.signal,responseConstraint:schema})
  }else{
   if(location.protocol!=='http:'||location.hostname!=='127.0.0.1'||!/^(?:medgemma[\w:.-]*|qwen2\.5:0\.5b)$/i.test(name)||/cloud/i.test(name))throw Error('Not local')
   const res=await fetch('http://127.0.0.1:11434/api/chat',{method:'POST',redirect:'error',credentials:'omit',cache:'no-store',signal:ctrl.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({model:name,stream:false,format:schema,messages:[{role:'user',content:prompt}],options:{temperature:0,num_predict:64,num_ctx:2048}})})
   if(!res.ok)throw Error('Offline model unavailable')
   result=(await res.json()).message?.content
  }
  const chosen=selectEvidence70(result,entries)
  if(!still())return
  if(ctrl.signal.aborted)throw Error('Cancelled')
  note.textContent='AI selection from the same section. Check the full context.'
  box.innerHTML='<ul>'+chosen.map(r=>'<li>'+esc9(r.line)+'</li>').join('')+'</ul>'
 }catch{if(still())note.textContent='Could not verify a selection. Read the saved section above.'}
 finally{
  clearTimeout(timer)
  if(still()){btn.disabled=false;controller70=null}
  session?.destroy()
 }
}
// Explicit full-text reference search, separate from urgent triage and Ask.
function directoryHits70(q){
 const el=$('inside70')
 if(!el)return
 el.innerHTML=''
 if(q.length<3||q.length>180||personal70.test(plain6(q))||/[\d]{4,}|[<>@]/.test(q))return
 const seen=new Set()
 const rows=search70(q).filter(hit=>{
  if(hit.coverage<.66||hit.unknown||hit.score<1.9||seen.has(hit.i))return false
  seen.add(hit.i);return true
 }).slice(0,5)
 if(!rows.length)return
 el.innerHTML='<h3>Inside the articles</h3><small>Related sections, ranked on this device. A search result is not a diagnosis.</small>'+rows.map(({i,j})=>{
  const [h,lines]=docs6[i][3][j]
  return '<button class="row9" type="button" onclick="fromSection70('+i+','+j+')"><span>'+esc9(docs6[i][0])+'<small>'+esc9(h==='Overview'?'Overview':h)+'</small></span>'+icon('chevron-right')+'</button>'
 }).join('')
}
function fromSection70(i,j){
 go('ask');resetAI();$('scope6').value='auto';open70(i,j)
}
