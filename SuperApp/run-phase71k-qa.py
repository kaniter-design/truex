from pathlib import Path
import subprocess, re, html, json, tempfile, shutil

root = Path(__file__).resolve().parent
edge = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
viewports = [(360, 780), (390, 844), (430, 932)]

def run_edge(rel_url, query='', extra_flags=None):
    url = (root / rel_url).as_uri() + query
    d = tempfile.mkdtemp(prefix='truex_k_')
    try:
        cmd = [
            edge,
            '--headless=new',
            '--disable-gpu',
            '--no-first-run',
            '--disable-background-networking',
            '--disable-extensions',
            '--allow-file-access-from-files',
            '--user-data-dir=' + d,
            '--window-size=1400,1100',
            '--virtual-time-budget=15000',
            '--dump-dom',
        ]
        if extra_flags:
            cmd.extend(extra_flags)
        cmd.append(url)
        p = subprocess.run(cmd, capture_output=True, timeout=35)
        return p.stdout.decode('utf-8', 'replace')
    finally:
        shutil.rmtree(d, ignore_errors=True)

summary = {'viewports': {}, 'targeted_390': {}, 'reduced_motion': {}}

for w, h in viewports:
    vp_key = f'{w}x{h}'
    # 1. Core QA (72 checks + 1 meta)
    dom_core = run_edge('qa-viewport.html', f'?{w}x{h}')
    m_core = re.search(r'<pre id="qa-result">(.*?)</pre>', dom_core, re.S)
    core_data = json.loads(html.unescape(m_core.group(1))) if m_core else []
    core_fails = [x for x in core_data if x.get('pass') is False or 'error' in x]
    core_meta = next((x for x in core_data if 'viewport' in x), {})

    # 2. 7.1i Audit Test + embedded Sales QA
    dom_audit = run_edge('phase71i-audit-test.html', f'?w={w}&h={h}')
    m_audit = re.search(r'<pre id="audit-out">(.*?)</pre>', dom_audit, re.S)
    audit_data = json.loads(html.unescape(m_audit.group(1))) if m_audit else {'error': 'no output'}
    m_sales = re.search(r'<pre id="tx-qa-result">(.*?)</pre>', dom_audit, re.S)
    sales_data = json.loads(html.unescape(m_sales.group(1))) if m_sales else []
    sales_pass = len([x for x in sales_data if x.get('pass') is True])
    sales_fail = len([x for x in sales_data if x.get('pass') is False or 'error' in x])
    sales_meta = next((x for x in sales_data if 'viewport' in x), {})

    # 3. 7.1j Stress & 18-fixture Test
    dom_stress = run_edge('phase71j-stress-test.html', f'?w={w}&h={h}')
    m_stress = re.search(r'<pre id="qa-result">(.*?)</pre>', dom_stress, re.S)
    stress_data = json.loads(html.unescape(m_stress.group(1))) if m_stress else {'error': 'no output'}

    summary['viewports'][vp_key] = {
        'core_pass': len([x for x in core_data if x.get('pass') is True]),
        'core_fails': len(core_fails),
        'core_meta': core_meta,
        'sales_pass': sales_pass,
        'sales_fails': sales_fail,
        'sales_meta': sales_meta,
        'audit_71i': audit_data,
        'stress_71j': stress_data,
    }
    print(f'[{vp_key}] core={summary["viewports"][vp_key]["core_pass"]}/72 sales={sales_pass}/242 '
          f'overlaps={len(audit_data.get("bottomOverlaps", []))} '
          f'stress_71j={stress_data.get("pass")}', flush=True)

# 5. Targeted 7.1i tests at 390x844
targeted_ids = {
    'phase71i-native-test.html': 'native-feedback-test',
    'phase71i-feedback-extra-test.html': 'feedback-extra-test',
    'phase71i-dialog-test.html': 'dialog-test',
}
for tname, pre_id in targeted_ids.items():
    dom_t = run_edge(tname)
    m_t = re.search(rf'<pre id="{pre_id}">(.*?)</pre>', dom_t, re.S)
    tdata = json.loads(html.unescape(m_t.group(1))) if m_t else {'error': 'no output'}
    passed = sum(1 for v in tdata.values() if v is True)
    summary['targeted_390'][tname] = {'pass': passed, 'total': len(tdata), 'details': tdata}
    print(f'[390x844] {tname}: {passed}/{len(tdata)}', flush=True)

# 6. Reduced motion check
dom_rm = run_edge('phase71j-stress-test.html', '?w=390&h=844', ['--force-prefers-reduced-motion'])
m_rm = re.search(r'<pre id="qa-result">(.*?)</pre>', dom_rm, re.S)
rm_data = json.loads(html.unescape(m_rm.group(1))) if m_rm else {'error': 'no output'}
summary['reduced_motion'] = rm_data.get('pass')
print(f'[390x844 reduced-motion] pass={rm_data.get("pass")}', flush=True)

(root / 'docs' / 'phase71k-qa-results.json').write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding='utf-8')
print('Saved docs/phase71k-qa-results.json')
