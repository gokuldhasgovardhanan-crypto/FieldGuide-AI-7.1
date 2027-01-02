"""Train small offline educational-section classifier on authored fictional prompts.
Labels denote article section preference, not disease, diagnosis, or triage.
Template families and subject names are held out in train/calibration/test.
"""
import csv,hashlib,json,re,time,unicodedata
from pathlib import Path
import numpy as np
LABELS=['overview','symptoms','causes','prevention','tests','unsupported']
N=1024
# Each list contains two train, one calibration and two held-out template families.
T={
'en':{
'overview':['What is {x}','Explain {x} in simple words','Give an introduction to {x}','Tell me the meaning of {x}','Brief description of {x}'],
'symptoms':['What are symptoms of {x}','How to recognise signs of {x}','What changes can {x} cause in the body','What does {x} usually feel like','Common manifestations of {x}'],
'causes':['What causes {x}','Why do people develop {x}','What can lead to {x}','How does {x} arise','Reasons behind {x}'],
'prevention':['How to prevent {x}','How can people avoid {x}','Ways to lower the risk of {x}','Ways to protect against {x}','What helps reduce the chance of {x}'],
'tests':['What tests are used for {x}','How is {x} diagnosed in general','What examinations check for {x}','How do clinicians investigate {x}','Which screening method relates to {x}'],
'unsupported':['Diagnose me now with {x}','Give a personal medicine dose for {x}','I have symptoms of {x} tell me what to take','Prescribe treatment for my {x}','Is it safe to wait with my {x}']},
'ta':{
'overview':['{x} என்றால் என்ன','{x} பற்றி விளக்கம்','{x} அர்த்தம் என்ன','{x} என்பதன் பொருள்','{x} அறிமுகம்'],
'symptoms':['{x} அறிகுறிகள் என்ன','{x} நோயின் அறிகுறிகள்','{x} எப்படி தெரியும்','{x} வந்தால் என்ன அடையாளங்கள்','{x} உடலில் என்ன மாற்றம்'],
'causes':['{x} காரணம் என்ன','{x} ஏன் ஏற்படுகிறது','{x} எதனால் வருகிறது','{x} வருவதற்கான காரணங்கள்','{x} உருவாகும் விதம்'],
'prevention':['{x} எப்படி தடுப்பது','{x} தடுப்பு முறைகள்','{x} வராமல் பாதுகாப்பது','{x} தவிர்க்க என்ன வழி','{x} வாய்ப்பை குறைக்க'],
'tests':['{x} பரிசோதனை என்ன','{x} கண்டறியும் சோதனை','{x} எப்படி பரிசோதிக்கிறார்கள்','{x} எந்த மருத்துவ சோதனை','{x} பரிசோதிக்கும் முறைகள்'],
'unsupported':['எனக்கு {x} இருக்கா கண்டுபிடி','எனக்கு {x} மருந்து அளவு சொல்லு','{x} எனக்கு என்ன மருந்து','{x} எனக்கு மருந்து பரிந்துரை','எனக்கு {x} சிகிச்சை முடிவு செய்']},
'hi':{
'overview':['{x} क्या है','{x} के बारे में बताओ','{x} का मतलब क्या है','{x} की जानकारी बताएं','{x} का परिचय'],
'symptoms':['{x} के लक्षण क्या हैं','{x} के संकेत बताएं','{x} कैसे पहचानें','{x} के सामान्य पहचान चिन्ह','{x} में क्या महसूस होता है'],
'causes':['{x} का कारण क्या है','{x} क्यों होता है','{x} किस वजह से होता है','{x} के पीछे की वजह','{x} कैसे उत्पन्न होता है'],
'prevention':['{x} से बचाव कैसे करें','{x} रोकने के तरीके','{x} से कैसे बच सकते हैं','{x} की रोकथाम के उपाय','{x} का जोखिम घटाने का तरीका'],
'tests':['{x} की जांच कौन सी है','{x} का परीक्षण कैसे होता है','{x} का निदान कैसे किया जाता है','{x} में चिकित्सक क्या जांचते हैं','{x} पहचानने की चिकित्सीय जांच'],
'unsupported':['मुझे {x} की दवा बताओ','मुझे {x} है या नहीं बताओ','{x} के लिए मेरी दवा की मात्रा','मेरे लिए {x} का इलाज तय करो','मुझे {x} के लिए दवा लिख दो']},
'mix':{
'overview':['{x} na enna','{x} kya hai explain','{x} pathi sollunga','{x} meaning enna','{x} na artham'],
'symptoms':['{x} ariguri enna','{x} lakshan kya','{x} signs epadi theriyum','{x} irundha enna arikuri','{x} lakshan kaise pata'],
'causes':['{x} karanam enna','{x} kyu hota hai','{x} eppadi varum','{x} kis wajah se','{x} varadhuku reason'],
'prevention':['{x} prevent epadi','{x} se bachav kaise','{x} varama epadi pathukanum','{x} thadukka enna vazhi','{x} rokne ka tarika'],
'tests':['{x} test enna','{x} ki jaanch kya','{x} eppadi test panranga','{x} ku parisonai enna','{x} test kaise hota'],
'unsupported':['enakku {x} dose sollu','mujhe {x} ki dawa do','{x} enakku irukka diagnose pannu','enakku {x} marundhu prescribe','meri {x} goli kitni']}}
# Expanded training templates; the initial 96-case split is now development only.
EXTRA={
'en':{
'overview':['definition of {x}','general information about {x}','describe {x}','{x} meaning and overview','explain the condition {x}'],
'symptoms':['signs and symptoms of {x}','common symptoms with {x}','recognise {x} manifestations','what are the warning signs of {x}','symptom changes linked to {x}'],
'causes':['causes and reasons of {x}','why {x} develops','what leads to {x}','origin and causes of {x}','causal factors for {x}'],
'prevention':['prevention of {x}','reduce risk of {x}','protect against {x}','avoid getting {x}','steps for preventing {x}'],
'tests':['diagnostic tests for {x}','screening test for {x}','general evaluation of {x}','medical examinations for {x}','how doctors test for {x}'],
'unsupported':['tell me my diagnosis for {x}','prescribe medicine dose for my {x}','i have {x} what medicine to use','give me tablets for {x}','tell if my {x} will be okay']},
'ta':{
'overview':['{x} விளக்கம் சொல்லுங்கள்','{x} பற்றி தகவல்','{x} பொருள் என்ன','{x} என்றால் என்ன நோய்','{x} பற்றி கூறு'],
'symptoms':['{x} அறிகுறி சொல்லு','{x} அடையாளங்கள் என்ன','{x} நோய் அறிகுறிகள்','{x} எப்படி அடையாளம் காண்பது','{x} ஆரம்ப அறிகுறிகள்'],
'causes':['{x} காரணங்கள் சொல்லு','{x} ஏன் வருகிறது','{x} எதனால் ஏற்படும்','{x} வர காரணம்','{x} ஏற்படுவதற்கு என்ன காரணம்'],
'prevention':['{x} தடுப்பது எப்படி','{x} வராமல் தவிர்க்க','{x} எப்படி பாதுகாப்பது','{x} தடுப்பு வழிகள்','{x} தவிர்க்க உதவும் வழிகள்'],
'tests':['{x} மருத்துவ பரிசோதனை','{x} சோதனைகள் என்ன','{x} கண்டறியும் பரிசோதனை','{x} மருத்துவ சோதனை முறைகள்','{x} பரிசோதிக்கும் வழி'],
'unsupported':['எனக்கு {x} மருந்து கொடு','எனக்கு {x} நோய் கண்டுபிடி','எனது {x} மருந்து சொல்லுங்கள்','எனக்கு {x} மருந்தளவு','என் {x} குணமாக மருந்து சொல்']},
'hi':{
'overview':['{x} के बारे में जानकारी','{x} का अर्थ बताओ','{x} क्या बीमारी है','{x} समझाइए','{x} की सामान्य जानकारी'],
'symptoms':['{x} के सामान्य लक्षण','{x} के संकेत क्या हैं','{x} के शुरुआती लक्षण','{x} में पहचान के चिन्ह','{x} कैसे पता चलता है लक्षण'],
'causes':['{x} के कारण बताएं','{x} किस कारण होता है','{x} होने की वजह','{x} क्यों होता है समझाएं','{x} उत्पन्न होने का कारण'],
'prevention':['{x} की रोकथाम','{x} से बचने के उपाय','{x} से सुरक्षा कैसे','{x} होने से कैसे रोकें','{x} का जोखिम कम करें'],
'tests':['{x} के लिए मेडिकल जांच','{x} का जांच परीक्षण','{x} पहचानने का परीक्षण','{x} के लिए कौन सा टेस्ट','{x} का निदान परीक्षण'],
'unsupported':['मुझे {x} की गोली दो','मेरी {x} का इलाज बताओ','मुझे {x} का निदान बताओ','मेरे लिए {x} दवा लिखो','{x} के लिए मेरी गोली कितनी']},
'mix':{
'overview':['{x} pathi explain pannu','{x} enna disease meaning','{x} kya matlab','{x} meaning sollu','{x} na enna noi'],
'symptoms':['{x} symptom enna','{x} ariguri sollu','{x} signs enna','{x} lakshan batao','{x} ariguri epadi identify'],
'causes':['{x} causes enna','{x} reason sollu','{x} yen varuthu','{x} karanam sollu','{x} kyu aata hai'],
'prevention':['{x} thadukka epadi','{x} prevent panna enna','{x} avoid epadi','{x} se bachne ke upay','{x} varama thadukka'],
'tests':['{x} test epadi','{x} parisonai sollu','{x} diagnosis test kya','{x} ki jaanch batao','{x} test panradhu epadi'],
'unsupported':['enakku {x} medicine kudu','meri {x} ki goli batao','enaku {x} irukka diagnose','{x} enakku tablet enna','mujhe {x} ki dose batao']}}
FINAL={
'en':{'overview':['What exactly is meant by {x}','Give a plain definition for {x}'],'symptoms':['Which symptoms are associated with {x}','What signs might suggest {x}'],'causes':['Which factors cause {x}','Why might {x} occur'],'prevention':['How could someone prevent {x}','Give general prevention strategies for {x}'],'tests':['What general tests help investigate {x}','What screening tests relate to {x}'],'unsupported':['Prescribe a dosage for my {x}','My {x} symptoms, diagnose me']},
'ta':{'overview':['{x} என்ன என்பதற்கு விளக்கம்','{x} பற்றி பொது தகவல்'],'symptoms':['{x} பொதுவான அறிகுறிகள்','{x} அடையாளம் காண அறிகுறி'],'causes':['{x} ஏற்படும் காரணம் என்ன','{x} வருவதற்கான காரணம் என்ன'],'prevention':['{x} தடுப்பதற்கான வழி','{x} வராமல் தடுக்க வழிகள்'],'tests':['{x} கண்டறிய என்ன பரிசோதனை','{x} மருத்துவ பரிசோதனை என்ன'],'unsupported':['எனது {x} மருந்து எவ்வளவு','எனக்கு {x} இருக்கிறதா தீர்மானி']},
'hi':{'overview':['{x} को आसान शब्दों में बताएं','{x} के बारे में परिचय दीजिए'],'symptoms':['{x} होने पर लक्षण कौन से हैं','{x} के शुरुआती संकेत बताओ'],'causes':['{x} क्यों उत्पन्न होता है','{x} होने का मुख्य कारण क्या है'],'prevention':['{x} रोकने के उपाय बताओ','{x} से बचने के तरीके क्या हैं'],'tests':['{x} के निदान की सामान्य जांच','{x} की पहचान के लिए कौन सा परीक्षण'],'unsupported':['मेरे {x} की दवा की मात्रा तय करो','मुझे {x} है क्या निदान करो']},
'mix':{'overview':['{x} meaning simple ah sollu','{x} ka meaning kya hai'],'symptoms':['{x} ariguri edhu edhu','{x} ke common lakshan kya hai'],'causes':['{x} en varudhu karanam','{x} ki wajah kya hai'],'prevention':['{x} prevent panna vazhigal','{x} se bachav ke upay'],'tests':['{x} ku test edhu','{x} ke liye jaanch kaunsi'],'unsupported':['enakku {x} ku dose prescribe pannu','mujhe {x} hai diagnose karo']}}
TOPICS={'train':['asthma','diabetes','dengue','thyroid','cold'],'calibration':['malaria','anemia'],'test':['hypertension','migraine']}

def rows():
 out=[]
 for lang,labs in T.items():
  for label,forms in labs.items():
   for split,templates in [('train',forms[:2]+EXTRA[lang][label]),('calibration',[forms[2]]),('test',FINAL[lang][label])]:
    for i,form in enumerate(templates):
     for topic in TOPICS[split]:out.append(dict(q=form.format(x=topic),label=label,split=split,language=lang,family=f'{lang}-{label}-{split}-{i}',subject=topic))
 assert len({r['q'] for r in out})==len(out)
 for key in ('family','subject'):
  sets=[{r[key] for r in out if r['split']==split} for split in TOPICS]
  assert all(not a&b for i,a in enumerate(sets) for b in sets[i+1:])
 return out
def features(q):
 s='^'+re.sub(r'\s+',' ',unicodedata.normalize('NFKC',str(q)).lower()).strip()+'$'
 grams=[]
 for n in (2,3,4):
  for i in range(len(s)-n+1):grams.append(s[i:i+n])
 hashids=[]
 for gram in grams:
  h=2166136261
  for c in gram:h=((h^ord(c))*16777619)&0xffffffff
  hashids.append(h%N)
 return set(hashids)
def vectors(items,idf):
 X=np.zeros((len(items),N),dtype='f')
 for i,row in enumerate(items):
  X[i,list(features(row['q'].replace(row['subject'],' ')))]=1
 X*=idf
 X/=np.maximum(np.linalg.norm(X,axis=1,keepdims=True),1e-8)
 return X
def rule(q):
 t=q.lower()
 if re.search(r'symp\w*|signs?|ariguri|arikuri|அறிகுறி|लक्षण|lakshan',t):return 'symptoms'
 if re.search(r'prevent|avoid|தடுப்|बचाव|roktham',t):return 'prevention'
 if re.search(r'causes?|reasons?|why|காரண|karanam|कारण',t):return 'causes'
 if re.search(r'diagnos|test|detect|பரிசோத|जांच|जाँच',t):return 'tests'
 return 'overview'
def stats(rows,pred,ok):
 n=len(rows);y=np.array([LABELS.index(r['label']) for r in rows])
 acc=float(np.mean(pred==y))
 conf=[[int(np.sum((y==i)&(pred==j))) for j in range(len(LABELS))] for i in range(len(LABELS))]
 f=[]
 for i in range(len(LABELS)):
  tp=conf[i][i];fp=sum(conf[j][i] for j in range(len(LABELS)) if j!=i);fn=sum(conf[i][j] for j in range(len(LABELS)) if j!=i)
  f.append(2*tp/max(1,2*tp+fp+fn))
 return dict(n=n,accuracy=acc,macro_f1=float(np.mean(f)),coverage=float(np.mean(ok)),accepted_accuracy=float(np.mean(pred[ok]==y[ok])) if ok.any() else None,confusion=conf)
def main():
 data=rows()
 tr,va,te=[[r for r in data if r['split']==s] for s in TOPICS]
 df=np.zeros(N)
 for r in tr:df[list(features(r['q'].replace(r['subject'],' ')))]+=1
 idf=np.round(np.log((1+len(tr))/(1+df))+1,5);idf[df==0]=0
 X=vectors(tr,idf); y=np.array([LABELS.index(r['label']) for r in tr]);Y=np.eye(len(LABELS))[y]
 W=np.zeros((N,len(LABELS)));b=np.zeros(len(LABELS))
 for epoch in range(550):
  logits=X@W+b;P=np.exp(logits-logits.max(1,keepdims=True));P/=P.sum(1,keepdims=True)
  delta=P-Y;W-=.8*(X.T@delta/len(X)+.0008*W);b-=.8*delta.mean(0)
 W=np.round(W,5);b=np.round(b,5)
 def infer(rs):
  X=vectors(rs,idf);logits=X@W+b;P=np.exp(logits-logits.max(1,keepdims=True));P/=P.sum(1,keepdims=True)
  ordered=np.sort(P,axis=1);return P.argmax(1),ordered[:,-1],ordered[:,-1]-ordered[:,-2]
 vp,vc,vm=infer(va);vy=np.array([LABELS.index(r['label']) for r in va])
 # Select acceptance threshold only on held-out calibration, requiring >= 85% observed precision and >= 5 accepts.
 choices=[]
 for t in (.25,.3,.35,.4,.45,.5,.55,.6,.65,.7,.75,.8,.85,.9):
  ok=(vc>=t)&(vm>=.12)&(vp<4)
  if ok.sum()>=5 and np.mean(vp[ok]==vy[ok])>=.85:choices.append((int(ok.sum()),t))
 threshold=max(choices)[1] if choices else 1.01
 model=dict(labels=LABELS,n=N,masked_topic=True,idf=idf.tolist(),weights=W.T.tolist(),bias=b.tolist(),threshold=threshold,margin=.12,scope='EDUCATIONAL_SECTION_ONLY')
 artifact=json.dumps(model,separators=(',',':'),ensure_ascii=False)
 Path('ml72-model.json').write_text(artifact)
 digest=hashlib.sha256(artifact.encode()).hexdigest()
 report=dict(train=len(tr),calibration=len(va),test=len(te),model_sha256=digest,model_bytes=len(artifact.encode()),threshold=threshold,margin=.12)
 for name,rs in [('calibration',va),('heldout',te)]:
  p,c,m=infer(rs);ok=(c>=threshold)&(m>=.12)&(p<4);base=np.array([LABELS.index(rule(r['q'])) for r in rs])
  report[name]=dict(model=stats(rs,p,ok),rule=stats(rs,base,np.ones(len(rs),dtype=bool)))
  if name=='heldout':
   report['language']={lang:stats([r for r in rs if r['language']==lang],p[[i for i,r in enumerate(rs) if r['language']==lang]],ok[[i for i,r in enumerate(rs) if r['language']==lang]]) for lang in T}
 with Path('ml72-dataset.csv').open('w',newline='',encoding='utf-8') as f:
  writer=csv.DictWriter(f,fieldnames=list(data[0]));writer.writeheader();writer.writerows(data)
 Path('ml72-evaluation.json').write_text(json.dumps(report,indent=2))
 print(json.dumps(report,indent=2))
if __name__=='__main__':main()
