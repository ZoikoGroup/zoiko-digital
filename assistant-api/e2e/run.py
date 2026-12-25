"""
Browser regression suites. Start the website first (npm run dev), stop any assistant API on :8787, then:

  python assistant-api/e2e/run.py            # everything
  python assistant-api/e2e/run.py a11y       # one or more suites

Needs Python with Playwright and Google Chrome. Screenshots are written to a temporary folder.
"""
import os, subprocess, sys, tempfile, time, urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
API = HERE.parent / "src" / "server.ts"
STAND_IN = HERE / "stand-in.ts"
# Which backend each suite needs.
SUITES = {
    "basics": "plain",
    "answers": "stand-in",
    "consultation": "crm",
    "lifecycle": "stand-in",
    "a11y": "stand-in",
    "rollout": "controlled",
    "support": "stand-in",
    "voice": "stand-in",
}

def up(url):
    try:
        urllib.request.urlopen(url, timeout=1)
        return True
    except OSError:
        return False

def main(names):
    if not up("http://localhost:3000"):
        sys.exit("Start the website first: npm run dev")
    if up("http://localhost:8787/healthz"):
        sys.exit("Stop the assistant API on port 8787 first.")
    work = Path(tempfile.mkdtemp(prefix="zoiko-e2e-"))
    failed = []
    for name in names:
        backend = SUITES[name]
        env = {k: v for k, v in os.environ.items() if not k.startswith(("ANTHROPIC_", "GEMINI_", "GROQ_"))}
        env.update(PYTHONIOENCODING="utf-8", SHOTS_DIR=str(work), INTAKE_DATABASE=str(work / f"{name}.db"))
        servers = []
        if backend == "crm":
            env["CRM_WEBHOOK_URL"] = "http://localhost:8799/"
            servers.append(subprocess.Popen(["node", str(HERE / "crm-stand-in.mjs")], cwd=work, env=env))
        if backend == "controlled":
            env["CONTROL_FILE"] = env["ASSISTANT_CONTROL_FILE"] = str(work / "controls.json")
        with open(work / f"{name}-api.log", "w") as log:
            entry = STAND_IN if backend == "stand-in" else API
            servers.append(subprocess.Popen(["node", str(entry)], cwd=work, env=env, stdout=log, stderr=log))
            try:
                for _ in range(60):
                    if up("http://localhost:8787/healthz"):
                        break
                    time.sleep(0.5)
                print(f"--- {name}", flush=True)
                run = subprocess.run([sys.executable, str(HERE / f"{name}.py")], cwd=work, env=env,
                                     capture_output=True, text=True, encoding="utf-8", timeout=600)
                lines = run.stdout.strip().splitlines()
                print("\n".join([l for l in lines[:-1] if not l.startswith("PASS")] + lines[-1:]))
                last = lines[-1] if lines else ""
                passed = run.returncode == 0 and "FAIL" not in run.stdout
                if not passed:
                    failed.append(name)
                    if not last:
                        print(run.stderr[-1500:])
            finally:
                for server in servers:
                    server.kill()
                    server.wait()
    print(f"\nScreenshots and logs: {work}")
    print("FAILED: " + ", ".join(failed) if failed else "All suites passed.")
    return 1 if failed else 0

if __name__ == "__main__":
    unknown = [n for n in sys.argv[1:] if n not in SUITES]
    if unknown:
        sys.exit(f"Unknown suite {unknown}. Choose from: {', '.join(SUITES)}")
    sys.exit(main(sys.argv[1:] or list(SUITES)))
