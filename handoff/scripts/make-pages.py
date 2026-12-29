#!/usr/bin/env python3
"""Make standalone public pages from the compiled Vite export. No secret input."""
from pathlib import Path
import argparse, base64, json, mimetypes, re, shutil, urllib.parse

ROOT = Path(__file__).resolve().parents[2]
BUILD = ROOT / 'handoff/build'
parser = argparse.ArgumentParser()
parser.add_argument('--asset-base', default='/assets', help='HTTPS URL of uploaded assets directory; /assets for local static hosting')
parser.add_argument('--asset-map', help='Optional JSON map: manuscript media basename to its uploaded HTTPS URL')
parser.add_argument('--lead-endpoint', default='', help='Public HTTPS endpoint accepting the documented durable-storage contract; never a private webhook')
parser.add_argument('--output', default='handoff/static-site')
args = parser.parse_args()
base = args.asset_base.rstrip('/')
if base != '/assets' and not (base.startswith('https://') and urllib.parse.urlsplit(base).netloc):
    parser.error('asset-base must be HTTPS or /assets')
if args.lead_endpoint and not (args.lead_endpoint.startswith('https://') and urllib.parse.urlsplit(args.lead_endpoint).netloc):
    parser.error('lead-endpoint must be a public HTTPS URL')
mapping = json.loads(Path(args.asset_map).read_text()) if args.asset_map else {}
for value in mapping.values():
    if not isinstance(value, str) or not value.startswith('https://'):
        parser.error('All asset-map values must be HTTPS URLs')

html = (BUILD / 'index.html').read_text()
js_files = re.findall(r'<script[^>]+src="([^"]+)"[^>]*></script>', html)
css_files = re.findall(r'<link[^>]+href="([^"]+\.css)"[^>]*>', html)
if len(js_files) != 1 or len(css_files) != 1:
    raise ValueError('Expected exactly one compiled public JS and CSS bundle')
js = (BUILD / js_files[0].lstrip('/')).read_text()
css = (BUILD / css_files[0].lstrip('/')).read_text()

def inline_font(match):
    url = match.group(1).strip('\"\'')
    path = BUILD / url.lstrip('/')
    if path.exists() and path.suffix in {'.woff', '.woff2', '.ttf', '.otf'}:
        mime = mimetypes.guess_type(str(path))[0] or 'font/ttf'
        return 'url("data:' + mime + ';base64,' + base64.b64encode(path.read_bytes()).decode() + '")'
    return match.group(0)
css = re.sub(r'url\(([^)]+)\)', inline_font, css)
for media in sorted((ROOT / 'handoff/assets/manus-storage').iterdir()):
    source = '/manus-storage/' + media.name
    destination = mapping.get(media.name, base + '/manus-storage/' + urllib.parse.quote(media.name))
    js = js.replace(source, destination)
    css = css.replace(source, destination)
# Remove module preload boilerplate tags and replace external compiled files with inline content.
html = re.sub(r'<script[^>]+src="[^"]+"[^>]*></script>', '', html)
html = re.sub(r'<link[^>]+(?:rel="modulepreload"|href="[^"]+\.css")[^>]*>', '', html)
config = json.dumps(args.lead_endpoint).replace('<', '\\u003c')
html = html.replace('</head>', '<style>' + css.replace('</style', '<\\/style') + '</style></head>')
html = html.replace('</body>', '<script>window.GCSP_LEAD_ENDPOINT=' + config + ';</script><script type="module">' + js.replace('</script', '<\\/script') + '</script></body>')
html = re.sub(r'(?m)^[ \t]+$', '', html)
out = ROOT / args.output
out.mkdir(parents=True, exist_ok=True)
(out / 'chipseal').mkdir(exist_ok=True)
(out / 'index.html').write_text(html)
(out / 'chipseal/index.html').write_text(html.replace('<title>Grand Canyon State Paving | Chip Seal Paving Across Arizona</title>', '<title>Chip Seal Explained | Grand Canyon State Paving</title>'))
if base == '/assets':
    shutil.copytree(ROOT / 'handoff/assets/manus-storage', out / 'assets/manus-storage', dirs_exist_ok=True)
(out / '.nojekyll').write_text('')
for page in [out / 'index.html', out / 'chipseal/index.html']:
    if page.stat().st_size > 5 * 1024 * 1024:
        raise ValueError('Page exceeds GHL 5 MB HTML limit')
    print(str(page.relative_to(ROOT)), page.stat().st_size, 'bytes')
print('Lead endpoint:', 'configured (not live-validated)' if args.lead_endpoint else 'NOT configured; public form disabled')
print('Media:', 'absolute HTTPS URLs' if base.startswith('https://') or mapping else 'local /assets paths; upload assets and regenerate for GHL')
