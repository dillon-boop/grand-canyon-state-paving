#!/usr/bin/env python3
"""Download public assets only; never read credentials, databases, or leads."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import hashlib, json, re, shutil, urllib.request
import requests

ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / 'handoff/assets'
ORIGIN = 'https://www.gcstatepaving.com'
source = '\n'.join(p.read_text() for p in (ROOT / 'client').rglob('*') if p.suffix in {'.ts', '.tsx', '.html', '.css'})
paths = sorted(set(re.findall(r'/manus-storage/[^\s\"\'<>`)]+', source)))
records = []

def download(item):
    url, relative = item
    path = DEST / relative
    path.parent.mkdir(parents=True, exist_ok=True)
    response = requests.get(url, timeout=90)
    response.raise_for_status()
    data = response.content
    content_type = response.headers.get('content-type', '').split(';')[0]
    if not data or content_type == 'text/html':
        raise ValueError('Invalid media response: ' + url)
    path.write_bytes(data)
    print('Downloaded', relative, len(data), flush=True)
    return {'path': str(path.relative_to(ROOT)), 'source': url, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()}

with ThreadPoolExecutor(max_workers=6) as pool:
    records.extend(pool.map(download, [(ORIGIN + p, p.lstrip('/')) for p in paths]))
font_url = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Inter:wght@400;500;600;700;800&display=swap'
request = urllib.request.Request(font_url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(request, timeout=45) as response:
    css = response.read().decode()
for url in sorted(set(re.findall(r'url\((https://[^)]+)\)', css))):
    name = url.rsplit('/', 1)[-1]
    record = download((url, 'fonts/' + name))
    records.append(record)
    css = css.replace(url, './' + name)
(DEST / 'fonts/fonts.css').write_text(css)
for family in ['barlowcondensed', 'inter']:
    records.append(download((f'https://raw.githubusercontent.com/google/fonts/main/ofl/{family}/OFL.txt', f'fonts/{family}-OFL.txt')))
records.append(download(('https://github.com/shadcn.png', 'legacy/shadcn.png')))
for name in ['GrandCanyonStatePaving.png', 'a.png', 'b.png', 'c.png', 'vist.png', 'heat.png', 'ChipSealExplainer.mp4']:
    source_path = Path('/home/ubuntu/upload') / name
    target = DEST / 'originals' / name
    if source_path.exists():
        shutil.copy2(source_path, target)
        records.append({'path': str(target.relative_to(ROOT)), 'source': 'User-supplied original: ' + name, 'bytes': target.stat().st_size, 'sha256': hashlib.sha256(target.read_bytes()).hexdigest()})
    elif not target.exists():
        raise FileNotFoundError('Supplied original not available: ' + name)
(ROOT / 'handoff/asset-manifest.json').write_text(json.dumps(records, indent=2) + '\n')
print('Asset manifest complete:', len(records), flush=True)
