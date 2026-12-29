#!/usr/bin/env python3
"""Finite local-only browser validation; no real lead/provider requests."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from functools import partial
import hashlib, json, re, tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
SITE = ROOT / 'handoff/static-site'
results = {'assets': 0, 'responsive': [], 'mockOnly': True}
for item in json.loads((ROOT / 'handoff/asset-manifest.json').read_text()):
    p = ROOT / item['path']
    assert p.stat().st_size == item['bytes']
    assert hashlib.sha256(p.read_bytes()).hexdigest() == item['sha256']
    results['assets'] += 1
for p in [SITE / 'index.html', SITE / 'chipseal/index.html']:
    assert p.stat().st_size < 5 * 1024 * 1024
    text = p.read_text()
    assert 'fonts.googleapis.com' not in text and 'fonts.gstatic.com' not in text
    assert 'YOUR-ASSET-HOST' not in text and '/manus-storage/' not in text.replace('/assets/manus-storage/', '')

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=str(SITE)))
Thread(target=server.serve_forever, daemon=True).start()
origin = f'http://127.0.0.1:{server.server_port}'
try:
    with sync_playwright() as play:
        browser = play.chromium.launch(headless=True, args=['--no-sandbox'])
        for width in [375, 1440]:
            for route in ['/', '/chipseal/']:
                page = browser.new_page(viewport={'width': width, 'height': 900})
                errors = []; remote = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                page.on('request', lambda request: remote.append(request.url) if not request.url.startswith(origin) else None)
                page.goto(origin + route, wait_until='networkidle')
                page.evaluate('document.fonts.ready')
                assert page.get_by_role('link', name='Grand Canyon State Paving home').count() >= 1
                assert page.locator('body').evaluate('(el) => el.scrollWidth <= innerWidth')
                page.locator('img').evaluate_all("(imgs) => imgs.forEach(img => { img.loading = 'eager'; })")
                page.wait_for_function('Array.from(document.images).every(img => img.complete && img.naturalWidth > 0)')
                assert page.locator('img').evaluate_all('(imgs) => imgs.every(img => img.complete && img.naturalWidth > 0)')
                assert not errors, errors
                assert not remote, remote
                if route == '/':
                    assert page.get_by_role('button', name='Send Quote Request').is_disabled()
                    assert page.get_by_text('Online requests are not available on this exported page yet.', exact=False).count() == 1
                    if width == 375:
                        page.locator('a[href="#quote"]').first.click()
                        page.wait_for_timeout(900)
                        assert abs(page.locator('#quote').bounding_box()['y']) < 3
                else:
                    video = page.locator('video')
                    assert video.count() == 1 and video.get_attribute('controls') is not None
                    assert video.evaluate('(el) => el.readyState >= 1 && el.duration > 40 && el.duration < 60')
                results['responsive'].append({'width': width, 'route': route, 'passed': True})
                page.close()
        page = browser.new_page()
        page.goto(origin, wait_until='networkidle')
        page.evaluate("window.GCSP_LEAD_ENDPOINT='https://mock-leads.invalid/quote'")
        page.locator('#quote-name').fill('MOCK EXPORT VALIDATION ONLY')
        page.locator('#quote-phone').fill('(928) 555-0123')
        page.locator('#quote-project-type').select_option('private-road')
        requests = []
        responses = [{'success': False, 'stored': False}, {'success': True, 'stored': False}, {'success': True, 'stored': True}]
        def mock(route):
            requests.append(route.request.post_data_json)
            route.fulfill(status=200, content_type='application/json', body=json.dumps(responses.pop(0)))
        page.route('https://mock-leads.invalid/quote', mock)
        for expected in [False, False, True]:
            page.get_by_role('button', name='Send Quote Request').click()
            if expected:
                page.get_by_text('Request received', exact=True).wait_for()
            else:
                page.get_by_role('alert').wait_for()
                assert page.get_by_text('Request received', exact=True).count() == 0
                assert page.locator('#quote-phone').input_value() == '(928) 555-0123'
        assert len(requests) == 3
        assert len({r['submissionId'] for r in requests}) == 1
        assert all(r['phone'] == '(928) 555-0123' and r['projectType'] == 'private-road' for r in requests)
        results['form'] = {'failClosed': True, 'durableConfirmationRequired': True, 'retryIdStable': True, 'phonePreserved': True, 'mockRequests': len(requests)}
        browser.close()
finally:
    server.shutdown()
(ROOT / 'handoff/validation.json').write_text(json.dumps(results, indent=2) + '\n')
print(json.dumps(results, indent=2))
