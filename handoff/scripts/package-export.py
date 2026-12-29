#!/usr/bin/env python3
"""Package reviewed source and complete export assets, not runtime data."""
from pathlib import Path
import argparse, hashlib, json, subprocess, zipfile

ROOT = Path(__file__).resolve().parents[2]
parser = argparse.ArgumentParser()
parser.add_argument('--output', default='/home/ubuntu/exports/Grand-Canyon-State-Paving-GHL.zip')
args = parser.parse_args()
out = Path(args.output)
out.parent.mkdir(parents=True, exist_ok=True)
tracked = [ROOT / line for line in subprocess.check_output(['git', 'ls-files'], cwd=ROOT, text=True).splitlines()]
extra = [p for p in (ROOT / 'handoff').rglob('*') if p.is_file()] + [ROOT / 'README.md']
files = set(tracked + extra)

def safe(p):
    rel = p.relative_to(ROOT)
    if not p.is_file() or p.is_symlink(): return False
    if any(part in {'research', 'node_modules', '.git', '.manus-logs', '.webdev', '__pycache__', '__manus__'} for part in rel.parts): return False
    if rel.parts[:2] == ('handoff', 'build'): return False
    if p.name.startswith('.env') or p.name in {'.project-config.json', 'template.json'}: return False
    if p.suffix in {'.log', '.sqlite', '.db', '.pyc'}: return False
    return True

included = sorted(p for p in files if safe(p))
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
    for p in included:
        archive.write(p, 'Grand-Canyon-State-Paving/' + p.relative_to(ROOT).as_posix())
with zipfile.ZipFile(out) as archive:
    assert archive.testzip() is None
    names = archive.namelist()
    required = ['README.md', 'handoff/README.md', 'handoff/asset-manifest.json', 'handoff/static-site/index.html', 'handoff/static-site/chipseal/index.html', 'handoff/ghl-pages/index.html', 'handoff/ghl-pages/chipseal/index.html', 'handoff/assets/manus-storage/chipseal-explainer_3dd1263c.mp4']
    for name in required: assert 'Grand-Canyon-State-Paving/' + name in names, name
print(json.dumps({'archive': str(out), 'files': len(included), 'bytes': out.stat().st_size, 'sha256': hashlib.sha256(out.read_bytes()).hexdigest(), 'zipVerified': True}, indent=2))
