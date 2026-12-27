// Pure offline functions. No network, model or DOM dependency.
function calculate(q){
 if(/%(?!\s+of\b)/i.test(q))return
 let x=q.normalize('NFKC').toLowerCase().replace(/[०-९௦-௯]/g,c=>String(c.charCodeAt(0)-(c<'௦'?0x966:0xbe6)))
 .trim().replace(/[?=.!]+$/,'').replace(/^(?:please )?(?:what(?:'s| is)|how much is|calculate|solve|find|compute|evaluate)\s+/,'')
 .replace(/^(?:the )?product of (.+) and (.+)$/,'$1 * $2')
 .replace(/^(?:the )?sum of (.+) and (.+)$/,'$1 + $2')
 .replace(/^multiply (.+) (?:by|and) (.+)$/,'$1 * $2')
 .replace(/^divide (.+) by (.+)$/,'$1 / $2')
 .replace(/^subtract (.+) from (.+)$/,'$2 - $1')
 .replace(/^add (.+) (?:and|to) (.+)$/,'$1 + $2')
 .replace(/\b(?:multiplied by|times|into|गुणा|பெருக்கல்)\s*/gu,'*')
 .replace(/गुणा|பெருக்கல்/gu,'*').replace(/\bdivided by\b/g,'/').replace(/\bplus\b/g,'+').replace(/\bminus\b/g,'-')
 .replace(/(?:per cent|percent|%)\s+of\s+/g,'%').replace(/[−–]/g,'-').trim()
 const m=x.match(/^(-?\d+(?:\.\d+)?)\s*([-+×x*÷/%])\s*(-?\d+(?:\.\d+)?)$/)
 if(!m)return
 const [,a,op,b]=m
 if(a.length>16||b.length>16)return 'Use shorter numbers for this calculator.'
 if(['/','÷'].includes(op)&&Number(b)===0)return 'Division by zero is undefined.'
 const scaled=t=>[BigInt(t.replace('.','')),10n**BigInt(t.split('.')[1]?.length||0)]
 const [u,v]=scaled(a),[w,z]=scaled(b)
 let n=u*w,d=v*z
 if(op==='+')n=u*z+w*v
 if(op==='-')n=u*z-w*v
 if(op==='%')d*=100n
 if(op==='/'||op==='÷'){n=u*z;d=v*w}
 const sign=(n<0n)!==(d<0n)?'-':''
 if(n<0n)n=-n;if(d<0n)d=-d
 let body=String(n/d),rem=n%d
 if(rem)body+='.'
 for(let i=0;rem&&i<32;i++){rem*=10n;body+=String(rem/d);rem%=d}
 return rem?'≈ '+String(Number(sign+body).toPrecision(12)):sign+body
}
function concepts60(s){
 return [...new Set(s.normalize('NFKC').toLowerCase().replace(/colou?r/g,'color').replace(/\bml\b/g,'machine learning').replace(/\bai\b/g,'artificial intelligence')
 .replace(/\b(plants? (?:make|produce) (?:their own |their )?food)\b/g,'photosynthesis')
 .replace(/\b(capital city|capital town)\b/g,'capital')
 .replace(/\b(?:explain|what|does|do|mean|means|tell|can|you|in|a|an|the|about|please|me|is|it|are|how|of|to|work|works|why|look|looks|appear|appears|during|day|simple|words|terms|definition|understand|for|which|give|define)\b/g,' ')
 .split(/[^\p{L}\p{N}\p{M}]+/u).filter(Boolean))]
}
function similar60(a,b){
 if(a===b)return 1
 if(Math.min(a.length,b.length)<6||Math.abs(a.length-b.length)>1)return 0
 if(a.length<b.length)return similar60(b,a)
 for(let i=0;i<a.length;i++)if(a[i]!==b[i]){
  const rest=a.slice(i+1)
  if(a.length>b.length)return rest===b.slice(i)?0.88:0
  return rest===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))?0.88:0
 }
 return .88
}
function train60(records){
 const rows=[],freq=new Map()
 for(const r of records){
  if(r.category==='Health education')continue
  const terms=new Set()
  for(const title of [r.q,...r.k]){
   const v=concepts60(title);if(!v.length)continue
   rows.push([r,v]);for(const x of v)terms.add(x)
  }
  for(const x of terms)freq.set(x,(freq.get(x)||0)+1)
 }
 const weight=x=>Math.log(1+records.length/(1+(freq.get(x)||0)))
 return q=>{
  const words=concepts60(q)
  if(!words.length||words.length>10)return []
  const scores=new Map()
  for(const [r,v] of rows){
   const left=new Set(v);let hit=0,total=0,matches=0
   for(const w of words){
    let best=0,key
    for(const x of left){const sim=similar60(w,x);if(sim>best){key=x;best=sim}}
    total+=weight(key||w)
    if(best){hit+=best*weight(key);left.delete(key);matches++}
   }
   for(const x of left)total+=weight(x)
   if(hit>0&&hit/total>(scores.get(r)?.score||0))scores.set(r,{r,score:hit/total,full:matches===words.length&&!left.size})
  }
  return [...scores.values()].sort((a,b)=>b.score-a.score).slice(0,4)
 }
}
function direct60(found){
 const first=found[0]
 if(first?.full&&first.score>=.86&&first.score-(found[1]?.score||0)>.10)return first.r
}
