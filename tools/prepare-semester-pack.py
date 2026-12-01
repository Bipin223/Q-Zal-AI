"""Build the static, deferred semester pack from extracted originals + OCR cache.
Usage: python3 tools/prepare-semester-pack.py /path/to/preparation-workdir
Original archive remains unchanged. No supplied programs are executed.
"""
import json,sys,re,shutil, pathlib,hashlib
W=pathlib.Path(sys.argv[1]); OUT=pathlib.Path(__file__).resolve().parents[1]/'public/semester6'
for sub in ('files','text'): (OUT/sub).mkdir(parents=True,exist_ok=True)
files=json.loads((W/'unique-files.json').read_text()); report=json.loads((W/'archive-report.json').read_text())
subjects={
'CACS351':('Mobile Programming',['Introduction to Mobile and Mobile Programming','Introduction to Android Programming','Designing the User Interface','Android Activity','UI Fragments, Menus and Dialogs','Listview, Gridview and Recyclerview','Advanced Android Concepts','Introduction to iOS Programming']),
'CACS352':('Distributed System',['Introduction','Architecture','Processes','Communication','Naming','Coordination','Consistency and Replication','Fault Tolerance','Security']),
'CAEC353':('Applied Economics',['Introduction','Elasticity of Demand and Supply','Theory of Consumer Behavior','Cost and Revenue Curves','Market Structure','National Income Accounting','Money, Banking and International Trade']),
'CACS354':('Advanced Java Programming',['GUI Programming','Database Programming (JDBC)','JavaBeans','Servlets and JSP','RMI']),
'CACS355':('Network Programming',['Introduction','Internet Addresses','URLs and URIs','HTTP','URLConnections','Socket for Clients','Socket for Servers','Secure Socket','Nonblocking I/O','UDP','IP Multicast','Remote Method Invocation (RMI)']),
'CAPJ356':('Project II',[])}
items=[]; totals={'ocrPages':0,'unavailablePages':0,'lowConfidencePages':0,'sourceUnits':0}
for f in files:
 p=f['archivePath']; low=p.lower(); h=f['hash']; ext=f['ext']; name=pathlib.PurePosixPath(p).name
 code=next((c for c in subjects if c.lower() in low),None)
 if not code:
  code=next((c for phrase,c in [('advanced java','CACS354'),('applied economics','CAEC353'),('distributed system','CACS352'),('mobile programming','CACS351'),('networking programming','CACS355'),('notion 1','CACS354')] if phrase in low),'CAPJ356')
 course,units=subjects[code]; m=re.search(r'unit\s*[-_ ]*([0-9]+)',low); unit=int(m[1]) if m else 0
 if not unit and 'gopal sir' in low:
  unit=next((n for s,n in [('inetaddress',2),('np-1',1),('urlconnection',5),('http',4)] if s in low),0)
 if unit>len(units): unit=0
 # Duplicate editor scaffold spans several units; don't imply its template teaches JDBC.
 template=name.lower() in ('app.java','readme.md')
 if template: unit=0
 kind='syllabus' if '/syllabus/' in low and 'notion 1' not in low else 'project' if code=='CAPJ356' else 'slides' if ext=='.pptx' else 'chapter' if ext=='.pdf' and unit else 'notes' if ext in ('.pdf','.docx') else 'reference'
 raw=json.loads((W/'extracted'/f'{h}.json').read_text()); pages=[]; ocr=bad=lowconf=0
 for page in raw['pages']:
  if page.get('method')=='needs-review':
   cache=W/'ocr-pages'/f'{h}-{page["page"]}.json'
   if cache.exists(): page=json.loads(cache.read_text())
  if page.get('method')=='ocr':
   ocr+=1
   if page.get('confidence',0)<65: lowconf+=1
  if not page.get('text','').strip() or page.get('error') or page.get('method') in ('needs-review','unavailable'): bad+=1
  pages.append(page)
 # Group whole physical pages so source references are stable. No silent truncation.
 chunks=[]; current=[]; chars=0
 for pg in pages:
  if len(pg['text'])>170000: raise ValueError(f'Single source unit too large: {p}')
  if current and chars+len(pg['text'])+40>170000: chunks.append(current);current=[];chars=0
  current.append(pg);chars+=len(pg['text'])+40
 if current: chunks.append(current)
 parts=[]
 for i,chunk in enumerate(chunks):
  text='\n\n'.join(f'--- {"OCR " if pg["method"]=="ocr" else ""}{"Page" if ext==".pdf" else "Slide" if ext==".pptx" else "Source unit"} {pg["page"]} ---\n{pg["text"]}' for pg in chunk)
  warnings=[]
  if any(pg.get('method')=='ocr' for pg in chunk): warnings.append('OCR transcription: compare code, formulas and answers against the original before using them.')
  if any(not pg.get('text','').strip() or pg.get('error') or pg.get('method') in ('needs-review','unavailable') for pg in chunk): warnings.append('Some pages have no usable text. Read the original; missing text has not been invented.')
  if any(pg.get('method')=='ocr' and pg.get('confidence',0)<65 for pg in chunk): warnings.append('Low-confidence OCR is present. Verify symbols, code and formulas on the original pages.')
  if ext in ('.docx','.java','.md'): warnings.append('Source units are not physical document page numbers.')
  data={'text':text,'extraction':{'pageCount':len(pages),'selectedPageRange':[chunk[0]['page'],chunk[-1]['page']], 'pages':[{k:pg[k] for k in ('page','method','characters','confidence','error') if k in pg} for pg in chunk], 'warnings':warnings,'textEdited':False}}
  filename=f'{h}-{i+1}.json'; (OUT/'text'/filename).write_text(json.dumps(data,ensure_ascii=False))
  parts.append({'index':i+1,'startPage':chunk[0]['page'],'endPage':chunk[-1]['page'],'characters':len(text),'url':f'/semester6/text/{filename}'})
 shutil.copyfile(f['file'],OUT/'files'/f'{h}{ext}')
 aliases=[d['path'] for d in report['duplicates'] if d['sameAs']==p]
 label=name.rsplit('.',1)[0]
 if '/niroj sir/' in low: label+=' · Niroj Sir'
 elif '/raju poudel/' in low: label+=' · Raju Poudel'
 elif '/shital prasad mandal/' in low: label+=' · Shital Prasad Mandal'
 elif '/gopal sir/' in low: label+=' · Gopal Sir'
 if template: label+=' · editor template'
 item={'id':'sem6-'+h[:16],'sha256':h,'title':label,'originalName':name,'archivePath':p,'aliases':aliases,'courseCode':code,'course':course,'curriculumId':'tu-2018','semester':6,'unitNumber':unit,'unit':f'Unit {unit} · {units[unit-1]}' if unit else '', 'materialKind':kind,'format':ext[1:],'size':f['size'],'fileUrl':f'/semester6/files/{h}{ext}','parts':parts,'pageCount':len(pages),'ocrPages':ocr,'unavailablePages':bad,'lowConfidencePages':lowconf,'template':template,'mime':{'.pdf':'application/pdf','.java':'text/plain','.md':'text/markdown','.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','.pptx':'application/vnd.openxmlformats-officedocument.presentationml.presentation'}[ext]}
 items.append(item)
 for k,v in [('ocrPages',ocr),('unavailablePages',bad),('lowConfidencePages',lowconf),('sourceUnits',len(pages))]:totals[k]+=v
items.sort(key=lambda x:(x['courseCode'],x['unitNumber'],x['title'].lower()))
catalog={'version':1,'curriculumId':'tu-2018','semester':6,'assessmentStatus':'Imported reference content only; no questions automatically reviewed.','subjects':[{'code':c,'name':n,'units':u} for c,(n,u) in subjects.items()], 'items':items,'report':{'uniqueFiles':len(items),'duplicateFiles':len(report['duplicates']),'excludedFiles':len(report['excluded']),**totals}, 'notes':['Distributed System coordination is sequenced as Unit 6 from subtopic numbering; the supplied outline appears to repeat Unit 5. Verify with faculty.','Unit mappings follow explicit filenames. Broad revision notes and unassigned programs remain whole-subject resources.']}
(OUT/'catalog.json').write_text(json.dumps(catalog,ensure_ascii=False))
print(json.dumps(catalog['report']))
