import json
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = "https://3000-ir8txmov8r1qwkzj9nuv3-80f5a8f8.us1.manus.computer"
results = []

def fulfill(route, value):
    payload = {"result": {"data": {"json": value}}}
    if "batch=1" in route.request.url:
        payload = [payload]
    route.fulfill(status=200, content_type="application/json", body=json.dumps(payload))

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    for width in [375, 1440]:
        page = browser.new_page(viewport={"width": width, "height": 900})
        page.add_init_script("""document.addEventListener('DOMContentLoaded', () => {
            const style = document.createElement('style');
            style.textContent = '#manus-previewer-root { pointer-events: none !important; }';
            document.head.appendChild(style);
        });""")
        attempts = []
        def quote_handler(route):
            body = route.request.post_data_json
            request = body.get("0", body).get("json", {})
            attempts.append(request)
            if len(attempts) == 1:
                error = {"error": {"json": {"message": "Synthetic storage outage", "code": -32603, "data": {"code": "INTERNAL_SERVER_ERROR", "httpStatus": 500, "path": "quote.submit"}}}}
                route.fulfill(status=500, content_type="application/json", body=json.dumps([error] if "batch=1" in route.request.url else error))
            else:
                fulfill(route, {"success": True})
        page.route("**/api/trpc/quote.submit*", quote_handler)
        # Block all auth/list access for public form tests.
        page.route("**/api/trpc/auth.me*", lambda route: fulfill(route, None))
        page.goto(BASE + "/#quote", wait_until="networkidle")
        assert page.locator('#quote input').count() == 2
        assert page.locator('#quote select').count() == 1
        page.locator('#quote-name').fill("Synthetic Browser Test")
        page.locator('#quote-phone').fill("928-555-0100")
        page.get_by_role("button", name="Send Quote Request", exact=True).click()
        page.get_by_role("alert").filter(has_text="We couldn’t send").wait_for()
        assert page.locator('#quote-name').input_value() == "Synthetic Browser Test"
        page.get_by_role("button", name="Send Quote Request", exact=True).click()
        page.get_by_text("Request received", exact=True).wait_for()
        assert attempts[0]["submissionId"] == attempts[1]["submissionId"]
        page.get_by_role("button", name="Send another request").click()
        assert page.locator('#quote-name').input_value() == ""
        page.locator('#quote-name').fill("Synthetic Browser Test")
        page.locator('#quote-phone').fill("928-555-0100")
        page.get_by_role("button", name="Send Quote Request", exact=True).click()
        page.get_by_text("Request received", exact=True).wait_for()
        assert attempts[2]["submissionId"] != attempts[1]["submissionId"]
        results.append({"width": width, "failurePreservesFields": True, "retryReusesIdentity": True, "newRequestRotatesIdentity": True, "publicFields": 3})
        page.close()

    page = browser.new_page(viewport={"width": 1440, "height": 900})
    admin = {"id": 1, "role": "admin", "name": "Synthetic Admin", "email": "admin@example.test"}
    sheet_state = {"id": "4db8682d-5bdc-4e6e-9fa0-505b85f8a0b4", "status": "failed", "attempts": 1, "lockedUntil": None, "lastError": "Sheets runtime not configured"}
    def admin_handler(route):
        from urllib.parse import urlparse, unquote
        names = unquote(urlparse(route.request.url).path.split('/api/trpc/')[1]).split(',')
        if "leadAdmin.retrySheet" in names:
            sheet_state.update({"status": "appended", "lastError": None})
        values = {
            "auth.me": admin,
            "leadAdmin.status": {"emailReady": False, "emailError": "Configure RESEND_API_KEY and LEAD_EMAIL_FROM", "recipients": ["dillon@ajaxdigital.com"], "worker": None, "sheetsReady": False, "sheetsError": "Configure protected renewable Google credentials"},
            "leadAdmin.list": [{"id": 17, "name": "Synthetic Admin Lead", "phone": "928-555-0100", "projectType": "residential-driveway", "status": "new", "createdAt": "2026-11-22T19:00:00Z", "sheetAppend": sheet_state, "notifications": [{"id": "4db8682d-5bdc-4e6e-9fa0-505b85f8a0b4", "recipient": "dillon@ajaxdigital.com", "status": "failed", "attempts": 0, "lastError": "Email not configured", "lockedUntil": None, "providerMessageId": None}]}],
            "leadAdmin.retrySheet": {"queued": True, "reason": "queued"},
        }
        assert all(name in values for name in names), names
        payload = [{"result": {"data": {"json": values[name]}}} for name in names]
        route.fulfill(status=200, content_type="application/json", body=json.dumps(payload if "batch=1" in route.request.url else payload[0]))
    page.route("**/api/trpc/**", admin_handler)
    page.goto(BASE + "/admin/leads", wait_until="networkidle")
    page.get_by_role("heading", name="Leads & email notifications").wait_for()
    page.get_by_text("Email not configured", exact=True).wait_for()
    assert page.get_by_role("button", name="Retry safely").is_visible()
    page.get_by_text("Sheets runtime not configured", exact=True).wait_for()
    page.get_by_role("button", name="Retry Sheets safely").click()
    page.get_by_text("Sheets: Append confirmed", exact=True).wait_for()
    assert page.get_by_role("button", name="Retry Sheets safely").count() == 0
    page.screenshot(path="/home/ubuntu/screenshots/lead-admin-synthetic.png", full_page=True)
    results.append({"adminStatus": "synthetic mock only", "credentialBlockerVisible": True, "retryVisible": True, "sheetsRetryMockOnly": True, "noLiveSheetWrites": True})
    page.close()
    browser.close()

Path('/home/ubuntu/gcstatepaving/research/lead-browser-validation.json').write_text(json.dumps(results, indent=2) + '\n')
print(json.dumps(results, indent=2), flush=True)
