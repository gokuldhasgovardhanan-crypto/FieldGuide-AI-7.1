"""Package only repository source and explicit synthetic engineering artifacts after final gate."""
import csv,json,hashlib,subprocess,zipfile,shutil
from pathlib import Path
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,Table,TableStyle
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet,ParagraphStyle
from reportlab.lib.colors import HexColor,white
from xml.sax.saxutils import escape
root=Path('.');out=root.parent
rows=json.loads(Path('final-release-results/summary.json').read_text())
required=19
passed=sum(r['exit_code']==0 for r in rows)
assert len(rows)==required and passed==required,'Release gate incomplete; no final pass package allowed'
cache=json.loads(Path('release75-assets.json').read_text())
webbytes=sum((Path('prod')/n[2:]).stat().st_size for n in cache['pins'])
standalone=Path('FieldGuide-7.1.html');base=subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip()
network=json.loads(Path('ml74-warm-network.json').read_text())
lines=['# FieldGuide AI 7.1 — Final research engineering gate',
'## Release decision','PASS: all 19 required suite invocations completed with exit code 0, including the full legacy suite (nested unit, integration and server checks). This is a software research release candidate, not clinical certification and not a promise of error-free behavior in real patient care. Production was not modified.',
f'Baseline Git commit: {base}. Cache revision: {cache["cache"]}. All six pinned assets match SHA-256. Standalone and hosted app inline CSP digests match.',
'## Fixes verified','- Atomic SHA256-pinned offline installation across six assets; current status is based on complete pinned asset set rather than unbounded ready; retry, eviction recovery, corrupted HTTP-success response rejection and old-release safety.',
'- Encrypted staff synchronization uses byte-identical replay only after transport uncertainty; server acknowledges exact current ciphertext idempotently, rejects stale/conflicting/unauthorized writes, prevents further queued writes after unresolved conflict. Actual local staff workspace setup/login, response-loss recovery, conflict/restart/signout checked.',
'- Removed obsolete 8794 local snapshot mirror; local vault stays encrypted in browser; backup/export is the documented portable recovery route.',
'- Indexed public locations, historical ASHA state aggregates and fictional patient/staff data preserved. No real patient or individual workforce records imported. Optional live provider fails safely.',
'- Named native dialog, focusable skip target, focus retained during keyboard navigation rerender. Chromium tested 320, 390 and 1280px including reduced motion, forced colors, primary targets ≥24px, no horizontal overflow; tested label contrast 12.16:1 and Ask control 11.43:1. Not complete accessibility certification.',
'- Fixed CSP digest regression caused by a broad manifest substitution; exact markup-only rewrite preserves strict CSP.',
'## Final mandatory suite results','| ID | Test suite | Result | Seconds |','|---|---|---|---|']
for r in rows:lines.append(f'| {r["id"]} | {r["label"]} | PASS | {r["elapsed_sec"]:.2f} |')
lines+=['## Weak network / offline readiness',f'Initial web offline asset set: {webbytes:,} bytes (~{webbytes/1e6:.1f} MB). Standalone HTML: {standalone.stat().st_size:,} bytes (~{standalone.stat().st_size/1e6:.1f} MB). Provision on stable Wi-Fi or transfer standalone before remote travel. A cold first download on 2G is not instantaneous; initial install can be interrupted and retried. Warm installed functionality does not need network.',
'| Profile | Local Ask median | Local directory search |','|---|---|---|']
for profile,data in network.items():lines.append(f'| {profile} | {data["median_ms"]:.1f} ms | {data["cached_local_directory_search_ms"]:.1f} ms |')
lines+=['These are actual cloud Chromium on a warm installed PWA, five repeated selected local queries per profile. Strong 20ms latency, 2.5 MB/s down; simulated 2G 1,200ms latency, 20 KB/s down / 5 KB/s up; disconnected. No external HTTPS traffic. Cold deployment and low-end physical Android performance remain untested.',
'## ML and clinical boundaries','ML74 independent synthetic 144-case holdout: raw 122/144 (84.72%); 29/29 accepted correct; 30.21% eligible coverage, 20.14% overall; 0 unsupported/tests false acceptances. 98% precision target met only within the small accepted synthetic sample, not clinical accuracy. Remaining cases use established fallback. JavaScript/Python parity checked across all 144. Source-linked educational section only, with priority safety/privacy/medicine rules; no autonomous diagnosis or dosing.',
'Independent clinician validation of content and use, informed consent/authorized data, a representative low-end-device field trial, security/privacy/regulatory review and actual service directory availability remain unmet external release gates. Do not use for real patient decisions. Real-world clinical outcomes and integrations cannot be guaranteed by passing synthetic engineering tests.',
'## Reproduce','Install Node.js supporting the included local SQLite server and Python with Playwright, numpy/scipy/scikit-learn (training only), reportlab (packaging), plus Chromium. Run CHROME=/path/to/chromium python run-final-release.py. It rebuilds, runs all required suites, records per-suite logs and fails if any required result is missing or nonzero. The package includes full Git-tracked source, added research inputs, model artifacts, release test files and final logs; no private patient data, tokens, runtime databases or browser profiles. Open standalone HTML for the offline app; deploy the complete prod/ directory only after explicit approval.']
Path('FINAL-RELEASE.md').write_text('\n'.join(lines)+'\n')
# Generate compact, readable report with separate table blocks.
styles=getSampleStyleSheet();styles.add(ParagraphStyle(name='TitleFG',fontSize=21,leading=25,fontName='Helvetica-Bold',textColor=HexColor('#0D5C52'),spaceAfter=12));styles.add(ParagraphStyle(name='HeadFG',fontSize=13,leading=16,fontName='Helvetica-Bold',textColor=HexColor('#0D5C52'),spaceBefore=10,spaceAfter=7,keepWithNext=True));styles.add(ParagraphStyle(name='BodyFG',fontSize=10,leading=14,spaceAfter=7,textColor=HexColor('#233C40')));styles.add(ParagraphStyle(name='TH',fontSize=9,leading=11,fontName='Helvetica-Bold',textColor=white));styles.add(ParagraphStyle(name='TD',fontSize=9,leading=12,textColor=HexColor('#233C40')))
story=[];table=[]
def fmt(s):return escape(s).replace('—','-').replace('≥','&gt;=')
def flush():
 if not table:return
 widths=[35,320,70,70] if len(table[0])==4 else [155,170,170]
 t=Table([[Paragraph(fmt(c),styles['TH' if i==0 else 'TD']) for c in row] for i,row in enumerate(table)],colWidths=widths,repeatRows=1)
 t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),HexColor('#0D5C52')),('ROWBACKGROUNDS',(0,1),(-1,-1),[HexColor('#EFF7F4'),white]),('VALIGN',(0,0),(-1,-1),'TOP'),('TOPPADDING',(0,0),(-1,-1),4),('BOTTOMPADDING',(0,0),(-1,-1),4)]))
 story.extend([t,Spacer(1,8)]);table.clear()
for q in lines:
 if q.startswith('|'):
  if q.replace('|','').replace('-','').strip():table.append([c.strip() for c in q.strip('|').split('|')])
  continue
 flush()
 if q.startswith('# '):story.append(Paragraph(fmt(q[2:]),styles['TitleFG']))
 elif q.startswith('## '):story.append(Paragraph(fmt(q[3:]),styles['HeadFG']))
 else:story.append(Paragraph(fmt(q),styles['BodyFG']))
flush()
def footer(c,d):
 c.setFillColor(HexColor('#0D5C52'));c.rect(0,A4[1]-8,A4[0],8,fill=1,stroke=0);c.setFont('Helvetica',8);c.drawString(42,25,'FieldGuide AI | Research software gate | Clinical validation pending');c.drawRightString(A4[0]-42,25,str(d.page))
SimpleDocTemplate(str(out/'FieldGuide_7.1_Final_Engineering_Report.pdf'),pagesize=A4,leftMargin=50,rightMargin=50,topMargin=43,bottomMargin=43).build(story,onFirstPage=footer,onLaterPages=footer)
tracked=subprocess.check_output(['git','ls-files'],text=True).splitlines()
extras=['CLINICAL-READINESS.md','ML73-EVALUATION.md','ML74-EVALUATION.md','FINAL-RELEASE.md','asha72.js','clinical-review-matrix.csv','readiness72.js','cache75-client.js','sw75-template.js','release75-assets.json','run-final-release.py','package-final-release.py','train72.py','train73.py','train74.py','ml74-runtime.js','test-staff-browser.py','test-final-accessibility.py','test-final-cache.cjs','test-final-cache.py','test-asha72-browser.py','test-asha72.cjs','test-readiness72-browser.py','test-readiness72.cjs','test-ml74-app.cjs','test-ml74-browser.py','test-ml74-network.py','test-ml74-parity.cjs']
extras+=[str(p) for p in root.glob('ml7*.json')]+[str(p) for p in root.glob('ml7*.csv')]+[str(p) for p in Path('final-release-results').glob('*') if p.is_file()]
allfiles=sorted(set(tracked+extras));manifest={n:hashlib.sha256(Path(n).read_bytes()).hexdigest() for n in allfiles}
Path('FINAL-SOURCE-SHA256.json').write_text(json.dumps(manifest,indent=2))
allfiles+=['FINAL-SOURCE-SHA256.json']
with zipfile.ZipFile(out/'FieldGuide_7.1_Final_Full_Source.zip','w',zipfile.ZIP_DEFLATED,compresslevel=8) as z:
 for n in allfiles:z.write(n,n)
 assert z.testzip() is None
with zipfile.ZipFile(out/'FieldGuide_7.1_Final_Web_Build.zip','w',zipfile.ZIP_DEFLATED,compresslevel=8) as z:
 for p in sorted(Path('prod').iterdir()):
  if p.is_file():z.write(p,str(p.relative_to('prod')))
 z.write('release75-assets.json','release75-assets.json')
 assert z.testzip() is None
shutil.copyfile(standalone,out/'FieldGuide_7.1_Final_Offline.html')
print('PASS full source',len(allfiles),'files; complete web build; report; standalone')
