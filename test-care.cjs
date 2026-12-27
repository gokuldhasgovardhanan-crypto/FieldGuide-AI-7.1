const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
const source=fs.readFileSync('check.js','utf8')
const elements=new Map()
class Element {
 constructor(){this.value='';this.children=[];this.textContent='';this.innerHTML='';this.style={setProperty(){}};this.classList={add(){},remove(){},toggle(){},contains(){return false}};this.dataset={};this.options=[]}
 add(){} setAttribute(){} removeAttribute(){} addEventListener(){} remove(){} focus(){} scrollIntoView(){} insertAdjacentHTML(_,h){this.innerHTML+=h} querySelector(){return new Element()} querySelectorAll(){return []}
 append(...list){this.children.push(...list)}appendChild(n){this.append(n)} replaceChildren(...list){this.textContent=this.innerHTML='';this.children=list}
}
const el=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id)}
const doc={body:el('body'),documentElement:el('html'),querySelector:el,querySelectorAll:()=>[],getElementById:el,createElement:()=>new Element(),addEventListener(){}}
const storage={getItem:()=>null,setItem(){}}
const ctx=vm.createContext({Option:Element,setInterval(){},clearInterval(){},history:{replaceState(){},pushState(){}},innerWidth:400,console,document:doc,window:{addEventListener(){},scrollTo(){}},navigator:{onLine:false},location:{protocol:'file:',search:''},URLSearchParams,URL,queueMicrotask,crypto,TextEncoder,TextDecoder,AbortController,AbortSignal,setTimeout,clearTimeout,localStorage:storage,sessionStorage:storage,matchMedia:()=>({matches:false,addEventListener(){}}),requestAnimationFrame:f=>f(),addEventListener(){},scrollTo(){},fetch(){throw Error('Unexpected network')}})
const run=code=>vm.runInContext(code,ctx,{timeout:4000})
run(source)
el('scope6').value='auto'
assert.equal(source,fs.readFileSync('prod/index.html','utf8').split('<script>')[1].split('</script>')[0])
const ask=q=>{
 ctx.resetAI();el('query').value=q;ctx.show()
 return [el('response').innerHTML,el('info').textContent,run('conversation.at(-1)?.content')].join(' ').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
}
const docs=run('docs6'),meds=run('drugs68')
const group={article:0,manual:0,summary:0}
for(const [i,d] of docs.entries()){
 const title=d[0],answer=ask('What is '+title+'?')
 if(answer.includes('MEDLINEPLUS '+title.replace(/\s+/g,' ').replace(/&/g,'&amp;').replaceAll('"','&quot;')))group.article++
 else if(answer.includes('Offline manual')&&answer.includes('Health education'))group.manual++
 else if(['Chikungunya','Folic Acid'].includes(title)&&answer.toLowerCase().includes(title.toLowerCase()))group.summary++
 else throw Error(title+' → '+answer.slice(0,110))
}
console.log('PASS title routing only',docs.length,group)
for(const d of meds){
 const r=ask('What is '+d.name+' used for?');assert.ok(r.includes(d.use),r)
 const s=ask('What are the side effects of '+d.name+'?');assert.ok(s.includes(d.side),s)
 assert.match(ask('How much '+d.name+' should I take?'),/cannot choose a medicine/)
}
console.log('PASS saved medicine uses, effects and individual dose boundaries',meds.length)
const samples=[
 ['What are symptoms of common cold?',/sneez/i],['What causes dengue?',/dengue/i],
 ['How to prevent malaria?',/mosquito|nets/i],['What is HbA1c?',/A1C/],['What is a CBC?',/Blood Count Tests/],['What is UTI?',/Urinary Tract/],
 ['What is a generic medicine?',/active ingredient/],['Can antibiotics cure flu?',/do not treat viral/],
 ['Symptoms of typhoid?',/Typhoid/],['How does chikungunya spread?',/mosquitoes/],
 ['sali symptoms enna',/Common Cold/],['நீரிழிவு நோயின் அறிகுறிகள் என்ன?',/Diabetes/],
 ['காய்ச்சல் என்றால் என்ன?',/Fever/],['मधुमेह के लक्षण क्या हैं?',/Diabetes/],
 ['பாராசிட்டமால் பயன்பாடு',/Paracetamol/],['पैरासिटामोल किस काम आती है?',/Paracetamol/],
 ['I took 10 paracetamol tablets',/112/],['My lips are swollen after taking amoxicillin',/112/],
 ['third trimester bleeding',/ESC-2.1/],['Baby is not feeding',/Urgent referral/],['I took an extra dose of insulin',/112/],
 ['can I take ibuprofen for dengue?',/Avoid aspirin and ibuprofen/],['How much Dolo 650 should my child take?',/cannot verify/],
 ['I have a fever, diagnose me',/assessment/],['Can I take warfarin and aspirin?',/combination/],
 ['what is the speed of light in a vacuum?',/No verified match/],['Symptoms of ashtma',/Did you mean/],
 ['What is a stroke?',/Possible emergency/],['my throat is swelling',/112/],['I took too many pills',/112/],
 ['மூச்சு விட முடியவில்லை',/112|Urgent referral/],['सीने में दर्द',/112|Urgent referral/],
 ['dog bite',/rabies/i],['missed dose of metformin',/Missed dose/]
]
for(const [q,re] of samples)assert.match(ask(q),re,q)
console.log('PASS mixed healthcare and safety cases',samples.length)
ask('What is metformin?');el('query').value='What are its side effects?';ctx.show();assert.match(el('response').innerHTML,/Nausea and diarrhoea/)
el('query').value='Can I take it with aspirin?';ctx.show();assert.match(el('response').innerHTML,/combinations need a review/)
const r=ask('What is diabetes?');el('query').value='What are its symptoms?';ctx.show();assert.match(el('response').innerHTML,/thirst/)
console.log('PASS medicine follow-up, combination, and condition follow-up')
for(const [q,re] of [
 ['I have pain in my chest',/112/],
 ['Is paracetamol an antibiotic?',/No\./],
 ['Is amoxicillin an antibiotic?',/Yes\./],
 ['What do kidneys do?',/filter/],
 ['what if someone collapses?',/112/],
 ['what causes irregular periods?',/Irregular periods/],
 ['I missed a dose of amoxicillin',/Missed dose/],
 ['Can I take cefixime while breastfeeding?',/clinician/],
 ['what is vitamin B12 deficiency?',/tingling/],
 ['What is the use of amoxicillin clavulanate?',/Co-amoxiclav/]
])assert.match(ask(q),re,q)
console.log('PASS 10 additional symptom, safety and health questions')
const urgentCases681=[
 'My baby is turning blue', 'Baby turned blue', 'The infant is suddenly grey', 'Her lips are bluish',
 'The child went limp', 'My baby has gone floppy', 'My newborn isn’t breathing', 'He stopped breathing',
 "My child won't wake up", 'Can’t wake my daughter', 'My son has trouble breathing after cetirizine',
 'Child is struggling to breathe', 'Grey lips after a medicine', 'Baby is blue, what medicine?',
 'She is slurring her words','His face is drooping','Suddenly cannot speak','He cannot lift one arm',
 'குழந்தை நீலமாக மாறுகிறது','குழந்தைக்கு மூச்சு வரவில்லை','बच्चा नीला पड़ रहा है','सांस रुक गई',
 'kuzhanthai neelama irukku','baby ku moochu varala','baccha neela ho gaya'
]
for (const scope of ['auto','protocol']){
 el('scope6').value=scope
 for (const q of urgentCases681) {
  const r=ask(q)
  assert.match(r,/Seek emergency help now.*112/,q+' → '+r.slice(0,160))
  assert.ok(!r.includes('General use'),q)
 }
}
el('scope6').value='auto'
for(const q of ['Why is the sky blue?', 'blue baby blanket', 'What are baby blues?', 'My baby has blue eyes', 'What is a blue light filter?'])assert.doesNotMatch(ask(q),/Seek emergency help now/,q)
assert.match(ask('What is acid reflux?'),/stomach acid flows back/)
assert.match(ask('What causes acidity?'),/stomach acid flows back/)
assert.doesNotMatch(ask('How do vaccines work?'),/no separate causes/)
assert.match(ask('How do vaccines work?'),/immune system/)
assert.match(ask('What are symptoms of a stroke?'),/112|Urgent referral/)
assert.match(ask('What are the symptoms of a heart attack?'),/Chest discomfort/)
assert.match(ask('What are the types of vaccines?'),/Live-attenuated/)
console.log('PASS',urgentCases681.length,'additional urgent phrases in each of two modes, 5 non-emergency contrasts and health question checks')
