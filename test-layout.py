from html.parser import HTMLParser
from pathlib import Path
ids=set()
parents={}
stack=[]
class Check(HTMLParser):
 def handle_starttag(self,t,attrs):
  a=dict(attrs)
  if 'id' in a:
   i=a['id']
   assert i not in ids,i
   ids.add(i)
   parents[i]=stack.copy()
  if t not in 'area base br col embed hr img input link meta param source track wbr'.split():stack.append(t)
 def handle_endtag(self,t):
  if t in stack:del stack[len(stack)-stack[::-1].index(t)-1:]
s=Path('prod/index.html').read_text()
Check().feed(s)
for i in ['scope6','fresh','query','response','turns','roundQueue','metrics','clear61','starter6']:
 assert 'details' not in parents[i],i
for i in ['bar3','launch4','device60','browseMed6']:
 assert 'details' in parents[i],i
assert s.index('class="links61"')<s.index('id="bar3"')
assert s.index('id="question"')<s.index('id="turns"')<s.index('id="response"')
assert 'onclick="urgent4()"' in s.split('class="links61"')[1].split('</div>')[0]
print('PASS unique IDs, disclosure boundaries, direct emergency access and question order')
