"""Existing-client support: triage, secure sign-in, ticket receipt, and accessibility of the portal page.

Needs the website on :3000 and the stand-in API. Easiest: python assistant-api/e2e/run.py support
"""
import json, os, re, sys, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

SITE = "http://localhost:3000"
AXE = str(Path(__file__).parents[1] / "node_modules/axe-core/axe.min.js")
SHOTS = os.environ.get("SHOTS_DIR", ".")
results = []

def check(name, fn):
    try:
        fn()
        results.append(("PASS", name, ""))
    except Exception as e:
        results.append(("FAIL", name, str(e).split("\n")[0][:240]))

def saved():
    return json.load(urllib.request.urlopen("http://localhost:8798"))

def audit(page, label):
    page.screenshot(path=f"{SHOTS}/support-{label}.png", full_page=True)
    page.add_script_tag(path=AXE)
    found = page.evaluate("""async () => (await axe.run(document.querySelector('#zoiko-assistant-panel:not([hidden])')
        || document.querySelector('main'), { runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'] })).violations
        .map(v => `${v.id}: ${v.nodes[0].target.join(' ')}`)""")
    assert not found, f"{label}: {found}"
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), f"{label}: scrolls sideways"

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome")

    for width, height in [(1440, 900), (320, 640)]:
        context = browser.new_context(viewport={"width": width, "height": height}, reduced_motion="reduce")
        page = context.new_page()
        urls, errors = [], []
        page.on("framenavigated", lambda f: urls.append(f.url))
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(SITE, wait_until="networkidle", timeout=120000)
        page.get_by_role("button", name="open Zoiko Digital Assistant").click()
        d = page.locator("#zoiko-assistant-panel")
        btn = lambda name: d.get_by_role("button", name=name, exact=True)
        action = "Existing client support" if width > 600 else "Client support"

        def triage():
            page.get_by_label("Your message").fill("checkout fails, password: hunter2")
            page.keyboard.press("Enter")
            expect(d.get_by_role("list", name="Sources")).to_be_visible(timeout=20000)
            d.get_by_role("button", name=action).click()
            d.get_by_label("Service").select_option("web_app")
            d.get_by_label("Is your work blocked?").select_option("some")
            d.get_by_label("Short description (optional)").fill("Checkout shows an error")
            btn("Check public status").click()
            expect(d).to_contain_text("Degraded performance")
            expect(d).to_contain_text("Slow page loads")
        check(f"{width}: status shows the published state and incident", triage)

        def guidance():
            btn("Continue").click()
            d.get_by_text("Reload and try again").click()
            expect(d).to_contain_text("Last reviewed 2026-12-25")
            btn("Still need help").click()
            expect(d).to_contain_text("We will not ask for your password here.")
        check(f"{width}: approved guide, then escalation", guidance)

        def security():
            btn("Back").click()
            expect(d.get_by_label("Short description (optional)")).to_have_value("Checkout shows an error")
            d.get_by_label("What is wrong?").select_option("security")
            expect(d.get_by_label("Short description (optional)")).to_have_count(0)
            btn("Continue").click()
            expect(d).to_contain_text("don't send passwords")
            expect(btn("Continue to secure sign-in")).to_have_count(0)
            btn("Back").click()
            d.get_by_label("What is wrong?").select_option("not_working")
        check(f"{width}: security concerns skip troubleshooting; entries are kept", security)

        def signin():
            btn("Contact support instead").click()
            d.get_by_role("checkbox").check()
            btn("Continue to secure sign-in").click()
            page.wait_for_url("http://localhost:8797/**", timeout=20000)
            page.get_by_role("link", name="Sign in as Alex Client").click()
            page.wait_for_url(f"{SITE}/support-portal", timeout=60000)
            expect(page.get_by_text("We carried over")).to_be_visible(timeout=20000)
            expect(page.get_by_label("What is happening?")).to_have_value("Checkout shows an error")
            expect(page.locator("main")).to_contain_text("password: [removed]")
            assert not any(re.search("Checkout|hunter2|org-a", u) for u in urls), urls
            audit(page, f"form-{width}")
        check(f"{width}: secure sign-in carries the summary, nothing in the address", signin)

        def lost_reply():
            def swallow(route):
                if route.request.method != "POST":
                    return route.continue_()
                route.fetch()
                route.abort()
            before = len(saved()["tickets"])
            page.route("**/support/tickets", swallow)
            page.get_by_role("button", name="Send support request").click()
            expect(page.get_by_role("alert").filter(has_text="could not confirm receipt")).to_be_visible()
            page.unroute("**/support/tickets")
            page.get_by_role("button", name="Check and retry").click()
            expect(page.get_by_role("heading", name="Your request has been received")).to_be_visible()
            expect(page.locator("main")).to_contain_text(re.compile(r"ZS-[0-9A-F]{10}"))
            tickets = saved()["tickets"]
            assert len(tickets) == before + 1, "exactly one ticket"
            assert "hunter2" not in json.dumps(tickets) and tickets[-1]["consultation"]["organizationId"] == "org-a"
            audit(page, f"received-{width}")
        check(f"{width}: lost reply, retry gives one ticket and a receipt", lost_reply)

        def signed_out():
            page.goto(f"{SITE}/support-portal?signin=failed", wait_until="networkidle")
            page.get_by_role("button", name="Sign out").click()
            expect(page.get_by_role("link", name="Continue to secure sign-in")).to_be_visible(timeout=20000)
            audit(page, f"signed-out-{width}")
            assert not errors, errors
        check(f"{width}: sign out", signed_out)
        context.close()
    browser.close()

for state, name, detail in results:
    print(state, name, detail)
passed = sum(r[0] == "PASS" for r in results)
print(f"{passed}/{len(results)} passed")
sys.exit(0 if passed == len(results) else 1)
