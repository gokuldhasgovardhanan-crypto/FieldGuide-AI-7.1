"""Rebuild the offline retrieval model from the included MedlinePlus topic snapshot.
Run only for a source or tokenizer change. No questions, user data, or remote services.
"""
from pathlib import Path
import base64,json,re,os,hashlib
for name in ['OMP_NUM_THREADS','OPENBLAS_NUM_THREADS','MKL_NUM_THREADS']:
 os.environ[name]='1'
from collections import Counter,defaultdict
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.decomposition import TruncatedSVD
from sklearn.preprocessing import normalize
from threadpoolctl import threadpool_limits
def data(source):
 return json.JSONDecoder().raw_decode(source.split('const med6=',1)[1])[0]['docs']
def key(docs):
 return hashlib.sha256(json.dumps(docs,separators=(',',':'),ensure_ascii=False).encode()).hexdigest()
def enc(b):
 return base64.b64encode(b).decode('ascii')
def varnum(n):
 while n>=128:
  yield (n&127)|128
  n >>= 7
 yield n
def v8(a):
 return np.clip(np.rint(normalize(a)*127),-127,127).astype('i1')
def build():
 docs=data(Path('original.html').read_text())
 assert all(x[2].startswith('https://medlineplus.gov/') for x in docs)
 stop='a an and are as at about actually all also am any be been being but by can could did do does down each for from get gets getting give had has have having he her here him his how i if in into is it its just like may me mean means more most much my of on one or other our out people please really she should some someone such tell than that the their them then there these they this those through to us usually very want was we were what when where which who why will with would you your s t general health healthy understand explain simple words exactly person everyday using use causes caused cause causing make makes needs need important information importance role job function functions body bodies work works happen happens way normal differ difference between compare different vs versus'.split()
 families=['anemia anaemia anaemic anemic','hemoglobin haemoglobin','fiber fibre','diarrhea diarrhoea','tumor tumour tumors tumours','cancer cancers','prevent preventing prevention prevents reduce reducing avoid avoiding','risk risks','trigger triggers triggered triggering','food foods','test testing tests','symptom symptoms signs sign','kidney kidneys renal','eye eyes eyesight vision','lung lungs pulmonary','cell cells','blood bloodstream','smoking smoke smoker smokers tobacco','sleep sleeping asleep','snoring snore snores','sugar glucose','infection infections','immune immunity','vaccine vaccines vaccination immunisation immunization','damage damages harm harms harmful affect affects effects impact damaged','diet dietary','vitamin vitamins','bone bones','heart cardiac','iron','fever fevers','waste wastes','attack attacks','stone stones','filter filtering filters remove removes','digest digestion digestive','diabetes diabetic','liver hepatic','pancreas pancreatic','disease diseases','stroke strokes','breastfeeding breastfeed','cold colds','platelet platelets','nephron nephrons','breath breathing breathe','child children','absorb absorption','deficiency lack','measure measures measuring','spread spreads spreading transmitted transmitting transmit transmission','baby babies infant infants','protect protection protects','scan scans','factor factors','muscle muscles','brain brains','benefit benefits','exercise exercising activity','carbohydrate carbohydrates carbs','protein proteins','problem problems','fat fats','sodium salt','infection infections','pain pains','headache headaches','mosquito mosquitoes mosquitos','vessel vessels','allergy allergies','red rbc rbcs','white wbc wbcs']
 norm={w:g.split()[0] for g in families for w in g.split()[1:]}
 def token(t):
  return [norm.get(w,w) for w in re.findall(r'[a-z0-9]+',t.lower()) if w not in stop and (len(w)>1 or w in ['1','2','c','d','k','e'])]
 defs=[]; lengths=[]; hits=defaultdict(list); texts=[]
 for i,(title,alias,url,sections,*_) in enumerate(docs):
  for j,(heading,paras,tag,*_) in enumerate(sections):
   idx=len(defs);defs.append([i,j]); ts=token(title)*3+token(' '.join(alias))+token(heading)*2+token(' '.join(paras))
   lengths.append(len(ts));texts.append(' '.join(ts))
   for term,freq in Counter(ts).items():hits[term].append((idx,min(freq,31)))
 # BM25 term frequencies delta-coded by section. The compressed postings are decoded only for query terms.
 sparse={}
 for token,post in sorted(hits.items()):
  if not token.isalnum() or len(token)>40:continue
  last=0;buf=bytearray()
  for idx,f in post:
   buf.extend(varnum((idx-last)*32+f));last=idx
  sparse[token]=[len(post),enc(buf)]
 tf=TfidfVectorizer(token_pattern=r'(?u)\b\w+\b',min_df=3,max_df=0.55,sublinear_tf=True,dtype=np.float32)
 # Keep the embedding independent of search traffic. Latent semantic analysis of public sections only.
 X=tf.fit_transform(texts);rank=48
 with threadpool_limits(limits=1):
  svd=TruncatedSVD(n_components=rank,n_iter=8,random_state=7)
  projected=svd.fit_transform(X)
 wordvec=v8(svd.components_.T)
 for i,word in enumerate(tf.get_feature_names_out()):
  if word in sparse:sparse[word].append(enc(wordvec[i].tobytes()))
 result=dict(hash=key(docs),stop=stop,norm=norm,n=rank,entries=defs,lengths=lengths,mean=round(float(np.mean(lengths)),3),terms=sparse,vectors=enc(v8(projected).tobytes()))
 Path('retrieval70.json').write_text(json.dumps(result,separators=(',',':')))
 print(len(docs),'articles',len(defs),'sections',len(sparse),'indexed terms',len(tf.vocabulary_),'term vectors',rank,'latent dimensions',Path('retrieval70.json').stat().st_size,'bytes')
if __name__=='__main__':build()
