from pathlib import Path
import subprocess, re, html, json, tempfile, shutil

root = Path(__file__).resolve().parent
edge = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
url = (root / 'qa-viewport.html').as_uri()
out = []

for w, h in [(360, 780), (390, 844), (430, 932)]:
    d = tempfile.mkdtemp(prefix='truex_qa_')
    try:
        p = subprocess.run(
            [
                edge,
                '--headless=new',
                '--disable-gpu',
                '--no-first-run',
                '--disable-background-networking',
                '--disable-extensions',
                '--allow-file-access-from-files',
                '--user-data-dir=' + d,
                '--window-size=1000,1100',
                '--virtual-time-budget=12000',
                '--dump-dom',
                f'{url}?{w}x{h}',
            ],
            capture_output=True,
            timeout=25,
        )
        s = p.stdout.decode('utf-8', 'replace')
        m = re.search(r'<pre id="qa-result">(.*?)</pre>', s, re.S)
        r = json.loads(html.unescape(m.group(1))) if m else None
        out.append({
            'requested': [w, h],
            'result': r,
            'stderr': p.stderr.decode('utf-8', 'replace')[-500:] if not m else '',
        })
        fails = [x for x in (r or []) if x.get('pass') is False or 'error' in x]
        meta = [x for x in (r or []) if 'viewport' in x]
        print(f'{w}x{h}: total={len(r or [])}, fails={len(fails)}, meta={meta}', flush=True)
        if fails:
            print('  FAILS:', fails, flush=True)
    except Exception as e:
        out.append({'requested': [w, h], 'error': str(e)})
        print(f'{w}x{h} ERROR:', e, flush=True)
    finally:
        shutil.rmtree(d, ignore_errors=True)

(root / 'docs' / 'qa-results.json').write_text(json.dumps(out, indent=2), encoding='utf-8')
print('Saved docs/qa-results.json')
