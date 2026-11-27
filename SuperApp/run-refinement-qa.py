from pathlib import Path
import subprocess,tempfile,re,html,json
root=Path(__file__).resolve().parent
edge=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe';data=[]
for w,h in [(360,780),(390,844),(430,932)]:
 try:
  with tempfile.TemporaryDirectory() as d:
   p=subprocess.run([edge,'--headless=new','--disable-gpu','--no-first-run','--disable-background-networking','--disable-extensions','--user-data-dir='+d,'--window-size=1000,1100','--virtual-time-budget=3000','--dump-dom',(root/'qa-fast-frame.html').as_uri()+f'?{w}x{h}'],capture_output=True,timeout=12)
  m=re.search(r'<pre id="qa-result">(.*?)</pre>',p.stdout.decode('utf-8','replace'),re.S);r=json.loads(html.unescape(m[1])) if m else None
  print(w,h,len(r or []),[x for x in r or [] if x.get('pass') is False or 'error' in x or 'viewport' in x],flush=True)
  data.append({'requested':[w,h],'result':r,'method':'Headless Edge; accelerated mock delays 15x'})
 except Exception as e:print(str(e),flush=True);data.append({'requested':[w,h],'error':str(e)})
(root/'docs/qa-refinement-results.json').write_text(json.dumps(data,indent=2),encoding='utf-8')
