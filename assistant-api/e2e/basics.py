import sys, time, urllib.request
from playwright.sync_api import sync_playwright, expect

SITE = "http://localhost:3000"
API = "**/api/v1/public-assistant/**"
results = []

def check(name, fn):
    try:
        fn(); results.append(("PASS", name, ""))
    except Exception as e:
        results.append(("FAIL", name, str(e).split("\n")[0][:220]))

for _ in range(60):
    try:
        urllib.request.urlopen("http://localhost:8787/healthz"); break
    except Exception:
        time.sleep(0.5)

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome")

    def new_page(w, h, **kw):
        ctx = browser.new_context(viewport={"width": w, "height": h}, **kw)
        page = ctx.new_page()
        errors, calls = [], []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: calls.append((r.method, r.url)) if "public-assistant" in r.url else None)
        page.goto(SITE, wait_until="networkidle", timeout=120000)
        return page, errors, calls

    # ---------- desktop ----------
    page, errors, calls = new_page(1440, 900)
    launcher = page.get_by_role("button", name="open Zoiko Digital Assistant")
    dialog = page.get_by_role("dialog", name="Zoiko Digital Assistant")
    box = page.get_by_label("Your message")
    log = page.get_by_role("log")

    def not_auto():
        expect(launcher).to_be_visible(); expect(dialog).to_have_count(0)
        # Only the release check: no session, message or anything identifying the visitor.
        assert [(m, u.rsplit("/", 1)[1]) for m, u in calls if m != "OPTIONS"] == [("GET", "config")], calls
    check("never auto-opens; loading a page only checks the release setting", not_auto)
    page.screenshot(path="d-closed.png")

    def opens():
        launcher.click(); expect(dialog).to_be_visible(); expect(box).to_be_focused()
        time.sleep(1)
        assert [c for c in calls if c[1].endswith("/config")], calls
        assert not [c for c in calls if "sessions" in c[1]], "session created before first message"
    check("opens, focuses composer, no session yet", opens)
    page.screenshot(path="d-welcome.png")

    def size():
        b = dialog.bounding_box(); assert round(b["width"]) == 420 and b["height"] <= 720, b
        assert round(1440 - b["x"] - b["width"]) == 24 and round(900 - b["y"] - b["height"]) == 24, b
    check("desktop panel 420px, 24px inset", size)

    def intent():
        page.get_by_role("button", name="Explore our six services").click()
        expect(log).to_contain_text("six service pillars")
        expect(log).to_contain_text("Managed Digital Operations")
    check("quick action returns approved reply", intent)
    page.screenshot(path="d-reply.png")

    def typed():
        box.fill("We need a secure client portal and ongoing managed support.")
        box.press("Shift+Enter"); box.type("Line two"); box.press("Enter")
        expect(log).to_contain_text("can't answer typed questions yet")
        expect(box).to_have_value("")
    check("Shift+Enter newline, Enter sends, honest free-text reply", typed)
    page.screenshot(path="d-typed.png")

    def minimise():
        box.fill("unsent draft"); box.press("Escape")
        expect(dialog).to_be_hidden(); expect(launcher).to_be_focused()
        launcher.click(); expect(box).to_have_value("unsent draft")
        expect(log).to_contain_text("six service pillars")
    check("Escape minimises, restores focus, keeps draft and chat", minimise)

    def nav():
        page.get_by_role("link", name="Explore services & solutions").click()
        page.wait_for_url("**/services-solutions", timeout=60000)
        expect(dialog).to_be_visible(); expect(log).to_contain_text("six service pillars")
    check("in-chat link navigates and conversation persists", nav)

    def menu():
        page.get_by_role("button", name="More options").click()
        page.get_by_role("button", name="New conversation").click()
        page.get_by_role("button", name="Start new").click()
        expect(log).not_to_contain_text("six service pillars"); expect(box).to_have_value("")
        page.get_by_role("button", name="More options").click()
        page.get_by_label("Your message").fill("x")
        page.get_by_role("button", name="More options").click()
        page.get_by_role("button", name="End conversation").click()
        page.get_by_role("alertdialog").get_by_role("button", name="End conversation").click()
        page.get_by_role("button", name="Return to website").click()
        expect(dialog).to_have_count(0); expect(launcher).to_be_focused()
    check("new conversation confirms; close clears and restores focus", menu)
    check("no console errors on desktop", lambda: (_ for _ in ()).throw(AssertionError(errors[:3])) if errors else None)

    # ---------- failures ----------
    page, errors, calls = new_page(1440, 900)
    launcher = page.get_by_role("button", name="open Zoiko Digital Assistant")
    log = page.get_by_role("log"); box = page.get_by_label("Your message")

    def offline():
        page.route(API, lambda r: r.abort())
        launcher.click()
        expect(page.get_by_role("alert").filter(has_text="unavailable right now")).to_be_visible()
        box.fill("tell me things"); box.press("Enter")
        expect(log).to_contain_text("Not sent")
        expect(page.get_by_role("link", name="Email our team")).to_be_visible()
    check("offline shows unavailable notice with contact and retry", offline)
    page.screenshot(path="d-offline.png")

    def recovers():
        page.unroute(API)
        log.get_by_role("button", name="Retry").click()
        expect(log).to_contain_text("can't answer typed questions yet")
        expect(log).not_to_contain_text("Not sent")
        assert log.get_by_text("tell me things", exact=True).count() == 1
    check("retry after outage succeeds without duplicate turn", recovers)

    def limited():
        cors = {"Access-Control-Allow-Origin": SITE, "Access-Control-Allow-Credentials": "true", "Access-Control-Expose-Headers": "Retry-After", "Retry-After": "3"}
        page.route("**/messages", lambda r: r.fulfill(status=429, headers=cors, content_type="application/json", body='{"error":{"code":"rate_limited","message":"x"}}') if r.request.method == "POST" else r.continue_())
        box.fill("again"); box.press("Enter")
        expect(page.get_by_role("alert").filter(has_text="sending messages quickly")).to_be_visible()
        box.fill("kept draft"); expect(page.get_by_role("button", name="Send message")).to_be_disabled()
        page.unroute("**/messages")
        expect(page.get_by_role("button", name="Send message")).to_be_enabled(timeout=8000)
        expect(box).to_have_value("kept draft")
    check("429 blocks sending, keeps draft, lifts after Retry-After", limited)

    def stop():
        held = []
        page.route("**/messages", lambda r: held.append(r))
        box.fill("slow one"); box.press("Enter")
        page.get_by_role("button", name="Stop").click()
        expect(log).to_contain_text("Canceled")
        page.unroute("**/messages")
    check("Stop cancels a pending request", stop)

    # ---------- mobile ----------
    for w, h in [(390, 844), (320, 640)]:
        page, errors, calls = new_page(w, h, is_mobile=True, has_touch=True)
        launcher = page.get_by_role("button", name="open Zoiko Digital Assistant")
        dialog = page.get_by_role("dialog", name="Zoiko Digital Assistant")

        def closed():
            b = launcher.bounding_box()
            assert round(b["width"]) == 62 and round(w - b["x"] - b["width"]) <= 20, b
        check(f"{w}px: launcher size and edge inset", closed)

        def full():
            launcher.tap(); expect(dialog).to_be_visible()
            expect(dialog).to_have_attribute("aria-modal", "true")
            page.wait_for_timeout(500)
            b = dialog.bounding_box(); assert round(b["width"]) == w and round(b["height"]) == h, b
            over = dialog.evaluate("d => [...d.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 2 && r.right > innerWidth + 1 }).length")
            assert over == 0, f"{over} elements overflow"
            assert page.evaluate("document.body.style.overflow") == "hidden"
        check(f"{w}px: full screen modal, no horizontal overflow, scroll locked", full)
        page.screenshot(path=f"m{w}-welcome.png")

        def trap():
            for _ in range(20):
                page.keyboard.press("Tab")
                assert dialog.evaluate("d => d.contains(document.activeElement)"), "focus escaped"
        check(f"{w}px: focus stays inside dialog", trap)

        def chat():
            page.get_by_label("Your message").fill("I forgot my password")
            page.get_by_role("button", name="Send message").tap()
            expect(page.get_by_role("log")).to_contain_text("Help & Support page")
            log_h = page.get_by_role("log").bounding_box()["height"]
            assert log_h > 180, f"transcript only {log_h}px tall"
        check(f"{w}px: reply shown, transcript still usable", chat)
        page.screenshot(path=f"m{w}-reply.png")

        def leave():
            page.get_by_role("link", name="Help & Support").last.tap()
            page.wait_for_url("**/help-support", timeout=60000)
            expect(dialog).to_be_hidden()
            assert page.evaluate("document.body.style.overflow") != "hidden"
        check(f"{w}px: following a link minimises and unlocks scroll", leave)
        check(f"{w}px: no console errors", lambda: (_ for _ in ()).throw(AssertionError(errors[:3])) if errors else None)

    browser.close()

for r in results: print(*r)
print(sum(r[0] == "PASS" for r in results), "/", len(results))
