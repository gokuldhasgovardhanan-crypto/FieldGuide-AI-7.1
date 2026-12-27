"""Rebuild two independent offline indexes from the pinned public releases."""
from pathlib import Path
import json,base64,collections,gzip,hashlib,sys,re,zipfile,math
source='https://yashveeeeeeer.github.io/india-geodata/datasets/healthcare-facilities/'
nicHash='2a9100cfa6ed33c90a3888e40b63400d876106d64ba4ab9148f3c0fd3c616f70'
osmHash='3d5e97649e2232ca24ed8714657c69346b368447502678e7553c54bd3a5d39a6'
def encode(x):
 return json.dumps(x,ensure_ascii=False,separators=(',',':')).encode()
def sha(b):return hashlib.sha256(b).hexdigest()
def validated(path,digest):
 raw=Path(path).read_bytes()
 if sha(raw)!=digest:raise ValueError('Unexpected dataset version. Check provenance before updating.')
 return raw
def clean(v):
 s=' '.join(str(v or '').split()).strip(' ,')
 if not s or len(s)>175 or s.casefold() in ['null','none','na','n/a','nil','0','unknown','-','not available','unnamed'] or re.search(r'\d(?:[ .()-]*\d){7,}|https?:|@|[<>\x00-\x1f\u202a-\u202e\u2066-\u2069]',s):return ''
 if not any(x.isalpha() for x in s):return ''
 return s
def point(x,y):
 if not (isinstance(x,(int,float)) and isinstance(y,(int,float)) and 68<=x<=97.5 and 6.5<=y<=37.2):return None
 return round(y*10000),round(x*10000)
def write(label,m):
 b=encode(m)
 Path('prod/'+label+'.json').write_bytes(b)
 return dict(size=len(b),sha=sha(b),count=m['count'],geo=m['geo'])
def nic(path):
 raw=json.loads(validated(path,nicHash))['features']
 states={'TAMILNADU':'Tamil Nadu','UTTARPRADESH':'Uttar Pradesh','CHATTISGARH':'Chhattisgarh','ORISSA':'Odisha','PONDICHERRY':'Puducherry','DADAR & NAGAR HAVELI':'Dadra & Nagar Haveli','ANDAMAN & NICOBAR':'Andaman & Nicobar Islands'}
 groups=collections.defaultdict(dict)
 points=collections.Counter()
 types=['DHO','THO','CHC','PHC','SCE']
 for f in raw:
  p=f['properties']
  assert p['source']=='nic' and f['geometry']['type']=='Point'
  xy=point(*f['geometry']['coordinates'])
  if xy:points[xy]+=1
  title,d,st=[clean(p[k]) for k in ['name','district','state']]
  if not title or not d or not st or p['type'] not in types:continue
  group=states.get(st,st.title()),d
  row=(title,clean(p['place']),types.index(p['type']))
  groups[group][row+(xy,)]=None
 meta=[];blocks=[];n=geo=0
 for (state,district),chunk in sorted(groups.items()):
  tiles=set();rows=set()
  for title,place,k,xy in chunk:
   if xy and points[xy]==1:
    a,b=xy;tiles.add(a//10000*100+b//10000)
   else:a=b=0
   rows.add((title,place,k,a,b))
  ordered=sorted(rows,key=lambda r:(r[2],r[0],r[1],r[3],r[4]))
  n+=len(ordered);geo+=sum(bool(i[3]) for i in ordered)
  meta.append([state,district,len(ordered),sorted(tiles)])
  blocks.append(base64.b64encode(gzip.compress(encode(ordered),compresslevel=8,mtime=0)).decode())
 obj=dict(attribution='National Informatics Centre, NIC HealthGIS, year unknown. INDIA_HEALTH_FACILITIES_NIC.geojson, India Geodata, undated point edition accessed 22/12/2026. Published under Government Open Data License - India. Derived, cleaned and grouped by FieldGuide. No endorsement.',source=source,license='https://www.data.gov.in/government-open-data-license-india',sourceSHA256=nicHash,count=n,geo=geo,groups=meta,blocks=blocks)
 return write('centres71',obj)
def osm(path):
 import io
 arc=zipfile.ZipFile(io.BytesIO(validated(path,osmHash)))
 raw=json.loads(arc.read('osm-healthcare-2026-11-27.geojson'))['features']
 rows=[]
 for f in raw:
  p=f['properties']; name=clean(p['name'])
  if not name or p['fclass'] not in ['hospital','clinic']:continue
  assert p['snapshot_date']=='2026-11-27'
  # Midpoint of the largest ring's bounding box, never an entrance or routing destination.
  def rect(r):
   xs,ys=zip(*r[0]);return min(xs),min(ys),max(xs),max(ys)
  a,b,c,d=max(map(rect,f['geometry']['coordinates']),key=lambda r:(r[2]-r[0])*(r[3]-r[1]))
  xy=point((a+c)/2,(b+d)/2)
  if xy and max(c-a,d-b)<0.03:rows.append([name,int(p['fclass']=='clinic'),*xy])
 obj=dict(attribution='© OpenStreetMap contributors. Extract by Geofabrik via India Geodata, osm-healthcare-2026-11-27.geojson.zip. Accessed 22/12/2026. FieldGuide named hospital and clinic bounding-box midpoints. Adapted database available under ODbL 1.0.',source=source,license='https://opendatacommons.org/licenses/odbl/1-0/',sourceSHA256=osmHash,schema=['name','0 hospital or 1 clinic','latitude x 10000','longitude x 10000'],count=len(rows),geo=len(rows),rows=rows)
 return write('mapped71',obj)
if __name__=='__main__':
 meta=dict(centres71=nic(sys.argv[1]),mapped71=osm(sys.argv[2]))
 print(meta)
 Path('facilities71.json').write_bytes(encode(meta))
