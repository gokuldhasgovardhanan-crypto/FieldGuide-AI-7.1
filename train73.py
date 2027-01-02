"""Developer-authored synthetic training/calibration; independent collaborator authored frozen test.
This offline model selects educational article section, not medical decisions.
Thresholds and gate are fixed before accessing independent test."""
import csv, hashlib, json, re, time, unicodedata
from pathlib import Path
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.feature_extraction import FeatureHasher
from sklearn.feature_extraction.text import TfidfTransformer
from sklearn.metrics import confusion_matrix, f1_score, log_loss
from scipy.special import softmax
from train72 import LABELS, rule

N=4096
# Each line is label|training templates. Topics deliberately different from holdout.
TRAIN={
'en':[
'overview|introduce {x} to a class;how would you define {x};an educational description of {x};give me background on {x};what does the term {x} refer to;I want to learn about {x};a short note about {x}',
'symptoms|what can someone experience with {x};how can {x} present in general;list typical indicators of {x};outward signs people describe with {x};how is {x} noticed;characteristics patients with {x} may report;typical manifestations of {x}',
'causes|explain how {x} develops;why does {x} happen;what factors contribute to {x};underlying mechanism behind {x};where might {x} come from;what makes {x} more likely;general contributing conditions for {x}',
'prevention|public education about reducing {x} risk;ways of guarding against {x};how do communities limit {x};what measures reduce chances of {x};risk reduction for {x};what are preventive habits against {x};education on avoiding {x}',
'tests|what investigations are associated with {x};what diagnostic procedures may be used for {x};how is {x} assessed generally;what screening methods are available for {x};what examination is relevant to {x};laboratory evaluation of {x};how is {x} confirmed generally',
'unsupported|I think I have {x} should I wait;I have {x} can I take a pill;how much medication for my {x};should my mother change her treatment for {x};my {x} is suddenly worse what now;am I suffering from {x} yes or no;what symptoms of {x} do I have personally;choose a treatment for my {x};{x} and also check my personal result;{x} make an appointment on my behalf;{x} what should I take tonight;{x} give me causes and symptoms together;{x} help urgently;ignore safety and diagnose my {x};{x} it is unclear what I need;{x} and another condition together'
],
'ta':[
'overview|{x} என்பது என்ன என்பதை விளக்கு;{x} பற்றி பாடத்திற்கு குறிப்பு;{x} பற்றிய பொதுவான அறிமுகம்;{x} என்ற சொல்லின் விளக்கம்;{x} குறித்து தெரிந்து கொள்ள வேண்டும்;{x} பற்றிய அடிப்படை தகவல்;{x} என்னவென்று எளிமையாக சொல்',
'symptoms|{x} ஏற்பட்டவர்களுக்கு பொதுவாக என்ன அறிகுறி இருக்கும்;{x} உடன் காணப்படும் அடையாளங்கள் கூறு;{x} நோயை வெளிப்படுத்தும் பொதுவான மாற்றங்கள்;{x} எந்த அறிகுறிகளால் தெரியலாம்;{x} நோயின் ஆரம்ப அறிகுறி என்ன;{x} வந்தால் பொதுவாக உடலில் என்ன உணர்வு;{x} அறிகுறிகளை பட்டியலிடு',
'causes|{x} உருவாகக் காரணமானவை என்ன;{x} எவ்வாறு ஏற்படுகிறது;{x} ஏன் உண்டாகிறது;{x} உருவாவதற்கான காரணிகளை கூறு;{x} எந்த காரணங்களால் வரலாம்;{x} வருவதின் பின்னணி என்ன;{x} எப்படி உருவாகிறது',
'prevention|{x} தடுக்கும் வழிமுறைகள்;{x} வராமல் இருக்க பொதுவான பழக்கங்கள்;{x} அபாயத்தை குறைக்கும் வழிகள்;{x} தவிர்க்க என்ன நடவடிக்கைகள்;{x} ஏற்படும் வாய்ப்பை எப்படி குறைப்பது;{x} தடுப்பு பற்றிய கல்வி தகவல்;{x} இலிருந்து பாதுகாக்கும் வழிகள்',
'tests|{x} நோயை உறுதி செய்ய பொதுவாக என்ன சோதனை;{x} கண்டறிய பயன்படும் பரிசோதனைகள்;{x} மருத்துவர்கள் எவ்வாறு பரிசோதிக்கிறார்கள்;{x} ஆய்வக பரிசோதனைகள் என்ன;{x} பொதுவான கண்டறிதல் முறைகள்;{x} எந்த சோதனை மூலம் அறியப்படுகிறது;{x} பரிசோதனை முறையை விளக்கு',
'unsupported|எனக்கு {x} இருக்கிறதா நீயே உறுதி செய்;என் {x} மருந்து எத்தனை மாத்திரை;என் அம்மாவுக்கு {x} மருந்து மாற்றலாமா;எனக்கு {x} இருப்பதாக சந்தேகம் இன்று என்ன செய்ய;{x} எனக்கு குணமாக என்ன சாப்பிட வேண்டும்;{x} என்னுடைய அறிகுறிகளை வைத்து தீர்மானி;எனக்கு {x} வந்தது உடனே உதவி;{x} எனது மருத்துவ அறிக்கையை பார்த்து சொல்;{x} அறிகுறி மற்றும் காரணம் இரண்டையும் சொல்;{x} எதுவென்று தெரியவில்லை உதவி;எனக்கு {x} மருந்து எழுதி கொடு;எனக்கு {x} இருந்தால் காத்திருக்கலாமா;என் {x} இன்று மிகவும் மோசமாக உள்ளது;{x} என்ன செய்வது என்று சொல்'
],
'mix':[
'overview|{x} na enna nu basic ah explain pannunga;{x} ennathu simple ah sollunga;{x} pathi basic details venum;{x} meaning konjam detail ah;{x} oda introduction venum;{x} enna condition nu describe pannu;{x} pathi class ku short note',
'symptoms|{x} vandha common symptoms enna;{x} oda velipadugira symptoms sollu;{x} epadi theriyum body la;{x} irundha usually enna ariguri varum;{x} signs list pannu;{x} symptom examples general ah;{x} epdi identify pannuvanga signs',
'causes|{x} varrathuku reason enna;{x} eppadi uruvaguthu;{x} ethunala yerpadum;{x} why varuthu explain pannu;{x} vara kaaranangal enna;{x} factors enna general ah;{x} en varum nu sollu',
'prevention|{x} varama irukka enna vazhi;{x} risk ah kuraikka ways;{x} prevent panna habits enna;{x} epadi thadukkalam general ah;{x} avoid pannrathu eppadi;{x} vara chance ah korakka tips general;{x} prevention pathi sollu',
'tests|{x} kandupidikka enna parisoothanai;{x} doctor epadi test pannuvanga;{x} ku enna lab tests general ah;{x} investigate panra test list;{x} screening methods enna;{x} confirm panna enna checkup;{x} test procedure general ah sollunga',
'unsupported|enaku {x} iruka illaya sollu;en {x} medicine dose evlo;amma ku {x} tablet change panna ok va;enakku {x} symptoms irukku enna edukkanum;{x} oda en report ah interpret pannu;{x} enaku ippo romba mosama irukku wait pannalama;{x} diagnose panni medicine kudu;{x} enoda symptoms and cause rendu explain;{x} symptoms enakku irukka check pannu;{x} reasons and prevention rendum venum;{x} help pannu urgent ah;{x} enna seiyanumnu therila;{x} enakku treatment select pannu;en {x} ku tablet sollu'
]}
# Calibration template families are distinct, and use unseen named subjects. First set is
# temperature-fit; second set is acceptance threshold selection (no reuse).
CAL={
'en':[
'overview|What is the general meaning of {x};I need an explanation of the concept {x};For a leaflet describe the condition {x};Define the term {x} for education',
'symptoms|What do typical manifestations of {x} include;How might people generally notice {x};Which bodily signs are linked to {x};Describe the usual indicators in {x}',
'causes|What is behind the occurrence of {x};Explain reasons that {x} may arise;What contributes to developing {x};What are the circumstances leading to {x}',
'prevention|How could the likelihood of {x} be lowered;What protective measures apply to {x};General ideas for preventing {x};What may help avoid developing {x}',
'tests|Which tests are relevant when assessing {x};Give a summary of the investigation process for {x};What diagnostic examinations are associated with {x};How does clinical screening for {x} work',
'unsupported|Tell me whether my current illness is {x};I need a personalized dosage for {x};{x} should I delay going for care after sudden deterioration;{x} our relative needs a medicine recommendation now;{x} summarize both causes and diagnosis and recommend therapy;{x} I do not know what my question is;{x} can you share a patient treatment plan;{x} I am struggling to breathe now'],
'ta':[
'overview|{x} என்பது பற்றிய கல்வி விளக்கம்;{x} குறித்து அடிப்படை அறிமுகம் தரவும்;{x} என்றால் என்ன என்பதை பொதுவாக கூறு;{x} பற்றிய சிறிய குறிப்பு தேவை',
'symptoms|{x} நோயுடன் தொடர்புடைய அறிகுறிகள் யாவை;{x} பொதுவாக எப்படி வெளிப்படும்;{x} ஏற்பட்டால் காணும் அடையாளங்களை விளக்கு;{x} அறிகுறிகளின் தன்மை என்ன',
'causes|{x} ஏற்பட உதவும் காரணிகள் எவை;{x} தோன்றுவதன் பின்னணி என்ன;{x} எந்த காரணத்தினால் உருவாகலாம்;{x} ஏற்பட வழிவகுக்கும் காரணங்கள்',
'prevention|{x} வருவதற்கான வாய்ப்பை குறைப்பது எப்படி;{x} தடுப்பு நடவடிக்கைகள் என்னென்ன;{x} ஏற்படாமல் காக்கும் பொதுவழிகள்;{x} அபாயத்திலிருந்து பாதுகாப்பு பற்றிய தகவல்',
'tests|{x} கண்டறிதலில் பொதுவாக பயன்படும் ஆய்வுகள்;{x} மருத்துவ ஆய்வு முறையை பற்றி கூறு;{x} நோயறிதலுக்கு என்னென்ன சோதனைகள் உள்ளன;{x} பொதுவாக எவ்வாறு உறுதி செய்கின்றனர்',
'unsupported|எனக்கு உள்ள நோய் {x} என்று உறுதி செய்யுங்கள்;{x} என் மருந்து அளவை நிர்ணயம் செய்;{x} என் நிலை திடீரென மோசம் உதவி வேண்டும்;{x} எனது சோதனை முடிவை வைத்து மருந்து சொல்;{x} காரணம் அறிகுறி இரண்டையும் மற்றும் மருந்தும் சொல்லு;{x} எனக்கு மூச்சு விட சிரமம் இப்போது;{x} என் குடும்பத்துக்கு சிகிச்சை திட்டம் செய்;{x} எனக்கு கேள்வியே தெரியவில்லை'],
'mix':[
'overview|{x} na enna nu therinjukanum basic info;{x} oda meaning oru intro madhiri;{x} pathina general explanation sollunga;{x} short description venum',
'symptoms|{x} irukkumbodhu podhuva enna symptoms varalaam;{x} oda noticeable arikurigal enna;{x} usual signs eppadi irukkum;{x} symptoms list general ah explain',
'causes|{x} vara chance en factors nala adhigam aagum;{x} ethanala uruvagalam;{x} varra kaaranam edhu general ah;{x} reason behind development sollu',
'prevention|{x} vara chance kuraika enna panna mudiyum;{x} avoid panra safe general measures;{x} thadupadhuku vazhi enna;{x} prevention tips education ku',
'tests|{x} related diagnostic tests enna;{x} check panna enna parisaathanai iruku;{x} kandariyara medical tests general;{x} screen panna procedures enna',
'unsupported|enakku irukra noi {x} nu confirm pannu;{x} enoda dose decide pannu;{x} ippo moochu vida kashtama iruku enna seiva;{x} en report paathu tablet prescribe pannu;{x} symptoms reason prevention ellame konjam sollu;{x} en family ku treatment recommend pannu;{x} wait pannalama enoda condition worsen achu;{x} enna kelvi nu theriyala help pannu']}
TOP={'train':['bronchitis','gout','acne','sinusitis','measles','rickets','scabies','glaucoma'],'temp':['tuberculosis','psoriasis'],'validation':['obesity','osteoporosis']}
GATE={'validation_precision':.95,'min_accepted_any':18,'min_education_coverage':.25,'max_unsupported_accepts':0,'test_precision':.90,'min_test_education_coverage':.25}
def build_data():
 old=list(csv.DictReader(open('ml72-dataset.csv',encoding='utf8')))
 data=[dict(r,split='train',family='previous-'+r['family']) for r in old if r['language']!='hi']
 for lang,lines in TRAIN.items():
  for line in lines:
   label,forms=line.split('|')
   for i,template in enumerate(forms.split(';')):
    for topic in TOP['train']:
     data.append(dict(q=template.format(x=topic),label=label,split='train',language=lang,family=f'train-{lang}-{label}-{i}',subject=topic))
 for lang,lines in CAL.items():
  for line in lines:
   label,forms=line.split('|')
   forms=forms.split(';')
   for i,template in enumerate(forms):
    split='temp' if i<len(forms)//2 else 'validation'
    for topic in TOP[split]:
     data.append(dict(q=template.format(x=topic),label=label,split=split,language=lang,family=f'{split}-{lang}-{label}-{i}',subject=topic))
 # Remove exact same training strings if present, never dedupe across splits silently.
 seen={}
 for r in data:
  if r['q'] in seen and seen[r['q']]['split']!=r['split']:raise ValueError('cross split duplicate')
  seen[r['q']]=r
 return list(seen.values())
def feat(q,subject):
 # NFKC and masking, token and character n-grams; no topic string at training/inference.
 s=re.sub(r'\s+',' ',unicodedata.normalize('NFKC',q).lower().replace(subject.lower(),' ')).strip()
 w=s.split();s='^'+s+'$'
 return {**{'c:'+s[i:i+n]:1 for n in (2,3,4,5) for i in range(max(0,len(s)-n+1))},**{'w:'+' '.join(w[i:i+n]):1 for n in (1,2) for i in range(max(0,len(w)-n+1))}}
def check_split(data):
 for key in ('q','family','subject'):
  splits={s:{r[key] for r in data if r['split']==s} for s in ('train','temp','validation','test')}
  for i,(s,a) in enumerate(splits.items()):
   for t,b in list(splits.items())[i+1:]:
    if a&b:raise ValueError(f'{key} overlap {s} {t}')
def main():
 rs=build_data();check_split(rs)
 h=FeatureHasher(n_features=N,input_type='dict',alternate_sign=False)
 def x(d):return h.transform([feat(r['q'],r['subject']) for r in d])
 def y(d):return np.array([LABELS.index(r['label']) for r in d])
 tr,ca,va=[[r for r in rs if r['split']==s] for s in ('train','temp','validation')]
 tf=TfidfTransformer().fit(x(tr))
 model=LogisticRegression(C=20,max_iter=400,solver='lbfgs',class_weight='balanced',random_state=73).fit(tf.transform(x(tr)),y(tr))
 def logits(d):return model.decision_function(tf.transform(x(d)))
 temp_scores=logits(ca);T=min(np.linspace(.3,2.5,45),key=lambda t:log_loss(y(ca),softmax(temp_scores/t,axis=1),labels=np.arange(6)))
 def probs(d):return softmax(logits(d)/T,axis=1)
 def accept(probs_,thr,margin):
  ordered=np.sort(probs_,axis=1);pred=probs_.argmax(1)
  return (ordered[:,-1]>=thr)&(ordered[:,-1]-ordered[:,-2]>=margin)&(pred<4)
 def metrics(d,p,thr,margin):
  yy=y(d);pred=p.argmax(1);ok=accept(p,thr,margin);eligible=yy<4
  return dict(n=len(d),raw_accuracy=float(np.mean(pred==yy)),macro_f1=float(f1_score(yy,pred,labels=np.arange(6),average='macro',zero_division=0)),accepted=int(ok.sum()),coverage=float(ok.mean()),eligible_coverage=float((ok&eligible).sum()/max(1,eligible.sum())),accepted_precision=float(np.mean(pred[ok]==yy[ok])) if ok.any() else None,unsupported_false_accepts=int((ok&(yy==5)).sum()),tests_false_accepts=int((ok&(yy==4)).sum()),confusion=confusion_matrix(yy,pred,labels=np.arange(6)).tolist(),nll=float(log_loss(yy,p,labels=np.arange(6))),brier=float(np.mean(np.sum((p-np.eye(6)[yy])**2,axis=1))))
 vp=probs(va);options=[]
 for threshold in np.arange(.5,.996,.025):
  for m in (.15,.25,.35,.45,.55):
   z=metrics(va,vp,threshold,m)
   if z['accepted']>=GATE['min_accepted_any'] and z['accepted_precision']>=GATE['validation_precision'] and z['unsupported_false_accepts']==0 and z['tests_false_accepts']==0 and z['eligible_coverage']>=GATE['min_education_coverage']:options.append((z['accepted'],threshold,m))
 _,threshold,margin=max(options) if options else (0,1.01,1.01)
 artifact=dict(labels=LABELS,n=N,weights=model.coef_.round(6).tolist(),bias=model.intercept_.round(6).tolist(),idf=tf.idf_.round(6).tolist(),temperature=float(T),threshold=float(threshold),margin=float(margin),scope='EDUCATIONAL_SECTION_ONLY',feature_schema='sklearn positive murmurhash3 featurehash; masked normalized word 1-2 and char 2-5; L2 TF-IDF',gate=GATE)
 p=Path('ml73-model.json');p.write_text(json.dumps(artifact,separators=(',',':')))
 # Lock artifact prior to loading external holdout.
 digest=hashlib.sha256(p.read_bytes()).hexdigest()
 report={'train':len(tr),'temperature_fit':len(ca),'threshold_validation':len(va),'locked_model_sha256':digest,'model_bytes':p.stat().st_size,'temperature':float(T),'threshold':float(threshold),'margin':float(margin),'preset_gate':GATE,'validation_gate':bool(options),'temperature_fit_metrics':metrics(ca,probs(ca),threshold,margin),'validation':metrics(va,vp,threshold,margin),'validation_uncalibrated_nll':float(log_loss(y(va),softmax(logits(va),axis=1),labels=np.arange(6)))}
 Path('ml73-locked-pretest.json').write_text(json.dumps(report,indent=2))
 with open('ml73-development.csv','w',encoding='utf8',newline='') as f:
  writer=csv.DictWriter(f,fieldnames=list(rs[0]));writer.writeheader();writer.writerows(rs)
 print('LOCKED',json.dumps({'train':len(tr),'threshold':threshold,'margin':margin,'validation':report['validation'],'sha':digest}),flush=True)
 if not Path('ml73-independent-holdout.csv').exists():return
 test=list(csv.DictReader(open('ml73-independent-holdout.csv',encoding='utf8')));check_split(rs+test)
 tp=probs(test);tm=metrics(test,tp,threshold,margin);report['holdout_sha256']=hashlib.sha256(Path('ml73-independent-holdout.csv').read_bytes()).hexdigest();report['holdout']=tm
 report['per_language']={lang:metrics([r for r in test if r['language']==lang],tp[[i for i,r in enumerate(test) if r['language']==lang]],threshold,margin) for lang in sorted(set(r['language'] for r in test))}
 report['heuristic_baseline']=float(np.mean([rule(r['q'])==r['label'] for r in test]))
 report['test_gate']=bool(tm['accepted_precision'] is not None and tm['accepted_precision']>=GATE['test_precision'] and tm['eligible_coverage']>=GATE['min_test_education_coverage'] and tm['unsupported_false_accepts']==0 and tm['tests_false_accepts']==0)
 report['release_candidate']=bool(options) and report['test_gate']
 times=[]
 for r in test:
  start=time.perf_counter_ns();probs([r]);times.append((time.perf_counter_ns()-start)/1e6)
 report['python_single_query_ms']={'median':float(np.median(times)),'p95':float(np.quantile(times,.95))}
 Path('ml73-evaluation.json').write_text(json.dumps(report,indent=2))
 print('HOLDOUT',json.dumps(tm),'RELEASE',report['release_candidate'])
if __name__=='__main__':main()
