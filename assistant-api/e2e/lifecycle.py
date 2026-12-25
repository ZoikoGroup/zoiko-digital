import time, json, urllib.request
from playwright.sync_api import sync_playwright, expect
results = []
def check(name, fn):
    try: fn(); results.append(("PASS", name, ""))
    except Exception as e: results.append(("FAIL", name, str(e).split("\n")[0][:240]))
def saved(): return json.load(urllib.request.urlopen("http://localhost:8798"))
for _ in range(60):
    try: urllib.request.urlopen("http://localhost:8787/healthz"); break
    except Exception: time.sleep(0.5)
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    def open_page(w, h):
        ctx = b.new_context(viewport={"width": w, "height": h}); page = ctx.new_page(); errors = []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.goto("http://localhost:3000", wait_until="networkidle", timeout=120000)
        page.get_by_role("button", name="open Zoiko Digital Assistant").click()
        return ctx, page, errors
    ctx, page, errors = open_page(1440, 900)
    d = page.get_by_role("dialog", name="Zoiko Digital Assistant")
    log = page.get_by_role("log"); box = page.get_by_label("Your message")
    btn = lambda n: d.get_by_role("button", name=n, exact=True)
    confirm = lambda n: d.get_by_role("alertdialog").get_by_role("button", name=n, exact=True)
    def menu(item): btn("More options").click(); btn(item).click()
    def ask(text):
        box.fill(text); box.press("Enter")

    def report():
        ask("What do managed IT services include?")
        expect(d.get_by_role("list", name="Sources")).to_be_visible(timeout=20000)
        btn("Report incorrect answer").click()
        form = d.get_by_role("form", name="Feedback on this answer")
        expect(form.get_by_label("Incorrect")).to_be_checked()
        share = form.get_by_role("checkbox"); expect(share).not_to_be_checked()
        form.get_by_label("Comment (optional)").fill("Backups claim looks wrong")
        share.check(); page.screenshot(path="p4-feedback.png")
        btn("Send feedback").click()
        expect(d).to_contain_text("Thank you for your feedback.")
        f = saved()["feedback"]
        assert len(f) == 1 and f[0]["reason"] == "incorrect" and f[0]["question"].startswith("What do managed") and f[0]["answer"], f
    check("report an answer: sharing is opt-in, then stored", report)

    def change():
        btn("Yes").click(); expect(btn("Yes")).to_have_attribute("aria-pressed", "true")
        f = saved()["feedback"]
        assert len(f) == 1 and f[0]["rating"] == "up" and "question" not in f[0], f
        btn("No").click(); btn("Skip").click()
        expect(d.get_by_role("form")).to_have_count(0)
    check("changing the rating replaces it; the form can be skipped", change)

    def interrupted():
        # The server answers, but the reply never reaches the browser.
        def swallow(route):
            if route.request.method != "POST": return route.continue_()
            route.fetch(); route.abort()
        page.route("**/messages", swallow)
        ask("Do you offer managed IT backups?")
        expect(log).to_contain_text("Connection interrupted. It may have been received.")
        page.screenshot(path="p4-interrupted.png")
        page.unroute("**/messages")
        before = log.get_by_text("prevent problems", exact=False).count()
        btn("Check").click()
        expect(log).not_to_contain_text("Connection interrupted")
        expect(log.get_by_text("prevent problems", exact=False)).to_have_count(before + 1)
        expect(log.get_by_text("Do you offer managed IT backups?")).to_have_count(1)
    check("lost reply: Check recovers it without sending again", interrupted)

    def never_arrived():
        page.route("**/messages", lambda r: r.abort())
        ask("Is managed IT monitored?")
        expect(log).to_contain_text("Connection interrupted")
        page.unroute("**/messages")
        btn("Check").click()
        expect(log).to_contain_text("It didn't arrive. It's safe to retry.")
        expect(d).not_to_contain_text("unavailable right now")
        page.screenshot(path="p4-checked.png")
        btn("Retry").click()
        expect(log).not_to_contain_text("Not sent", timeout=20000)
    check("message that never arrived: Check says so, Retry sends it once", never_arrived)

    def offline():
        ctx.set_offline(True)
        expect(d.get_by_role("alert")).to_contain_text("You’re offline")
        box.fill("kept while offline"); expect(btn("Send message")).to_be_disabled()
        ctx.set_offline(False)
        expect(btn("Send message")).to_be_enabled()
        expect(box).to_have_value("kept while offline")
        expect(log).not_to_contain_text("kept while offline")
        box.fill("")
    check("offline keeps the draft and never auto-sends", offline)

    def stop():
        ask("slow managed IT question"); page.wait_for_timeout(3500)
        with page.expect_response(lambda r: r.url.endswith("/stop")) as info: btn("Stop").click()
        assert info.value.status == 200 and info.value.json()["state"] in ("stopped", "not_found")
        expect(log).to_contain_text("Response incomplete")
    check("Stop asks the server to cancel", stop)

    def privacy():
        menu("Privacy controls")
        expect(d.get_by_role("heading", name="Your conversation data")).to_be_focused()
        expect(d).to_contain_text("third-party AI service")
        expect(d.get_by_role("link", name="Make a privacy request")).to_be_visible()
        page.screenshot(path="p4-privacy.png")
        btn("Back to conversation").click(); expect(log).to_be_visible()
    check("privacy controls open and return to the chat", privacy)

    def cancel_delete():
        menu("Privacy controls"); btn("Delete this conversation").click()
        expect(confirm("Cancel")).to_be_focused()
        page.screenshot(path="p4-confirm-delete.png")
        page.keyboard.press("Escape")
        expect(d.get_by_role("alertdialog")).to_have_count(0)
        expect(btn("More options")).to_be_focused()
        expect(d).to_be_visible()
    check("delete asks first, starts on Cancel, Escape backs out", cancel_delete)

    def delete():
        held = []
        page.route("**/sessions/*", lambda r: held.append(r) if r.request.method == "DELETE" else r.continue_())
        btn("Delete this conversation").click(); confirm("Delete conversation").click()
        expect(d.get_by_role("heading", name="Deleting your conversation…")).to_be_visible()
        expect(d).not_to_contain_text("Conversation deleted")
        page.wait_for_timeout(300); held[0].abort()
        expect(d.get_by_role("heading", name="We couldn’t confirm the deletion")).to_be_visible()
        assert len(saved()["feedback"]) == 1
        page.unroute("**/sessions/*")
        btn("Try again").click()
        expect(d.get_by_role("heading", name="Conversation deleted")).to_be_focused()
        expect(d).to_contain_text("Deletion receipt:")
        assert saved()["feedback"] == []
        page.screenshot(path="p4-deleted.png")
    check("deletion: pending, honest failure, then confirmed with receipt", delete)

    def end():
        btn("Start new conversation").click(); expect(box).to_be_focused()
        expect(log).not_to_contain_text("managed IT")
        ask("managed IT again"); expect(d.get_by_role("list", name="Sources")).to_be_visible(timeout=20000)
        menu("End conversation")
        with page.expect_response(lambda r: r.url.endswith("/end")) as info: confirm("End conversation").click()
        assert info.value.status == 200
        expect(d.get_by_role("heading", name="Conversation ended")).to_be_focused()
        page.screenshot(path="p4-ended.png")
        btn("Delete this conversation").click(); confirm("Delete conversation").click()
        expect(d.get_by_role("heading", name="Conversation deleted")).to_be_visible()
        btn("Return to website").click()
        expect(d).to_have_count(0)
        expect(page.get_by_role("button", name="open Zoiko Digital Assistant")).to_be_focused()
    check("end, then delete the ended chat, then return to the site", end)
    check("no unexpected console errors", lambda: (_ for _ in ()).throw(AssertionError(errors[:3])) if [e for e in errors if "ERR_FAILED" not in e and "ERR_INTERNET" not in e] else None)

    ctx, m, merr = open_page(320, 640)
    md = m.get_by_role("dialog", name="Zoiko Digital Assistant")
    over = lambda: md.evaluate("d => [...d.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 2 && r.right > innerWidth + 1 }).length")
    def mobile():
        m.get_by_label("Your message").fill("managed IT"); m.get_by_label("Your message").press("Enter")
        expect(md.get_by_role("list", name="Sources")).to_be_visible(timeout=20000)
        md.get_by_role("button", name="Report incorrect answer").click(); assert over() == 0, "feedback"
        m.screenshot(path="p4-mobile-feedback.png")
        md.get_by_role("button", name="More options").click(); md.get_by_role("button", name="Privacy controls").click(); assert over() == 0, "privacy"
        md.get_by_role("button", name="Delete this conversation").click(); assert over() == 0, "confirm"
        for _ in range(8):
            m.keyboard.press("Tab"); assert md.evaluate("d => d.contains(document.activeElement)")
        m.screenshot(path="p4-mobile-confirm.png")
    check("320px: feedback, privacy and confirmation fit and keep focus", mobile)
    b.close()
for r in results: print(*r)
print(sum(r[0]=="PASS" for r in results), "/", len(results))
