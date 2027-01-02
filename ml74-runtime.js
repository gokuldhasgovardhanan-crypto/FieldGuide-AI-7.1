// Read-only educational section selector. Existing emergency, privacy, medication,
// personal assessment and exact manual routes are executed before this function.
const model74=ML74_ARTIFACT;
const block74=new RegExp(model74.block_pattern,'i'),cues74=model74.cue_patterns.map(s=>new RegExp(s,'i'))
function norm74(q,subject,repl=' '){
 return String(q).normalize('NFKC').toLowerCase().split(String(subject).toLowerCase()).join(repl).replace(/\s+/g,' ').trim()
}
function cue74(q,subject){
 const t=norm74(q,subject,' TOPIC ')
 if(block74.test(t))return -1
 const found=cues74.map((r,i)=>r.test(t)?i:-1).filter(i=>i>=0)
 if(found.includes(0)&&found.length>1&&/\b(?:what is|what are|enna)\b/.test(t)&&!/\b(?:defin\w*|meaning|intro\w*|overview|description)\b|என்றால் என்ன|பொருள்|அறிமுகம்/.test(t))found.splice(found.indexOf(0),1)
 return found.length===1?found[0]:-1
}
function hash74(s){
 const d=new TextEncoder().encode(s),rot=(x,r)=>(x<<r)|(x>>>(32-r))
 let h=0,i=0
 for(;i+4<=d.length;i+=4){
  let k=d[i]|(d[i+1]<<8)|(d[i+2]<<16)|(d[i+3]<<24)
  k=Math.imul(k,0xcc9e2d51);k=rot(k,15);k=Math.imul(k,0x1b873593)
  h^=k;h=rot(h,13);h=(Math.imul(h,5)+0xe6546b64)|0
 }
 let k=0
 switch(d.length-i){case 3:k^=d[i+2]<<16;case 2:k^=d[i+1]<<8;case 1:k^=d[i];k=Math.imul(k,0xcc9e2d51);k=rot(k,15);k=Math.imul(k,0x1b873593);h^=k}
 h^=d.length;h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16
 return Math.abs(h|0)%model74.n
}
function infer74(q,subject){
 const text=norm74(q,subject),cs=Array.from('^'+text+'$'),ws=text?text.split(' '):[],feats=new Set()
 for(let n=2;n<=5;n++)for(let i=0;i<=cs.length-n;i++)feats.add('c:'+cs.slice(i,i+n).join(''))
 for(let n=1;n<=2;n++)for(let i=0;i<=ws.length-n;i++)feats.add('w:'+ws.slice(i,i+n).join(' '))
 const counts=new Map()
 for(const f of feats){const i=hash74(f);counts.set(i,(counts.get(i)||0)+1)}
 let sum=0
 for(const [i,c] of counts){const v=c*model74.idf[i];counts.set(i,v);sum+=v*v}
 const scale=Math.sqrt(sum)||1,z=model74.bias.slice()
 for(const [i,v] of counts)for(let j=0;j<z.length;j++)z[j]+=model74.weights[j][i]*v/scale
 const max=Math.max(...z),p=z.map(v=>Math.exp((v-max)/model74.temperature)),den=p.reduce((a,b)=>a+b,0)
 p.forEach((v,i)=>p[i]=v/den)
 const order=p.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]),pred=order[0][1],confidence=order[0][0],margin=confidence-order[1][0]
 const accepted=pred<4&&cue74(q,subject)===pred&&confidence>=model74.threshold&&margin>=model74.margin
 return {pred,confidence,margin,accepted}
}
function education74(q,a,ids,personal){
 if(a.escalate||!a.refused||personal||ids.length!==1||exact6(q)||$('scope6').value!=='auto'||hasIdentifier72(q))return false
 if(String(q).length>180||/[0-9]/.test(q))return false
 const id=ids[0],topic=docs6[id],raw=String(q).normalize('NFKC').toLowerCase()
 // Limit to a single explicit, exact title or source alias; no fuzzy topic guessing.
 const aliases=[topic[0],...topic[1]].map(x=>String(x).normalize('NFKC').toLowerCase()).filter(x=>x.length>=4).sort((a,b)=>b.length-a.length)
 const phrase=aliases.find(k=>(' '+plain6(raw)+' ').includes(' '+plain6(k)+' ')&&raw.includes(k))
 if(!phrase||/pregnan|newborn|infant|child|baby|emergen|urgent|danger|anc|hbnc|stroke|heart attack|overdose|anaphylaxis|sepsis|poison|suicid|கர்ப்ப|குழந்தை|அவசர/.test(raw))return false
 const result=infer74(q,phrase)
 if(!result.accepted)return false
 const intent=model74.labels[result.pred],idx=topic[3].findIndex(v=>v[2]===intent)
 if(idx<0||!/^https:\/\/medlineplus\.gov\//.test(topic[2]))return false
 readMed6(id,idx)
 $('response').insertAdjacentHTML('afterbegin','<aside class="panel"><small>Offline ML-selected educational section · Source linked · Clinical accuracy unvalidated</small><p>General educational information only; not a diagnosis, treatment or decision about care.</p></aside>')
 return true
}
