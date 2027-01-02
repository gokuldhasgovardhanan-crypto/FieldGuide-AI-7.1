// Source-backed education only. No raw question or record leaves the device.
const drugs68=DRUG_DATA68
let lastDrug68=null
const drugKeys68=drugs68.map(d=>[d.name,...d.alias.split('|')].filter(Boolean).map(plain6))
const topicNames68=new Map(docs6.map((d,i)=>[plain6(d[0]),i]))
const names68={
 'High Blood Pressure':'high blood pressure|ratha azhutham|rattha alutham|உயர் ரத்த அழுத்தம்|உயர் இரத்த அழுத்தம்|हाई बीपी',
 'Common Cold':'common cold|comman cold|commom cold|comon cold|jaladosam|jali|salithollai|சளி|ஜலதோஷம்|सर्दी जुकाम|जुकाम',
 'Diabetes':'diabeties|diabetis|diabets|sugar noi|sarkarai noi|sakkarai noi|சர்க்கரை நோய்|நீரிழிவு நோய்|डायबिटीज|मधुमेह',
 'Diabetes Type 1':'type 1 diabetes|type one diabetes|t1dm','Diabetes Type 2':'type 2 diabetes|type two diabetes|t2dm',
 'Fever':'kaichal|kaaichal|kaichchal|kaychal|bukhar|bukhaar|காய்ச்சல்|बुखार',
 'Dengue':'dengue fever|dengu fever|dengu|டெங்கு காய்ச்சல்|डेंगू बुखार',
 'Anemia':'anaemia|anemea|ரத்த சோகை|இரத்த சோகை|रक्ताल्पता|एनीमिया',
 'Asthma':'asthama|asthma|asthma noi|asthuma|asthma disease|ஆஸ்துமா|अस्थमा',
 'Malaria':'malarial fever|malarai|மலேரியா|मलेरिया','Back Pain':'backache|முதுகு வலி|कमर दर्द',
 'Diarrhea':'diarrhoea|loose motion|loose motions|vayitru pokku|வயிற்றுப்போக்கு|दस्त',
 'Urinary Tract Infections':'uti|urinary infection|urinary tract infection|urine infection|சிறுநீர் தொற்று|मूत्र संक्रमण',
 'A1C':'hba1c|hb a1c|hba1c test|glycated haemoglobin|glycated hemoglobin',
 'Blood Count Tests':'cbc|cbc test|complete blood count|complete blood count test|full blood count',
 'Abdominal Pain':'stomach ache|stomach pain|tummy pain|belly pain|vayiru vali|vayitru vali|வயிற்று வலி|पेट दर्द',
 'Weight Control':'weight loss|reduce weight|lose weight|healthy weight',
 'Menstruation':'menstrual cycle|periods|மாதவிடாய்|मासिक धर्म',
 'Headache':'headaches|head ache|head pain|thalai vali|thalaivali|தலைவலி|सिर दर्द|सिरदर्द',
 'Sore Throat':'throat pain|தொண்டை வலி|गले में दर्द',
 'Cough':'irumal|இருமல்|खांसी|खाँसी','Chickenpox':'chicken pox|சின்னம்மை|चिकनपॉक्स',
 'Polycystic Ovary Syndrome':'pcos|pcod|polycystic ovarian syndrome|பிசிஓஎஸ்|पीसीओएस',
 'Nausea and Vomiting':'vomiting|vomitting|nausea|vaandhi|வாந்தி|उल्टी',
 'Acne':'pimples|pimple|முகப்பரு|मुंहासे','Period Pain':'period cramps|menstrual cramps|माहवारी का दर्द',
 'Pneumonia':'pnumonia|நிமோனியா|निमोनिया','Flu':'influenza|seasonal flu',
 'Tuberculosis':'tb disease|tuberculous disease|காசநோய்|टीबी',
 'Depression':'மனச்சோர்வு|अवसाद','Anxiety':'பதட்டம்|चिंता',
 'Antibiotic Resistance':'antibiotic resistance',
 'Drug Safety':'medication safety|medicine safety','Drug Reactions':'adverse drug reactions|drug allergy|drug reactions',
 'Vitamin D Deficiency':'low vitamin d|vitamin d deficiency','Kidney Stones':'kidney stone|renal stone|சிறுநீரக கல்',
 'Heartburn':'heartburn|acid reflux|acid regurgitation|acid indigestion|நெஞ்செரிச்சல்|सीने में जलन','Thyroid Diseases':'thyroid problems|தைராய்டு|थायराइड',
 'Vaccines':'vaccines|vaccine|தடுப்பூசி|टीका','Cholesterol':'cholestrol|கொழுப்பு சத்து'
}
for(const [name,list] of Object.entries(names68))if(topicsIndex6.has(name))for(const term of list.split('|'))map6.set(plain6(term),topicsIndex6.get(name))
// Do not turn a commonplace noun into a drug match.
map6.delete('speed')
const in68=(s,key)=>(' '+s+' ').includes(' '+key+' ')
const link68=(label,url)=>'<a href="'+esc9(url)+'" target="_blank" rel="noopener noreferrer">'+esc9(label)+' ↗</a>'
const resources68=()=>'<div class="links68">'+link68('Medicine A–Z','https://www.nhs.uk/medicines/')+link68('Drugs and supplements','https://medlineplus.gov/druginformation.html')+link68('Health topics','https://medlineplus.gov/healthtopics.html')+'</div>'
function panel68(title,body,extra='',urgent=false){
 memory6=null;last60=null;lastHealth5='';clinicalThread=true;conversation=[];drawTurns();run6++
 $('suggest6').replaceChildren()
 $('response').innerHTML='<article class="panel answer6 care68'+(urgent?' danger':'')+'"><small>'+(urgent?'URGENT ACTION':'HEALTH &amp; MEDICINE · OFFLINE')+'</small><h2>'+esc9(title)+'</h2><p>'+esc9(body)+'</p>'+extra+'</article>'
 $('response').scrollIntoView({block:'nearest'});return true
}
// Check severe symptoms before medicine lookup, including in protocol mode.
// See RELEASE.md for references and test limitations. No diagnosis is inferred.
function dangerSigns681(t){
 const colourText=t.replace(/\b(?:blue|bluish|grey|gray|purple) (?:eyes?|eyed|eyeglasses|blankets?|shirts?|clothes|hair|toys?|dresses?|hats?|socks?|pills?|tablets?)\b/g,'')
 const colour=/\b(?:lips?|tongue|skin|face|gums?|mouth|baby|child|infant|newborn|toddler|son|daughter|he|she|patient) (?:(?:is|are|has|have|was|were|s|now|suddenly|going|gone|getting|turning|turned|turns?|looks?|looking|went|becoming|became|very|all|a|bit) ){0,6}(?:blue|bluish|grey|gray|greyish|grayish|purple)\b|\b(?:blue|bluish|grey|gray|purple) (?:lips?|skin|face|tongue|gums?|around (?:the |his |her )?mouth)\b|\b(?:turning|turned|going) (?:blue|bluish|grey|gray)\b/.test(colourText)
 const breathing=/\b(?:(?:stopped|stops|stop|not|isn t|isnt|is not|no longer|hardly|barely|trouble|difficulty|problems? with) breathing|breathing (?:stopped|has stopped|stops|very hard)|no breath(?:ing)?|can t (?:catch (?:my|his|her) breath|breathe)|cannot breathe|struggling to breathe|struggles to breathe|hard to breathe|fighting for (?:air|breath)|turning blue|shortness of breath|choking|gasping)\b/.test(t)
 const responsive=/\b(?:(?:can t|cant|cannot|couldn t|unable to|won t|wont|will not|doesn t|doesnt|does not|hard to|difficult to) wake(?: up)?|not waking|won t respond|(?:baby|infant|newborn|toddler|child|son|daughter) (?:is |went |has gone |feels |suddenly |very |completely |seems |gone |become |became ){0,4}(?:floppy|limp|motionless))\b/.test(t)
 const stroke=/\b(?:slurr(?:ed|ing) (?:his |her |my |their )?(?:speech|words)|speech (?:is |sounds |has become )?slurred|(?:face|mouth) (?:is |has |suddenly ){0,3}(?:drooping|drooped|droops)|(?:one|left|right) side of (?:the |his |her |my )?face (?:is )?(?:weak|drooping|droops)|sudden(?:ly)? (?:weakness|numbness|can t speak|cannot speak|unable to speak|trouble speaking|can t move|cannot move)|(?:can t|cannot|unable to) (?:move|lift|raise) (?:one|my left|my right|his left|his right|her left|her right) arm|having a stroke)\b/.test(t)
 const local=/(?:குழந்தை|பாப்பா|உதடு|முகம்|தோல்|நாக்கு).{0,32}நீல|மூச்சு (?:வரல|வரவி|நின்ற|நிற்க|விடல|விடவி|இல்ல)|(?:बच्च|शिशु|होंठ|चेहरा|त्वचा).{0,32}नील|(?:सांस|साँस) (?:रुक|बंद|नही)|(?:baby|kuzhanthai|kulanthai|paapa|papa|udhadu|kulandhai).{0,25}(?:neela|neela[mn]|blue aag)|(?:moochu|mochu) (?:varal|varavil|illa|ninnu|vidala)|(?:bachcha|bacha|baccha|baby|honth).{0,18}(?:neela|nila|neele)|saans (?:ruk|nahi|band)/.test(t)
 return colour||breathing||responsive||stroke||local
}
function urgent68(q){
 const text=plain6(q)
 const poison=/\b(overdos\w*|over dose|wrong (medicine|medication|tablets?|pills?)|(?:took|taken|swallowed|given|ate|had) (?:way |far )?(?:too (?:many|much)|extra|an extra|double|more than)|(?:baby|child|toddler|kid) (?:has )?(?:swallowed|ate|drank)|(?:took|swallowed|ate|taken) (?:all|a handful|a bottle|a strip)|(?:took|swallowed|taken) \d+ (?:pills?|tablets?|capsules?))\b|அதிகமாக.*மாத்திரை|அதிக.*மருந்து|ज्यादा दवा|बहुत सारी गोलि|overdose|neraya mathirai/.test(text)
 const severe=/\b(anaphylaxis|throat closing|can t breathe|cant breathe|gasping|choking|unable to breathe|blue lips|tongue (?:is )?(?:swollen|swelling)|swollen (?:tongue|lips|throat)|(?:lip|lips|throat) (?:is |are )?swell\w*|swelling (?:of |in )?(?:the |my )?(?:lips|throat|tongue)|unresponsive|not waking up|passed out|coughing up blood|vomiting blood|self harm|kill myself|want to die|heart attack now|moochu vida mudiyala|moochu thinaral|nenju vali|saans nahi aa rahi)\b|மூச்சு (?:திணறல்|விட முடிய)|மூச்சுத்திணறல்|மார்பு வலி|सांस नहीं|साँस नहीं|सांस लेने में (दिक्कत|तकलीफ)|सीने में दर्द/.test(text)
 const exposure=/\b(?:took|taken|swallowed|ate|consumed|given|drank|injected)\b.{0,45}\b(?:[2-9]|[1-9]\d+|two|three|four|five|six|seven|eight|nine|ten|many|multiple)\b.{0,42}\b(?:pills?|tablets?|doses?|capsules?|strips?|bottles?)\b|\b(?:took|swallowed|taken|ate|consumed|injected)\b.{0,30}\b(?:too much|twice by mistake|more than prescribed|extra dose|whole strip|whole bottle|a lot of)\b|\b(?:accidentally|mistakenly|by mistake)\b.{0,35}\b(?:took|taken|swallowed|drank|ate|injected)\b|\b(?:double dose|overdosed|pills? at once|too many tablets|too much paracetamol)\b/.test(text)
 const red=/\b(?:lip|lips|mouth|throat|face|tongue)\b.{0,20}\b(?:swollen|swelling|closing|swelled|tightening)\b|\b(?:pain (?:in|across) (?:my |the |his |her )?chest|chest discomfort|chest heaviness|tight chest|chest feels tight|chest hurts|severe chest discomfort|struggling for breath|can not breathe|unable to swallow|cannot swallow|cannot wake|not responding|difficulty in breathing|breathing problem|breathing difficulty|persistent vomiting|severe allergic reaction|severe trouble breathing|severe stomach pain|collapsed|collapses|face drooping|sudden confusion|possible heart attack|having a heart attack|think i am having a heart attack|heart attack symptoms now|passed out|coughing blood|unconscious|seizures?|vomiting blood)\b|மூச்சு விட சிரமம்|सांस लेने में परेशानी|साँस लेने में दिक्कत|மூச்சு திணற/.test(text)
 if(!poison&&!severe&&!exposure&&!red&&!dangerSigns681(text))return false
 lastDrug68=null
 let local=/[\u0b80-\u0bff]/.test(q)||state.language==='ta'?'இந்தியாவில் உடனே 112 அழைக்கவும். ': /[\u0900-\u097f]/.test(q)||state.language==='hi'?'भारत में तुरंत 112 पर कॉल करें। ':''
 return panel68('Seek emergency help now',local+'If this is happening or an overdose is possible, call 112 in India or your local emergency service now. Do not wait for another answer.'+(poison||exposure?' Do not wait for symptoms. Keep the medicine package for the emergency team. Do not induce vomiting.':''),'<div class="links68"><a href="tel:112">Call 112 in India</a>'+link68('Emergency reference',poison||exposure?'https://www.nhs.uk/conditions/poisoning/':'https://112.gov.in/')+'</div>',true)
}
const medSafe68='Ask a pharmacist or clinician to review the exact product, strength, other medicines, allergies and health conditions. Do not start, stop or change treatment based on this answer.'
function drugAnswer68(index,personal=false){
 const drug=drugs68[index];lastDrug68=index
 const detail='<div class="facts68"><b>General use</b><p>'+esc9(drug.use)+'</p><b>Possible side effects</b><p>'+esc9(drug.side)+'</p></div>'
 const url=drug.url
 return panel68(personal?'Check with a clinician or pharmacist':drug.name,personal?'I cannot choose a medicine, calculate a personal dose or confirm whether this is safe for you.':'General information about the active ingredient. Check the name on the packet.',
 (personal?'<h3>'+esc9(drug.name)+'</h3>':'')+detail+'<p>Only selected effects are shown. '+medSafe68+'</p><small>For trouble breathing, swelling of the tongue or suspected overdose, seek emergency help immediately.</small><div class="links68">'+link68(url.includes('medlineplus')?'MedlinePlus':'NHS medicine guide',url)+(index===0?link68('Acetaminophen safety','https://medlineplus.gov/druginfo/meds/a681004.html'):'')+link68('Medicine safety','https://medlineplus.gov/drugsafety.html')+'</div>')
}
function drugDirectory68(){
 dialog('Medicine guide','<section class="care68"><p>Search by active ingredient. These short summaries cover uses and selected side effects. Local brands and strengths vary.</p><label>Find a medicine<input type="search" id="drugQ68" autocomplete="off" placeholder="Try metformin or cetirizine"></label><small id="drugN68" role="status"></small><div id="drugRows68"></div>'+resources68()+'</section>')
 const input=$('drugQ68'),box=$('drugRows68')
 input.oninput=()=>{
 const q=plain6(input.value);box.replaceChildren()
 const ids=drugs68.map((_,i)=>i).filter(i=>drugKeys68[i].some(k=>k.includes(q))).sort((i,j)=>drugs68[i].name.localeCompare(drugs68[j].name))
 $('drugN68').textContent=ids.length?ids.length+' of '+drugs68.length+' saved medicines · English':'No local match. Check the ingredient name or try an online index below.'
 for(const i of ids){
 const b=document.createElement('button');b.className='row9';b.type='button';b.textContent=drugs68[i].name+'  ›'
 b.onclick=()=>{modal.close();ask('What is '+drugs68[i].name+' used for?')};box.append(b)
 }
 };input.oninput();input.focus()
}
function intent68(t){
 if(/side effects|பக்க விளை|दुष्प्रभाव/.test(t))return 'overview'
 if(/symp\w*|signs?|ariguri|arikuri|அறிகுறி|लक्षण|lakshan/.test(t))return 'symptoms'
 if(/prevent|avoid|தடுப்|बचाव|roktham/.test(t))return 'prevention'
 if(/causes?|reasons?|why|காரண|karanam|कारण/.test(t))return 'causes'
 if(/diagnos|test|detect|பரிசோத|जांच|जाँच/.test(t))return 'diagnosis'
 if(/complications?/.test(t))return 'complications'
 if(/risk/.test(t))return 'risk'
 if(/treat|manage|சிகிச்சை|इलाज/.test(t))return 'treatment'
 return 'overview'
}
function recommend68(t){
 const words=t.split(' ').filter(x=>x.length>=5&&!/^(symptoms|causes|treatment|health|medical|medicine|symptom|diagnosis|please|explain|about|disease|condition|medications|medicine|medicines|prevention|tests|signs|which|could|would|should|treat|tablets|tablet|effects|drugs|after|before|there|where|these|their|those|blood|today|common)$/.test(x))
 if(!words.length||words.length>7)return []
 const ids=[]
 for(const [key,i] of topicNames68)if(!key.includes(' ')&&words.some(w=>w!==key&&similar60(w,key)>0))ids.push(i)
 return ids.slice(0,4)
}
// Prefer a matching question heading inside the identified article rather
// than guessing which section the person meant from a single keyword.
function heading681(id,t){
 const key=text=>plain6(text).replace(/\b(?:a|an|the)\b/g,'').replace(/ +/g,' ').trim()
 const k=key(t)
 const i=docs6[id][3].findIndex(([h])=>h.includes('?')&&key(h)===k)
 if(i<0)return false
 readMed6(id,i)
 return true
}
function clinical68(q,a){
 const t=plain6(q),prior=lastDrug68;lastDrug68=null
 if(a.escalate||$('scope6').value!=='auto')return false
 if(/\b(?:dog|cat|bat|monkey|stray dog|animal) (?:has |just )?(?:bite|bit|bitten|scratched|scratch)|bitten by (?:a |an )?(?:dog|cat|bat|monkey|animal)|நாய் கடி|நாய் கடித்த|कुत्ते ने काटा|nai kadich/.test(t)){
 return panel68('Possible rabies exposure','Wash the wound with soap and running water for 15 minutes immediately. Seek urgent medical assessment now for rabies prevention. Do not wait for symptoms. For severe injury, call emergency services.',link68('CDC · Rabies prevention','https://www.cdc.gov/rabies/prevention/index.html'),true)
 }
 if(/\b(dengue|dengu)\b|டெங்கு|डेंगू/.test(t)&&/ibuprofen|aspirin|painkiller|nsaid|diclofenac|naproxen/.test(t)){
 return panel68('Suspected dengue needs medical review','Avoid aspirin and ibuprofen for suspected dengue because of bleeding risk. Seek medical assessment promptly. If already prescribed these medicines, contact the prescriber urgently for instructions. Severe abdominal pain, repeated vomiting or bleeding need emergency care.',link68('CDC · Dengue','https://www.cdc.gov/dengue/treatment/index.html'))
 }
 const matches=[]
 drugKeys68.forEach((keys,i)=>{if(keys.some(k=>in68(t,k)))matches.push(i)})
 if(in68(t,'amoxicillin clavulanate')||in68(t,'amoxicillin clavulanic acid')){
 const i=matches.findIndex(id=>drugs68[id].name==='Amoxicillin')
 if(i>=0)matches.splice(i,1)
 }
 if(!matches.length&&prior!==null&&/^(?:(?:and|what are|how about|what about|tell me|its|the|any|what is|what s) )*(?:its |the )?(?:side effects?|uses?|risks?|adverse effects?|dose|dosage|precautions?|interactions?|what is it used for|can i take it|பக்க விளைவுகள்|दुष्प्रभाव)(?: of (it|this))?$/.test(t))matches.push(prior)
 const personal=/\b(my|me|i|you|patient|he|she|we|baby|children|child|kids?|toddler|infant|newborn|pregnan\w*|breastfeed\w*|nursing|allergic|allergy to|safe to|suitable|how (?:much|many|often|long)|how to (?:take|use|give)|should|can (?:it|this)|can be taken|dose|doses|dosage|mg|mcg|ml|kg|units?|per day|missed|skip|stop|start|switch|daily|twice|prescribe|best|before|after|when to|with food|enakku|enaku|edukalama|sapidalama|evlo|evvalavu|mujhe|kitna|le sakte|mera|meri|allergies)\b|\d|எனக்கு|குழந்தை|கர்ப்ப|எவ்வளவு|எடுக்கலாமா|முடியுமா|मुझे|बच्च|गर्भ|कितनी|कितना|ले सकत/.test(t)
 if(prior!==null&&(matches.length===0||!matches.includes(prior))&&/^(?:can i |is it safe to |should i |may i )?(?:take|combine|mix|use) (?:it|this|that) with|^what about taking it with|^can i also take|^can i take .+ with (?:it|this|that)/.test(t))matches.push(prior)
 const interacting=/\b(together|interaction\w*|mix|combine|combination|along with|with alcohol|and alcohol)\b/.test(t)
 const rx=/\b(?:can|should|could|may|shall) (?:i|we|she|he|they) (?:take|give|mix|use)\b|\b(?:what|which) (?:can|should) i take\b|\b(medicines?|medications?|drugs?|doses?|dosage|prescri\w*|tablets?|capsules?|syrup|pills?|injections?|antibiotics?|painkillers?|mg|mcg|mathirai|maathirai|marunthu|marundhu|dawa|dawai|goli|side effects?|dolo|crocin|calpol|\w{4,}(?:pril|sartan|olol|statin|gliptin|mycin|cillin|prazole|cycline|fenac|flozin|oxacin|zepam))\b|மருந்த|மாத்திரை|दवा|गोली/.test(t)
 if(matches.length>1||prior!==null&&/\b(?:it|this|that) with\b/.test(t)||interacting&&(matches.length||rx)){
 return panel68('Medicine combinations need a review','One medicine can change how another works or increase its side effects. I cannot confirm whether a combination is safe. '+medSafe68,'<div class="links68">'+link68('FDA · Drug interactions','https://www.fda.gov/drugs/resources-you-drugs/drug-interactions-what-you-should-know')+'</div>'+resources68())
 }
 if(matches.length===1){
 if(/^(?:is|does) .+ (?:an )?antibiotic$/.test(t)){
 const d=drugs68[matches[0]]
 const anti=/antibiotic|antimicrobial/i.test(d.use)||d.name==='Amoxicillin'
 return panel68(d.name, (anti?'Yes. ':'No. ')+d.use+' A pharmacist can verify the ingredients on the product label.',link68('Medicine reference',d.url))
 }
 if(/missed|miss a dose|forgot|skipped/.test(t))return panel68('Missed dose · '+drugs68[matches[0]].name,'Instructions depend on the exact formulation and the time since the dose. Read the missed-dose section of the product leaflet or contact a pharmacist now. Do not guess a replacement dose.',link68('Medicine reference',drugs68[matches[0]].url))
 if(/\binsulin resistance\b/.test(t)&&!personal)return false
 return drugAnswer68(matches[0],personal||/\b(safe|with|use for|contraindication|for (?:fever|pain|cold|cough)|rash after)\b/.test(t))
 }
 if(/\bantibiotics?\b/.test(t)&&/\b(cold|flu|viral|virus|viruses)\b/.test(t)){
 return panel68('Antibiotics and viruses','Antibiotics target bacteria. They do not treat viral colds or flu. A clinician can assess whether a bacterial infection needs treatment. Do not share or reuse a previous prescription.',link68('NHS · Antibiotics','https://www.nhs.uk/conditions/antibiotics/'))
 }
 if(/\bgeneric (drugs?|medicines?|medications?)\b/.test(t)&&!personal)return panel68('Generic medicines','A generic medicine has the same active ingredient as its reference medicine. Names and inactive ingredients can differ. Ask a pharmacist to confirm the strength, formulation and suitability before substituting a product.',link68('FDA · Generic medicines','https://www.fda.gov/drugs/generic-drugs/generic-drug-facts'))
 if(/\b(typhoid|tyfoid|enteric fever|chikungunya|chikungunia)\b|டைபாய்டு|சிக்குன்குனியா|टाइफाइड|चिकनगुनिया/.test(t)&&!rx){
 const ty=/typhoid|tyfoid|enteric|டைபாய்டு|टाइफाइड/.test(t)
 return panel68(ty?'Typhoid fever':'Chikungunya',ty?'Typhoid is a serious bacterial illness that can spread through contaminated food or water. Fever, weakness, headache, stomach pain, constipation or diarrhoea are possible. Seek immediate medical care for suspected typhoid.':'Chikungunya is spread by infected mosquitoes. Fever and joint pain are common. Headache, rash and joint swelling can occur. Prevent mosquito bites. A clinician should assess suspected infection because symptoms can overlap with dengue.',ty?link68('CDC · Symptoms','https://www.cdc.gov/typhoid-fever/signs-symptoms/index.html')+' · '+link68('CDC · Spread','https://www.cdc.gov/typhoid-fever/about/index.html'):link68('CDC · Chikungunya','https://www.cdc.gov/chikungunya/about/index.html'))
 }
 if(!rx&&/\b(?:vitamin b ?12|b ?12) deficien|low (?:vitamin )?b ?12\b/.test(t))return panel68('Vitamin B12 deficiency','Too little vitamin B12 may cause anaemia, extreme tiredness, weakness or tingling. A clinician can evaluate symptoms, check blood tests and identify the cause.',link68('NHS · Vitamin B12 and folate','https://www.nhs.uk/conditions/vitamin-b12-or-folate-deficiency-anaemia/'))
 if(!rx&&/irregular (periods?|menstrual cycles?)|periods? (?:are )?irregular/.test(t))return panel68('Irregular periods','Cycle timing may vary with puberty, approaching menopause, stress or a change in weight. Pregnancy and conditions such as PCOS may also be involved. Consult a clinician for a new or persistent change.',link68('NHS · Irregular periods','https://www.nhs.uk/conditions/irregular-periods/'))
 if(!rx&&/function of (the |our )?kidneys?|what do (the |our )?kidneys do|how do (the |our )?kidneys work/.test(t))return panel68('How kidneys work','Your kidneys filter your blood. They remove waste and extra water to make urine, and help balance minerals and fluid in the body.',link68('NIDDK · Kidney function','https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work'))
 const noun=t.replace(/^(?:(?:what is|what are|tell me about|explain|define|describe|overview of|a|an|the) )+/,'').replace(/ (?:meaning|definition|in simple words|kya hai|enna|என்ன|क्या है)$/,'')
 const canonical=topicNames68.get(noun)
 if(canonical!==undefined&&!exact6(q)&&!/(?:^| )(?:anc|hbnc|muac|newborn|ors|immunisation schedule)(?: |$)/.test(t))return section6(canonical,'overview')
 if(/^(?:(?:i|we) )?(?:missed|miss a dose|forgot|skipped)|missed (?:a |my )?dose/.test(t)&&rx)return panel68('Missed medicine','Instructions depend on the medicine, formulation and the time since the dose. Check the missed-dose section of its leaflet or contact a pharmacist now. Do not guess a replacement dose.',resources68())
 if(rx&&!exact6(q)){
 if(/^(what (are|is) |explain |define )?(an )?antibiotics?$/.test(t))return section6(topicsIndex6.get('Antibiotics'),'overview')
 if(/^(what (are|is) |explain |define )?(drug|medicine|medication) side effects?$/.test(t))return section6(topicsIndex6.get('Drug Reactions'),'overview')
 if(/\b(anc|immunisation|hbnc|bcg|muac|ors|vaccine|vaccination|td)\b/.test(t)&&!a.refused)return false
 return panel68('Medicine safety · SCP-1.2','I cannot verify a specific product or choose a medicine or dose from this question. Check the active ingredient on the packet and enter its generic name, such as “What is metformin used for?” '+medSafe68,'<button class="outline" onclick="drugDirectory68()">Find a medicine</button>'+resources68())
 }
 if(/^(?:(?:what (?:is|causes)|why do (?:people|we) get|causes of|what leads to|explain) )?(?:(?:stomach |gastric )?acidity|acid reflux)(?: causes)?$/.test(t)){
 return panel68('Acidity and heartburn','If you mean heartburn, it happens when stomach acid flows back up the food pipe. Coffee, fatty or spicy meals, smoking and pregnancy can make it worse. Symptoms can have other causes. Get medical advice if this happens often or swallowing is difficult. For new or severe chest pain, seek emergency help immediately.',link68('NHS · Heartburn and acid reflux','https://www.nhs.uk/conditions/heartburn-and-acid-reflux/'))
 }
 if(/^how (?:do|does) (?:a |the )?(?:vaccine|vaccines|vaccination|immunisation|immunization) work$/.test(t))return section6(topicsIndex6.get('Vaccines'),'overview')
 const ids=topics6(t)
 const wants=intent68(t)
 if(ids.length===1&&!personal&&!exact6(q)&&a.refused&&heading681(ids[0],t))return true
 if(/\b(?:i have|i feel|i am|my|patient|diagnose me|do i have|enakku|enaku|mujhe|mera|meri)\b|எனக்கு|मुझे|मेरे/.test(t)&&(ids.length||healthRequest(q))){
 panel68('Your symptoms need individual assessment','Symptoms alone cannot confirm a diagnosis. Contact a clinician and describe the symptoms, when they began and whether they are getting worse. Seek urgent care if symptoms are severe or worsening quickly. Related topics below are for general information.')
 choices6(ids);return true
 }
 if(education74(q,a,ids,personal))return true
 if(ids.length===1&&!exact6(q)&&!personal&&!/\b(pregnan\w*|child|newborn|danger signs|anc|hbnc|urgent|emergency|ors|how long|days|when|spread|contagious|lasts?|what about)\b/.test(t)){
 const title=docs6[ids[0]][0]
 if((title==='Headache'&&wants==='causes')||!['Common Cold','Dengue','Diabetes','Malaria','Fever','Flu','Cough','Headache','Sore Throat','Dehydration'].includes(title)&&wants!=='overview')return section6(ids[0],wants)
 }
 if(!ids.length&&memory6!==null&&wants!=='overview'&&/^(?:and |its |what about |tell me |what are |what is |the |any )*(?:its |the )?(?:signs|symptoms|causes|risks|risk factors|prevention|tests|complications|treatment|அறிகுறிகள்|காரணம்|लक्षण|कारण|ariguri|lakshan)$/.test(t))return section6(memory6,wants)
 if(!ids.length&&memory6===null&&!exact6(q)&&a.refused&&!lastHealth5&&/symptom|disease|treatment|symtom|syndrom|diagnosis|causes of|health|medical|infection|தொற்று|அறிகுறி|लक्षण/.test(t)){
 const options=recommend68(t)
 if(options.length){
 panel68('Did you mean one of these topics?','Please confirm the spelling before reading a health article. I will not guess which condition you mean.')
 choices6(options);return true
 }
 }
 return false
}
function healthMiss68(){
 return panel68('I need a clearer health topic','Enter one condition, test or active ingredient. You can also use the two offline directories below. For decisions about your own care, ask a qualified clinician.','<div class="links68"><button class="outline" onclick="directory6()">Health topics</button><button class="outline" onclick="drugDirectory68()">Medicines</button></div>'+resources68())
}
function educationalUrgent68(q,a){
 if($('scope6').value!=='auto')return false
 const m=plain6(q).match(/^(?:what is|what are|define|explain|tell me about|what are (?:the )?(?:signs|symptoms) of|symptoms of|signs of) (?:a |an |the )?(.+)$/)
 if(!m)return false
 const id=topicNames68.get(m[1]);if(id===undefined)return false
 if(!a.escalate&&!/^(?:stroke|anaphylaxis|choking|collapsed lung|seizures|opioid overdose|cat scratch disease|animal bites|heart attack|sepsis)$/.test(m[1]))return false
 lastDrug68=null
 section6(id,intent68(plain6(q)))
 $('response').insertAdjacentHTML('afterbegin','<aside class="panel care68 danger"><b>Possible emergency</b><p>If this could be happening now, get urgent medical help. For immediate danger, call 112 in India. Do not wait for an online answer.</p><div class="links68"><a href="tel:112">Call 112</a><button class="outline" onclick="urgent4()">Emergency mode</button></div></aside>')
 return true
}
