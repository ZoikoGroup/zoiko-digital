"""Microphone and speaker. Chrome supplies a simulated microphone; the voice itself is recorded, not played.

Needs the website on :3000 and the stand-in API. Easiest: python assistant-api/e2e/run.py voice
This cannot judge how the voice sounds or how well speech is recognised.
"""
import os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

SITE = "http://localhost:3000"
AXE = str(Path(__file__).parents[1] / "node_modules/axe-core/axe.min.js")
SHOTS = os.environ.get("SHOTS_DIR", ".")
results = []

# Stands in for the browser's voice so the test can see what would be said, and tracks the microphone.
INIT = """
window.__said = []; window.__tracks = [];
// Start as a browser without live recognition; the live checks install a stand-in.
window.SpeechRecognition = undefined; window.webkitSpeechRecognition = undefined;
let queue = [];
Object.defineProperty(window, 'speechSynthesis', { value: {
  getVoices: () => [],
  speak: (u) => { window.__said.push(u.text); queue.push(u); },
  cancel: () => { queue = []; window.__cancelled = (window.__cancelled || 0) + 1; },
}});
const open = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
navigator.mediaDevices.getUserMedia = async (c) => {
  if (window.__deny) throw new DOMException('no', 'NotAllowedError');
  const s = await open(c); window.__tracks.push(...s.getTracks()); return s;
};
"""

# Stands in for the browser's live recognition: the test decides what is "heard" and when.
LIVE = """
window.SpeechRecognition = class {
  start() { window.__rec = this; this.results = []; this.open = true; }
  stop() { if (this.open) { this.open = false; setTimeout(() => this.onend(), 20); } }
  abort() { if (this.open) { this.open = false; setTimeout(() => { this.onerror({ error: 'aborted' }); this.onend(); }, 20); } }
  say(...phrases) { this.onresult({ results: phrases.map((transcript) => [{ transcript }]) }); }
  fail(error) { this.open = false; this.onerror({ error }); this.onend(); }
};
"""

def check(name, fn):
    try:
        fn()
        results.append(("PASS", name, ""))
    except Exception as e:
        results.append(("FAIL", name, str(e).split("\n")[0][:240]))

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", args=["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"])
    for width, height in [(1440, 900), (320, 640)]:
        context = browser.new_context(viewport={"width": width, "height": height}, permissions=["microphone"])
        context.add_init_script(INIT)
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(SITE, wait_until="networkidle", timeout=120000)
        page.get_by_role("button", name="open Zoiko Digital Assistant").click()
        d = page.locator("#zoiko-assistant-panel")
        box = page.get_by_label("Your message")
        btn = lambda name: d.get_by_role("button", name=name, exact=True)
        live = lambda: page.evaluate("window.__tracks.filter(t => t.readyState === 'live').length")

        def audit(label):
            page.screenshot(path=f"{SHOTS}/voice-{label}-{width}.png")
            page.add_script_tag(path=AXE)
            found = page.evaluate("""async () => (await axe.run(document.querySelector('#zoiko-assistant-panel'),
                { runOnly: ['wcag2a','wcag2aa','wcag21aa','wcag22aa'] })).violations.map(v => v.id + ': ' + v.nodes[0].target)""")
            assert not found, found
            assert page.evaluate("document.querySelector('#zoiko-assistant-panel').scrollWidth <= window.innerWidth + 1")

        def dictate():
            box.fill("Hello.")
            btn("Start voice input").click()
            expect(d).to_contain_text("Listening")
            assert live() == 1
            audit("recording")
            page.wait_for_timeout(900)
            btn("Stop recording").click()
            expect(box).to_have_value("Hello. Do you offer managed IT services?", timeout=10000)
            expect(d).to_contain_text("Check the text, then send it.")
            assert live() == 0, "microphone released"
            expect(d.get_by_role("list", name="Sources")).to_have_count(0)  # nothing is sent by itself
        check(f"{width}: speech is added to the box, not sent, and the microphone is released", dictate)

        def listen():
            box.press("Enter")
            # It was asked by voice, so the answer is read without being asked.
            expect(btn("Stop reading")).to_be_visible(timeout=20000)
            assert "[Stand-in answer]" in page.evaluate("window.__said.join(' ')")
            expect(d.get_by_text("Check the text, then send it.")).to_have_count(0)
            btn("Stop reading").click()
            page.evaluate("window.__said.length = 0")
            box.fill("Do you offer cloud services?")
            box.press("Enter")
            expect(d.get_by_role("button", name="Listen", exact=True)).to_have_count(2, timeout=20000)
            assert page.evaluate("window.__said.length") == 0, "nothing plays for a typed question"
            btn("Listen").first.click()
            assert "[Stand-in answer]" in page.evaluate("window.__said.join(' ')")
            audit("reading")
            btn("Stop reading").click()
            expect(btn("Listen")).to_have_count(2)
        check(f"{width}: voice questions are answered aloud; typed ones only on request", listen)

        def auto():
            btn("More options").click()
            d.get_by_role("button", name="Read answers aloud: off").click()
            before = page.evaluate("window.__said.length")
            box.fill("What do managed IT services include?")
            box.press("Enter")
            expect(d.get_by_role("button", name="Stop reading")).to_be_visible(timeout=20000)
            assert page.evaluate("window.__said.length") > before
            cancelled = page.evaluate("window.__cancelled")
            btn("Minimize assistant").click()
            assert page.evaluate("window.__cancelled") > cancelled, "stops when minimised"
            page.get_by_role("button", name="open Zoiko Digital Assistant").click()
        check(f"{width}: read-aloud mode speaks new answers and stops on minimise", auto)

        def hidden():
            btn("Start voice input").click()
            expect(d).to_contain_text("Listening")
            value = box.input_value()
            btn("Minimize assistant").click()
            page.wait_for_timeout(800)
            assert live() == 0, "microphone still on after minimising"
            page.get_by_role("button", name="open Zoiko Digital Assistant").click()
            expect(box).to_have_value(value)
        check(f"{width}: minimising turns the microphone off and discards the recording", hidden)

        def denied():
            page.evaluate("window.__deny = true")
            btn("Start voice input").click()
            expect(d).to_contain_text("Microphone access is blocked")
            expect(box).to_be_enabled()
            audit("blocked")
            assert not errors, errors
        check(f"{width}: blocked microphone explains itself; typing still works", denied)
        context.close()

        context = browser.new_context(viewport={"width": width, "height": height}, permissions=["microphone"])
        context.add_init_script(INIT + LIVE)
        page = context.new_page()
        page.goto(SITE, wait_until="networkidle", timeout=120000)
        page.get_by_role("button", name="open Zoiko Digital Assistant").click()
        d = page.locator("#zoiko-assistant-panel")
        box = page.get_by_label("Your message")
        say = lambda *phrases: page.evaluate("p => window.__rec.say(...p)", list(phrases))

        def as_spoken():
            box.fill("Hello.")
            btn("Start voice input").click()
            expect(d).to_contain_text("Listening")
            say("do you")
            expect(box).to_have_value("Hello. do you")
            say("do you offer", "cloud services")
            expect(box).to_have_value("Hello. do you offer cloud services")
            expect(btn("Stop recording")).to_be_visible()  # still listening while the text shows
            page.screenshot(path=f"{SHOTS}/voice-live-{width}.png")
            btn("Stop recording").click()
            expect(d).to_contain_text("Check the text, then send it.")
            expect(d.get_by_role("list", name="Sources")).to_have_count(0)
        check(f"{width}: words appear while speaking and are not sent", as_spoken)

        def edited():
            box.fill("")
            btn("Start voice input").click()
            say("first words")
            expect(box).to_have_value("first words")
            box.press("Enter")
            expect(btn("Start voice input")).to_be_visible()
            page.evaluate("window.__rec.say('first words and more')")
            expect(box).to_have_value("")
        check(f"{width}: sending while listening stops it and the box stays empty", edited)

        def closed():
            # The question was spoken, so its answer is read aloud.
            expect(btn("Stop reading")).to_be_visible(timeout=20000)
            assert "[Stand-in answer]" in page.evaluate("window.__said.join(' ')")
            btn("Start voice input").click()
            btn("Minimize assistant").click()
            page.wait_for_function("window.__rec.open === false")
            page.get_by_role("button", name="open Zoiko Digital Assistant").click()
        check(f"{width}: minimising stops live recognition", closed)

        def fallback():
            btn("Start voice input").click()
            page.evaluate("window.__rec.fail('network')")
            expect(d).to_contain_text("Listening")
            page.wait_for_timeout(900)
            btn("Stop recording").click()
            expect(box).to_have_value("Do you offer managed IT services?", timeout=10000)
        check(f"{width}: falls back to recording when live recognition is unavailable", fallback)
        context.close()
    browser.close()

for state, name, detail in results:
    print(state, name, detail)
passed = sum(r[0] == "PASS" for r in results)
print(f"{passed}/{len(results)} passed")
sys.exit(0 if passed == len(results) else 1)
