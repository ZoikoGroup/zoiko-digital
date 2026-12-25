"""Gradual release and the kill switch, against a running API that reads CONTROL_FILE."""
import json, os, sys, time
from playwright.sync_api import sync_playwright, expect

CONTROL = os.environ["CONTROL_FILE"]
results = []

def check(name, fn):
    try:
        fn(); results.append(("PASS", name, ""))
    except Exception as error:
        results.append(("FAIL", name, str(error).split("\n")[0][:200]))

def set_controls(**values):
    with open(CONTROL, "w") as file:
        json.dump(values, file)
    time.sleep(5.5)  # The API rereads the file every five seconds.

with sync_playwright() as p:
    browser = p.chromium.launch(channel=os.environ.get("BROWSER_CHANNEL", "chrome"))

    def visit(query=""):
        page = browser.new_context().new_page()
        page.goto("http://localhost:3000/" + query, wait_until="networkidle", timeout=120000)
        return page

    launcher = lambda page: page.get_by_role("button", name="open Zoiko Digital Assistant")

    def hidden():
        set_controls(rolloutPercent=0)
        page = visit()
        expect(launcher(page)).to_have_count(0)
    check("0 percent: visitors don't see the assistant", hidden)

    def pilot():
        page = visit("?assistant=preview")
        expect(launcher(page)).to_be_visible()
        page.goto("http://localhost:3000/about", wait_until="networkidle")
        expect(launcher(page)).to_be_visible()
    check("preview link shows it for the pilot, on later pages too", pilot)

    def released():
        set_controls(rolloutPercent=100)
        expect(launcher(visit())).to_be_visible()
    check("100 percent: everyone sees it", released)

    def killed():
        page = visit()
        launcher(page).click()
        set_controls(enabled=False)
        page.get_by_label("Your message").fill("hello")
        page.get_by_label("Your message").press("Enter")
        panel = page.get_by_role("dialog")
        expect(panel).to_contain_text("unavailable right now")
        expect(panel.get_by_role("link", name="Email our team")).to_be_visible()
        expect(page.get_by_role("log")).to_contain_text("Not sent")
    check("kill switch: an open chat stops and offers contact routes", killed)
    set_controls()
    browser.close()

for result in results:
    print(*result)
print(sum(r[0] == "PASS" for r in results), "/", len(results))
sys.exit(0 if all(r[0] == "PASS" for r in results) else 1)
