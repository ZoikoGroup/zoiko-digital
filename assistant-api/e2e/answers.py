import time, urllib.request, re
from playwright.sync_api import sync_playwright, expect
results = []
def check(name, fn):
    try: fn(); results.append(("PASS", name, ""))
    except Exception as e: results.append(("FAIL", name, str(e).split("\n")[0][:200]))
for _ in range(60):
    try: urllib.request.urlopen("http://localhost:8787/healthz"); break
    except Exception: time.sleep(0.5)
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, permissions=["clipboard-read", "clipboard-write"])
    page = ctx.new_page(); errors = []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.goto("http://localhost:3000", wait_until="networkidle", timeout=120000)
    page.get_by_role("button", name="open Zoiko Digital Assistant").click()
    log = page.get_by_role("log"); box = page.get_by_label("Your message")
    def notice():
        expect(page.get_by_role("dialog")).to_contain_text("third-party AI service")
    check("discloses AI processing", notice)
    def streams():
        box.fill("What do managed IT services include?"); box.press("Enter")
        expect(log).to_contain_text("specialist provider.")
        expect(page.get_by_role("list", name="Sources")).to_have_count(0)
        page.screenshot(path="p2-streaming.png")
        expect(page.get_by_role("list", name="Sources")).to_be_visible(timeout=15000)
        expect(log.get_by_text("prevent problems", exact=False)).to_have_count(1)
    check("streams provisionally, then final with sources, no duplicate", streams)
    page.screenshot(path="p2-final.png")
    def tools():
        yes = page.get_by_role("button", name="Yes"); 
        with page.expect_response(lambda r: r.url.endswith("/feedback") and r.request.method == "PUT") as info: yes.click()
        assert info.value.status == 200
        expect(yes).to_have_attribute("aria-pressed", "true")
        page.get_by_role("button", name="Copy").click()
        expect(page.get_by_role("button", name="Copied")).to_be_visible()
        assert "specialist provider" in page.evaluate("navigator.clipboard.readText()")
    check("feedback is recorded and copy works", tools)
    def stop():
        box.fill("slow managed IT question"); box.press("Enter")
        expect(log).to_contain_text("Assistant is replying")
        page.wait_for_timeout(4500)
        page.get_by_role("button", name="Stop").click()
        expect(log).to_contain_text("Response incomplete"); expect(log).to_contain_text("Canceled")
        expect(box).to_be_enabled()
    check("Stop keeps partial text marked incomplete", stop)
    page.screenshot(path="p2-stopped.png")
    def jump():
        box.fill("slow managed IT backups"); box.press("Enter"); page.wait_for_timeout(800)
        log.evaluate("e => e.scrollTop = 0"); page.wait_for_timeout(1500)
        assert log.evaluate("e => e.scrollTop") < 40, "view was pulled down"
        page.get_by_role("button", name="Jump to latest").click()
        page.wait_for_timeout(300)
        assert log.evaluate("e => e.scrollHeight - e.scrollTop - e.clientHeight") < 40
        page.get_by_role("button", name="Stop").click()
    check("reading earlier messages is not interrupted; Jump to latest works", jump)
    def source_link():
        log.get_by_role("list", name="Sources").first.get_by_role("link").first.click()
        page.wait_for_url("**/managed-it-services", timeout=60000)
        expect(log).to_contain_text("specialist provider")
    check("source link opens the page, chat persists", source_link)
    def markup():
        box.fill('<img src=x onerror="window.__injected=1"> managed IT'); box.press("Enter")
        expect(log).to_contain_text('<img src=x onerror=')
        page.wait_for_timeout(1500)
        assert page.evaluate("window.__injected") is None
        assert log.locator('img[src="x"]').count() == 0
    check("typed markup is shown as text, never run", markup)
    check("no console errors", lambda: (_ for _ in ()).throw(AssertionError(errors[:3])) if errors else None)
    m = b.new_page(viewport={"width": 320, "height": 640})
    m.goto("http://localhost:3000", wait_until="networkidle")
    def mobile():
        m.get_by_role("button", name="open Zoiko Digital Assistant").click()
        m.get_by_label("Your message").fill("managed IT"); m.get_by_label("Your message").press("Enter")
        expect(m.get_by_role("list", name="Sources")).to_be_visible(timeout=20000)
        over = m.get_by_role("dialog").evaluate("d => [...d.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 2 && r.right > innerWidth + 1 }).length")
        assert over == 0, over
    check("320px: sources and tools fit", mobile)
    m.screenshot(path="p2-mobile.png")
    b.close()
for r in results: print(*r)
print(sum(r[0]=="PASS" for r in results), "/", len(results))
