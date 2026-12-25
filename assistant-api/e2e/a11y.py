"""Automated accessibility checks for every widget state: axe (WCAG 2.2 A/AA), reflow, text size and RTL.

Needs the website on :3000 and the stand-in API. Easiest: python assistant-api/e2e/run.py a11y
This does not replace testing with a screen reader by hand.
"""
import os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

SITE = os.environ.get("SITE_URL", "http://localhost:3000")
AXE = os.environ.get("AXE_PATH") or str(Path(__file__).parents[1] / "node_modules/axe-core/axe.min.js")
SHOTS = os.environ.get("SHOTS_DIR")
problems = []
states = 0

def audit(page, label, layout_only=False):
    global states
    states += 1
    page.wait_for_timeout(150)
    if SHOTS:
        page.screenshot(path=f"{SHOTS}/a11y-{label.replace(' ', '-').replace('/', '-')}.png")
    if not layout_only:
        page.add_script_tag(path=AXE)
        found = page.evaluate("""async () => (await axe.run(document.querySelector('#zoiko-assistant-panel') || document.body,
            { runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'] })).violations
            .map(v => `${v.id} (${v.impact}): ${v.nodes.length} x ${v.nodes[0].target.join(' ')}`)""")
        problems.extend(f"[{label}] {item}" for item in found)
    # Nothing may stick out sideways, and every control must be reachable by scrolling.
    layout = page.evaluate("""() => {
        const panel = document.querySelector('#zoiko-assistant-panel');
        if (!panel) return [];
        const box = panel.getBoundingClientRect(), out = [];
        const scroller = el => { for (let p = el.parentElement; p && p !== panel.parentElement; p = p.parentElement) {
            if (/(auto|scroll)/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight) return p; } return null; };
        for (const el of panel.querySelectorAll('button, a[href], input, select, textarea, h2, h3, p')) {
            if (!el.offsetParent || el.closest('.sr-only')) continue;
            const r = el.getBoundingClientRect();
            if (r.width < 3) continue;
            const name = (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 30);
            if (r.right > box.right + 1 || r.left < box.left - 1) out.push('sideways: ' + name);
            else if (!scroller(el) && (r.bottom > box.bottom + 1 || r.top < box.top - 1)) out.push('cut off: ' + name);
        }
        return [...new Set(out)].slice(0, 6);
    }""")
    problems.extend(f"[{label}] {item}" for item in layout)
    # Inside the bounds is not enough: the header must not collide and the chat must be readable.
    usable = page.evaluate("""() => {
        const panel = document.querySelector('#zoiko-assistant-panel');
        if (!panel) return [];
        const out = [], rect = el => el.getBoundingClientRect();
        const title = panel.querySelector('h2'), menu = panel.querySelector('[aria-label="More options"]');
        const a = rect(title), b = rect(menu);
        if (title.scrollWidth > title.clientWidth + 1 || (a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom))
            out.push('the title collides with the menu button');
        const log = panel.querySelector('[role=log]');
        if (log.offsetParent && !panel.querySelector('[role=alertdialog]')) {
            let top = Math.max(rect(log).top, rect(panel).top), bottom = Math.min(rect(log).bottom, rect(panel).bottom);
            for (let p = log.parentElement; p !== panel; p = p.parentElement)
                if (getComputedStyle(p).overflowY !== 'visible') { top = Math.max(top, rect(p).top); bottom = Math.min(bottom, rect(p).bottom); }
            if (bottom - top < 100) out.push(`only ${Math.max(0, Math.round(bottom - top))}px of the conversation is visible`);
        }
        return out;
    }""")
    problems.extend(f"[{label}] {item}" for item in usable)

def walk(page, label, layout_only=False):
    check = lambda state: audit(page, f"{label} {state}", layout_only)
    d = page.locator("#zoiko-assistant-panel")
    btn = lambda name: d.get_by_role("button", name=name, exact=True)
    def menu(item):
        btn("More options").click(); btn(item).click()
    page.get_by_role("button", name="open Zoiko Digital Assistant").click()
    expect(d).to_be_visible(); check("welcome")
    btn("More options").click(); check("menu"); btn("More options").click()
    page.get_by_label("Your message").fill("What do managed IT services include?"); page.keyboard.press("Enter")
    expect(d.get_by_role("list", name="Sources")).to_be_visible(timeout=20000); check("answer")
    btn("Report incorrect answer").click(); check("feedback"); btn("Skip").click()
    btn("Discuss my project").click(); check("form-goal")
    btn("Continue").click(); check("form-errors")
    d.get_by_text("Build a product").click(); btn("Continue").click(); check("form-context")
    btn("Continue").click(); check("form-contact")
    d.get_by_label("Your name").fill("A Person"); d.get_by_label("Email", exact=True).fill("a@example.test")
    btn("Review request").click(); check("form-review")
    btn("Send consultation request").click(); expect(d).to_contain_text("has been received"); check("form-received")
    btn("Return to conversation").click()
    menu("Privacy controls"); check("privacy")
    btn("Delete this conversation").click(); check("confirm-delete")
    d.get_by_role("alertdialog").get_by_role("button", name="Cancel").click()
    btn("Back to conversation").click()
    d.get_by_role("button", name="Existing client support").or_(d.get_by_role("button", name="Client support")).first.click()
    expect(d).to_contain_text("What is happening?"); check("support-triage")
    d.get_by_label("Service").select_option("web_app")
    btn("Check public status").click(); expect(d).to_contain_text("Reported state"); check("support-status")
    btn("Continue").click(); d.get_by_text("Reload and try again").click(); check("support-guidance")
    btn("Still need help").click(); check("support-escalate")
    btn("Back").click(); d.get_by_label("What is wrong?").select_option("security")
    btn("Continue").click(); check("support-security")
    btn("Back").click(); btn("Back to conversation").click()
    menu("End conversation"); d.get_by_role("alertdialog").get_by_role("button", name="End conversation").click()
    expect(d).to_contain_text("Conversation ended"); check("ended")

with sync_playwright() as p:
    browser = p.chromium.launch(channel=os.environ.get("BROWSER_CHANNEL", "chrome"))
    runs = [
        ("desktop", dict(viewport={"width": 1440, "height": 900}), None, False),
        ("mobile", dict(viewport={"width": 320, "height": 640}), None, False),
        # A 1280x1024 window at 400% zoom leaves 320x256 CSS pixels.
        ("zoom400", dict(viewport={"width": 320, "height": 256}), None, True),
        ("text200", dict(viewport={"width": 1280, "height": 800}), "document.documentElement.style.fontSize = '200%'", True),
        ("rtl", dict(viewport={"width": 1440, "height": 900}), "document.documentElement.dir = 'rtl'", True),
    ]
    for label, options, script, layout_only in runs:
        if len(sys.argv) > 1 and label not in sys.argv[1:]:
            continue
        context = browser.new_context(reduced_motion="reduce", **options)
        page = context.new_page()
        page.goto(SITE, wait_until="networkidle", timeout=120000)
        if script:
            page.evaluate(script)
        try:
            walk(page, label, layout_only)
        except Exception as error:
            problems.append(f"[{label}] could not finish: {str(error).splitlines()[0][:160]}")
        context.close()
    browser.close()

print("\n".join(problems))
print(f"{states} states checked, {len(problems)} problems")
sys.exit(1 if problems else 0)
