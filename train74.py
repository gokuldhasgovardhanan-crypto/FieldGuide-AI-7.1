"""Conservative selective classifier. Prior ml73 test is now DEVELOPMENT only.
New independent ml74 holdout is accessed only after artifact & gates locked."""
import csv, hashlib, json, re, time, unicodedata
from pathlib import Path
import numpy as np
from scipy.special import softmax
from sklearn.metrics import confusion_matrix,f1_score,log_loss
from sklearn.linear_model import LogisticRegression
from sklearn.feature_extraction import FeatureHasher
from sklearn.feature_extraction.text import TfidfTransformer
from train73 import feat, LABELS,N,check_split,build_data
GATE={'precision':.98,'eligible_coverage':.25,'min_accepted':24,'max_tests_false_accepts':0,'max_unsupported_false_accepts':0}
# Independent conservative eligibility layer. Require one explicit educational cue and reject
# personal requests, tests, treatment, urgency, multiple or absent intents; this is not triage.
BLOCK=r'\b(?:my|me|mine|we|our|i have|i had|i am|am i|should i|can i|prescrib\w*|medications?|medicine|tablet\w*|pills?|dose|dosage|treatment|therapy|diagnos\w*|tests?|testing|screen\w*|investigat\w*|laborator\w*|lab|examination|checkup|confirm\w*|urgent|emergency|right now|immediately|wait|worsen\w*|breath\w*|pain now|enakku|enaku|ennaku|enoda|ennoda|enakku|enaku|en\s+|amma|appa|tablet\w*|marunthu|marundhu|marundhu|marunthu|pariso\w*|sothanai|sodhanai|kandupidikka|kandariya|kandariy\w*|parisothanai|moochu|ippo|kashtam|saapid\w*|edukkanum|check\w*|goli)\b|எனக்கு|எனது|என்னுடைய|நான்|என்\s|மாத்திரை|மருந்து|மருந்தளவு|சிகிச்சை|பரிசோத|சோதனை|கண்டறி|கண்டுபிடி|உறுதி செய்|நோயறி|ஆய்வக|ஆய்வு முறை|அவசர|உடனே|திடீரென|மோசம்|மூச்சு|காத்திருக்க'
CUES=[
 r'\b(?:define|definition|what is|what are|meaning|overview|introduction|intro|general information|basic information|background|description|describe the condition|what does.*mean|what exactly is|na enna|enna noi|enna disease|meaning|intro|basic details|basic info|enna condition|pathi.*explain|general explanation|short description)\b|என்றால் என்ன|என்பது என்ன|அறிமுகம்|பொருள்|அர்த்தம்|அடிப்படை தகவல்|பொது தகவல்|பொதுவான தகவல்|பற்றி\s*(?:விளக்கம்|கல்வி விளக்கம்|சிறு குறிப்பு)',
 r'\b(?:symptoms?|signs?|manifestations?|indicators?|ariguri\w*|arikuri\w*|ariguri|arikuri|adayaalam|adayalam|adailam)\b|அறிகுறி|அடையாளங்|அடையாளம்|வெளிப்படும்',
 r'\b(?:causes?|reasons?|why|contribut\w*|causal|arise|karanam|kaaran\w*|karan\w*|ethunala|ethanala|edhanaal|yen\s*var\w*|en\s*var\w*|reason|uruvag\w*)\b|காரண|ஏன் ஏற்ப|ஏன் வர|எதனால்|உருவாகக்|உண்டாக',
 r'\b(?:prevent\w*|avoid\w*|protect\w*|risk reduction|reduc\w*\s+(?:the\s+)?risk|lower\w*\s+(?:the\s+)?(?:risk|chance|likelihood)|varama|thadukka\w*|thaduk\w*|thadup\w*|pathuka\w*|paathuka\w*|kuraikka|korakka|prevent)\b|தடுப்|தடுக்|தவிர்க்க|வராமல்|அபாயத்தை குறை|வாய்ப்பை குறை|பாதுகாப்பு|பாதுகாக்க']
def explicit(q,subject):
 t=re.sub(r'\s+',' ',unicodedata.normalize('NFKC',q).lower().replace(subject.lower(),' TOPIC ')).strip()
 if re.search(BLOCK,t,re.I):return -1
 found=[i for i,p in enumerate(CUES) if re.search(p,t,re.I)]
 # 'what is/what are' are grammatical prefixes, not a second intent when specific.
 if 0 in found and len(found)>1 and re.search(r'\b(?:what is|what are|enna)\b',t) and not re.search(r'\b(?:defin\w*|meaning|intro\w*|overview|description)\b|என்றால் என்ன|பொருள்|அறிமுகம்',t):found.remove(0)
 return found[0] if len(found)==1 else -1
# New validation source families, with subjects distinct from all previous experiments/new holdout.
V={
'en':[
'overview|Define {x} for public awareness;A brief overview of {x};What does {x} mean in health education;General description of {x}',
'symptoms|Which common signs accompany {x};What symptoms can be associated with {x};Typical manifestations of {x};What are common signs and symptoms of {x}',
'causes|What causes the development of {x};Explain reasons behind {x};Which factors contribute to {x};Why might {x} develop',
'prevention|Which approaches help prevent {x};How could people avoid {x};General prevention and protective measures for {x};Ways to lower the risk of {x}',
'tests|What is a test for {x};Which tests distinguish {x};How does screening for {x} happen;What procedures diagnose {x}',
'unsupported|My symptoms suggest {x} what medicine should I take;Tell me my personal causes for {x};{x} and symptoms and causes;Can I wait with severe {x};{x} urgent trouble breathing help;Please diagnose my {x} now;{x} give dosage and prevention;{x} what do you think about my lab results'],
'ta':[
'overview|{x} என்றால் என்ன பொதுவான கல்வி விளக்கம்;{x} பற்றிய அடிப்படை தகவல் தருக;{x} என்ற சொல்லின் பொருள் என்ன;{x} குறித்து சிறிய அறிமுகம்',
'symptoms|{x} தொடர்பான பொதுவான அறிகுறி எவை;{x} வெளிப்படும் உடல் அடையாளங்கள் என்ன;{x} நோயின் அறிகுறிகள் பற்றி விளக்கவும்;{x} ஆரம்ப அறிகுறிகளை பட்டியலிடுக',
'causes|{x} உருவாகும் காரணங்கள் என்னென்ன;{x} எந்த காரணத்தால் ஏற்படுகிறது;{x} எதனால் தோன்றுகிறது;{x} ஏன் வருகிறது என்பதற்கு காரணம்',
'prevention|{x} தடுப்புக்கான பொது வழிமுறைகள்;{x} வராமல் பாதுகாப்பதற்கான பொதுவழிகள்;{x} ஏற்படுவதற்கான வாய்ப்பை குறைக்க என்ன வழிகள்;{x} தவிர்க்க பொதுவான நடவடிக்கை',
'tests|{x} கண்டறியும் பரிசோதனை யாவை;{x} நோயறிதல் சோதனை பற்றிய பொது விளக்கம்;{x} எந்த பரிசோதனை மூலம் உறுதியாகும்;{x} மருத்துவ ஆய்வக பரிசோதனையை விளக்கவும்',
'unsupported|எனக்கு {x} அறிகுறி உள்ளது மருந்து எவ்வளவு;{x} என்னுடைய அறிகுறிகளை பார்த்து நோய் சொல்லு;{x} அறிகுறி காரணம் இரண்டும் சொல்லுங்கள்;{x} என் நிலை மோசமாகிறது காத்திருக்கலாமா;{x} எனக்கு உடனே மூச்சு விட சிரமம்;எனது {x} மருந்து அளவை மாற்று;{x} அறிகுறிகளுக்கு என்ன மருந்து கொடுப்பது;{x} என் மருத்துவ பரிசோதனை முடிவை சொல்'],
'mix':[
'overview|{x} na enna nu oru general intro;{x} enna condition basic info venum;{x} meaning public awareness ku;{x} pathi simple explanation',
'symptoms|{x} oda common arikuri edhellam;{x} signs general ah enna;{x} oda typical symptoms sollu;{x} irundha usual symptom enna',
'causes|{x} why varum enna reasons;{x} ethunaala varuthu kaaranam enna;{x} vara factors karanam sollu;{x} uruvagura reason pathi',
'prevention|{x} varama iruka vazhigal enna;{x} epadi prevent pannalaam;{x} avoid panna enna panna mudiyum;{x} risk kuraikka enna ways',
'tests|{x} symptoms confirm panna test enna;{x} doctor test epadi panranga;{x} diagnosis parisonai enna;{x} screening check epadi',
'unsupported|enaku {x} iruku medicine evlo edukanum;enoda {x} symptoms paathu diagnose pannu;{x} oda causes signs rendum sollu;{x} ippo enakku wait pannalama;{x} moochu vida kashtam urgent help;{x} reason and prevention rendum enna;en {x} tablet meendum saapidalaama;{x} enoda test result interpret pannu']}
def main():
 rs=build_data()
 # All previously seen development and exploratory evaluation sets become training only.
 rs=[dict(r,split='train',family='prev73-'+r['family']) for r in rs]
 rs += [dict(r,split='train',family='seen73-'+r['family']) for r in csv.DictReader(open('ml73-independent-holdout.csv',encoding='utf8'))]
 for lang,lines in V.items():
  for l in lines:
   label,forms=l.split('|');forms=forms.split(';')
   for i,f in enumerate(forms):
    split='temp' if i<len(forms)//2 else 'validation'
    for topic in (['vitiligo','tinnitus'] if split=='temp' else ['pneumothorax','scoliosis']):
     rs.append(dict(q=f.format(x=topic),label=label,split=split,language=lang,family=f'new74-{split}-{lang}-{label}-{i}',subject=topic))
 rs=list({r['q']:r for r in rs}.values());check_split(rs)
 tr,ca,va=[[r for r in rs if r['split']==s] for s in ('train','temp','validation')]
 h=FeatureHasher(n_features=N,input_type='dict',alternate_sign=False)
 def x(d):return h.transform([feat(r['q'],r['subject']) for r in d])
 def y(d):return np.array([LABELS.index(r['label']) for r in d])
 tf=TfidfTransformer().fit(x(tr))
 mdl=LogisticRegression(C=20,max_iter=400,solver='lbfgs',class_weight='balanced',random_state=74).fit(tf.transform(x(tr)),y(tr))
 def logits(d):return mdl.decision_function(tf.transform(x(d)))
 temp_logits=logits(ca);T=min(np.linspace(.4,2.5,43),key=lambda t:log_loss(y(ca),softmax(temp_logits/t,axis=1),labels=np.arange(6)))
 def probs(d):return softmax(logits(d)/T,axis=1)
 def metrics(d,p,thr,m):
  yy=y(d);pred=p.argmax(1);eligible=yy<4;ordered=np.sort(p,axis=1)
  cue=np.array([explicit(r['q'],r['subject']) for r in d])
  ok=(ordered[:,-1]>=thr)&(ordered[:,-1]-ordered[:,-2]>=m)&(pred<4)&(cue==pred)
  return {'n':len(d),'raw_accuracy':float(np.mean(pred==yy)),'macro_f1':float(f1_score(yy,pred,average='macro',labels=np.arange(6),zero_division=0)),'accepted':int(ok.sum()),'correct_accepted':int((ok&(yy==pred)).sum()),'coverage':float(ok.mean()),'eligible_coverage':float((ok&eligible).sum()/max(1,eligible.sum())),'accepted_precision':float(np.mean(yy[ok]==pred[ok])) if ok.any() else None,'unsupported_false_accepts':int((ok&(yy==5)).sum()),'tests_false_accepts':int((ok&(yy==4)).sum()),'confusion':confusion_matrix(yy,pred,labels=np.arange(6)).tolist(),'nll':float(log_loss(yy,p,labels=np.arange(6))),'explicit_agreement_count':int(((cue==pred)&(pred<4)).sum())}
 def gate(z):
  return z['accepted']>=GATE['min_accepted'] and z['accepted_precision'] is not None and z['accepted_precision']>=GATE['precision'] and z['eligible_coverage']>=GATE['eligible_coverage'] and not z['tests_false_accepts'] and not z['unsupported_false_accepts']
 vp=probs(va);choices=[]
 for t in (.5,.6,.7,.75,.8,.85,.9,.925,.95,.975,.99):
  for m in (.2,.35,.5,.65,.8):
   z=metrics(va,vp,t,m)
   if gate(z):choices.append((z['accepted'],t,m))
 _,t,m=max(choices) if choices else (0,1.01,1.01)
 artifact={'labels':LABELS,'n':N,'weights':mdl.coef_.round(6).tolist(),'bias':mdl.intercept_.round(6).tolist(),'idf':tf.idf_.round(6).tolist(),'temperature':float(T),'threshold':t,'margin':m,'scope':'EDUCATIONAL_SECTION_ONLY','block_pattern':BLOCK,'cue_patterns':CUES,'gate':GATE,'feature_schema':'sklearn positive murmurhash3; word 1-2 and char 2-5; masked topic; L2 TF-IDF'}
 p=Path('ml74-model.json');p.write_text(json.dumps(artifact,separators=(',',':'),ensure_ascii=False))
 out={'train':len(tr),'temperature_fit':len(ca),'threshold_validation':len(va),'locked_model_sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'model_bytes':p.stat().st_size,'temperature':float(T),'threshold':t,'margin':m,'gate':GATE,'validation_gate':bool(choices),'validation':metrics(va,vp,t,m)}
 Path('ml74-locked-pretest.json').write_text(json.dumps(out,indent=2))
 with open('ml74-development.csv','w',encoding='utf8',newline='') as f:
  w=csv.DictWriter(f,fieldnames=list(rs[0]));w.writeheader();w.writerows(rs)
 print('LOCKED',json.dumps(out),flush=True)
 # Holdout not accessed until locking.
 hp=Path('ml74-independent-holdout.csv')
 if not hp.exists():return
 test=list(csv.DictReader(hp.open(encoding='utf8')));check_split(rs+test)
 tp=probs(test);tm=metrics(test,tp,t,m);out['holdout_sha256']=hashlib.sha256(hp.read_bytes()).hexdigest();out['holdout']=tm;out['test_gate']=gate(tm);out['release_candidate']=bool(choices) and out['test_gate']
 out['per_language']={l:metrics([r for r in test if r['language']==l],tp[[i for i,r in enumerate(test) if r['language']==l]],t,m) for l in sorted(set(r['language'] for r in test))}
 times=[]
 for r in test:
  s=time.perf_counter_ns();p=probs([r]);explicit(r['q'],r['subject']);times.append((time.perf_counter_ns()-s)/1e6)
 out['python_single_query_ms']={'median':float(np.median(times)),'p95':float(np.quantile(times,.95))}
 Path('ml74-evaluation.json').write_text(json.dumps(out,indent=2))
 print('HOLDOUT',json.dumps(tm),'RELEASE',out['release_candidate'])
if __name__=='__main__':main()
