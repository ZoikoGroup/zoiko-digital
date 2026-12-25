import time, json, re, urllib.request
from playwright.sync_api import sync_playwright, expect
results = []
def check(name, fn):
    try: fn(); results.append(("PASS", name, ""))
    except Exception as e: results.append(("FAIL", name, str(e).split("\n")[0][:220]))
def received(): return [json.loads(l) for l in open("crm.log", encoding="utf-8") if l.strip()]
for _ in range(60):
    try: urllib.request.urlopen("http://localhost:8787/healthz"); break
    except Exception: time.sleep(0.5)
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    def open_page(w, h):
        page = b.new_page(viewport={"width": w, "height": h}); errors = []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.goto("http://localhost:3000", wait_until="networkidle", timeout=120000)
        page.get_by_role("button", name="open Zoiko Digital Assistant").click()
        return page, errors
    page, errors = open_page(1440, 900)
    d = page.get_by_role("dialog", name="Zoiko Digital Assistant")
    btn = lambda n: d.get_by_role("button", name=n, exact=True)
    def start():
        page.get_by_label("Your message").fill("We need a secure client portal. password: hunter2"); page.keyboard.press("Enter")
        expect(page.get_by_role("log")).to_contain_text("typed questions yet")
        btn("Discuss my project").click()
        expect(d.get_by_role("heading", name="What would you like to achieve?")).to_be_focused()
    check("opens the project form and focuses the heading", start)
    page.screenshot(path="p3-step1.png")
    def validate():
        btn("Continue").click()
        expect(d.get_by_role("alert")).to_contain_text("Choose what you'd like to achieve")
        expect(d.get_by_role("alert")).to_be_focused()
    check("blocks a missing goal with a focused error summary", validate)
    def steps():
        d.get_by_text("Modernize a system").click()
        d.get_by_label("Tell us about your goal").fill("Modernize our customer portal")
        d.get_by_label("Service (optional)").select_option("Digital Products & Platforms")
        btn("Continue").click()
        d.get_by_label("Organization").fill("Example Org"); d.get_by_label("From").fill("500"); d.get_by_label("To").fill("100")
        btn("Continue").click(); expect(d.get_by_role("alert")).to_contain_text("lower than the minimum")
        d.get_by_label("To").fill("900"); btn("Continue").click()
        btn("Review request").click(); expect(d.get_by_role("alert")).to_contain_text("Enter your name")
        d.get_by_label("Your name").fill("Test Person"); d.get_by_label("Email", exact=True).fill("test@example.test")
    check("validates each step", steps)
    def keep():
        btn("Back to conversation").click()
        expect(page.get_by_role("log")).to_contain_text("secure client portal")
        btn("Discuss my project").click(); btn("Continue").click(); btn("Continue").click()
        expect(d.get_by_label("Your name")).to_have_value("Test Person")
    check("going back to the chat keeps the draft", keep)
    def excerpt():
        box = d.get_by_role("checkbox")
        expect(box).not_to_be_checked()
        expect(d).to_contain_text("password: [removed]")
        box.check(); btn("Review request").click()
        expect(d.get_by_role("heading", name="Check your request")).to_be_visible()
        for t in ["Modernize a system", "Example Org", "500", "900", "test@example.test", "password: [removed]"]:
            expect(d.locator("dl")).to_contain_text(t)
        assert received() == []
    check("excerpt is opt-in and redacted; review shows the payload; nothing sent yet", excerpt)
    page.screenshot(path="p3-review.png")
    def outage():
        page.route("**/consultations", lambda r: r.abort() if r.request.method == "POST" else r.continue_())
        btn("Send consultation request").click()
        expect(d.get_by_role("alert")).to_contain_text("could not confirm receipt")
        expect(d).not_to_contain_text("has been received")
        page.unroute("**/consultations")
    check("network failure shows no false success", outage)
    def lost_reply():
        # The server accepts, but the browser never hears back.
        def swallow(route):
            if route.request.method != "POST": return route.continue_()
            route.fetch(); route.abort()
        page.route("**/consultations", swallow)
        btn("Check and retry").click()
        expect(d.get_by_role("alert")).to_contain_text("could not confirm receipt")
        page.unroute("**/consultations")
        btn("Check and retry").dblclick()
        expect(d).to_contain_text("Your consultation request has been received.")
        expect(d).to_contain_text("ZD-")
        for _ in range(30):
            if received(): break
            time.sleep(0.5)
        time.sleep(1.5)
        got = received()
        assert len(got) == 1, len(got)
        assert got[0]["queue"] == "digital-products" and "hunter2" not in json.dumps(got[0]) and len(got[0]["excerpts"]) == 1, got[0]
        assert got[0]["reference"] in d.inner_text()
    check("lost response then retry: one request, delivered once, redacted", lost_reply)
    page.screenshot(path="p3-received.png")
    def direct():
        btn("Return to conversation").click()
        btn("Talk to a specialist").click()
        expect(d.get_by_role("heading", name="How can we reach you?")).to_be_visible()
        d.get_by_label("Why are you getting in touch?").fill("Please call me")
        d.get_by_label("Your name").fill("Second Person"); d.get_by_label("Email", exact=True).fill("two@example.test")
        d.get_by_text("phone", exact=True).click(); btn("Review request").click()
        expect(d.get_by_role("alert")).to_contain_text("phone number")
        d.get_by_label(re.compile("^Phone")).fill("+44 20 7946 0000"); btn("Review request").click()
        btn("Send consultation request").click()
        expect(d).to_contain_text("has been received")
    check("direct route needs only contact and reason", direct)
    def warn():
        btn("Return to conversation").click(); btn("Talk to a specialist").click()
        d.get_by_label("Your name").fill("Unsent")
        btn("More options").click(); btn("End conversation").click()
        expect(d.get_by_role("alertdialog")).to_contain_text("unsent request")
        btn("Keep chatting").click(); expect(d.get_by_label("Your name")).to_have_value("Unsent")
    check("warns before discarding an unsent request", warn)
    check("no unexpected console errors", lambda: (_ for _ in ()).throw(AssertionError(errors)) if [e for e in errors if "ERR_FAILED" not in e] else None)
    m, merr = open_page(320, 640)
    md = m.get_by_role("dialog", name="Zoiko Digital Assistant")
    def mobile():
        md.get_by_role("button", name="New project").click()
        over = lambda: md.evaluate("d => [...d.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 2 && r.right > innerWidth + 1 }).length")
        assert over() == 0
        md.get_by_text("Build a product").click(); md.get_by_role("button", name="Continue").click(); assert over() == 0
        for _ in range(12):
            m.keyboard.press("Tab")
            assert md.evaluate("d => d.contains(document.activeElement)")
    check("320px: form fits and keeps focus inside", mobile)
    m.screenshot(path="p3-mobile.png")
    b.close()
for r in results: print(*r)
print(sum(r[0]=="PASS" for r in results), "/", len(results))
