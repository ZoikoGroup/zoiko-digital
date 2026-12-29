# Zoiko Digital Assistant API

Backend for the website chat widget. Quick actions get fixed, approved copy. Typed questions are answered by
Claude from the website's own pages, with citations. Without model credentials they get a fixed "can't answer yet" reply.
It also takes consultation requests from the widget's form, stores them, and sends them to your CRM or ticket queue.

## Without this API

The website doesn't need it. Unless `NEXT_PUBLIC_ASSISTANT_API_URL` is set at build time, the chat widget runs in the
visitor's browser ([`local.ts`](../app/components/assistant/local.ts)): approved replies, sentences quoted from the
website's pages, and browser voice input. There are no AI answers and no consultation form.

## Run locally

Needs Node 22.18 or newer (it runs TypeScript directly).

```bash
npm --prefix assistant-api install   # once
npm run assistant:api                # http://localhost:8787
NEXT_PUBLIC_ASSISTANT_API_URL=http://localhost:8787/api/v1/public-assistant npm run dev   # website, in a second terminal
npm run assistant:test               # no credentials or network needed
```

To switch on AI answers, create `assistant-api/.env` (git-ignored) and restart the API:

```bash
ANTHROPIC_API_KEY=your-key
# or, after `ant auth login`:  ASSISTANT_ANSWERS=true
```

`ant` CLI: <https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart>

Then check answer quality against the real model (this costs money):

```bash
npm --prefix assistant-api run eval
```

## Testing

```bash
npm run assistant:test   # unit and API tests
npm run assistant:e2e    # browser, accessibility and release checks: website running with the API address above, port 8787 free
```

The browser checks need Python with Playwright and Google Chrome. Add suite names to run only some, for example
`npm run assistant:e2e -- a11y`. The load test is described at the top of [`scripts/load.ts`](scripts/load.ts).
Deployment, monitoring and release steps are in the [runbook](RUNBOOK.md).

## Updating what the assistant knows

1. Approve pages by listing them in `SOURCES` in [`catalog.ts`](../shared/assistant/catalog.ts). Legal, pricing,
   case-study and trust pages are left out until their claims are verified.
2. `npm run build && npm run assistant:knowledge`
3. **Review the diff of [`knowledge/site.json`](knowledge/site.json)**: it is what the assistant may say.
4. Restart the API.

Sections containing the word "illustrative" are dropped. The knowledge base does not update itself when pages change.

## How an answer is produced

Secrets are redacted, account and security messages are routed to fixed replies, the best passages are found by
keyword search, and Claude answers from them. The server then discards the answer, and says it has none, if it has no
citation, was cut short, mentions money, guarantees, SLAs, certifications or links, or contains a number that is not in
a cited passage. These checks cannot prove that every sentence is supported, so review real answers before launch.

While streaming, text is provisional; the `final` event replaces it. Stopping an answer is done by closing the request.

## Consultation requests

"Discuss my project" and "Talk to a specialist" open a form. Nothing is sent until the visitor presses send on the
review screen. The server validates it, stores it, and only then answers with a reference. Delivery happens afterwards,
so a CRM outage does not lose requests. Retrying with the same `Idempotency-Key` returns the same reference.

Locally, with no webhook set, requests are **stored but not sent to anyone**. In production the form stays switched off
until `CRM_WEBHOOK_URL` is set.

```bash
npm run assistant:requests                        # list references and delivery status
npm run assistant:requests -- show ZD-XXXXXXXXXX  # print one request (personal data)
npm run assistant:requests -- delete ZD-XXXXXXXXXX
npm run assistant:requests -- requeue             # retry the ones that gave up
```

Run these on the server with the same settings as the API.

### Webhook contract

Each request is a `POST` with this JSON body. Empty fields are left out of `consultation`.

```json
{
  "reference": "ZD-74803B31EA",
  "receivedAt": "2026-12-24T10:00:00.000Z",
  "queue": "digital-products",
  "routingReason": "visitor selected service \"Digital Products & Platforms\"",
  "locale": "en",
  "noticeVersion": "2026-12-24",
  "consultation": { "kind": "project", "goal": "modernize", "name": "...", "email": "...", "preferredChannel": "email" },
  "excerpts": []
}
```

- Answer with any 2xx once the request is safely saved. Anything else, a redirect or 10 seconds of silence is retried.
- The same request can arrive twice, so de-duplicate on the `Idempotency-Key` header.
- With `CRM_WEBHOOK_SECRET` set, verify `X-Zoiko-Signature`: `sha256=` plus the hex HMAC-SHA256 of the raw body.
- There are 8 attempts over about an hour. Then the log records `ALERT_delivery_failed`: **alert on it**, fix the
  receiver and run `requeue`.

The queue names in [`routing.ts`](src/routing.ts) are placeholders until real team owners are agreed.

### Storage

Requests are kept in a SQLite file with the contents encrypted (AES-256-GCM). Back up the database and, separately,
`INTAKE_ENCRYPTION_KEY`: without the key the requests cannot be read. In development a key file is created beside the
database. No retention period has been approved, so delivered requests are kept until deleted unless
`INTAKE_RETENTION_DAYS` is set. Undelivered requests are never purged automatically.

## Conversation controls

| Action | What the server does |
|---|---|
| Stop | Cancels the answer being generated |
| Check (after a dropped connection) | Returns what it holds, so nothing is sent twice |
| New conversation / End conversation | Stops any answer and discards the chat. Submitted requests are untouched |
| Delete this conversation | As above, plus deletes feedback saved from that chat, and returns a receipt |

Deletion completes while the visitor waits, and is only reported as done after the server confirms it. Receipts are
held in memory for 24 hours. It does **not** cover:

- consultation requests (use `delete ZD-...` after verifying the person),
- your database backups: document when they expire,
- copies kept by Anthropic under its retention policy, or by your CRM.

Ratings and reasons are logged. A comment, or a question and answer the visitor chooses to share, is stored encrypted
in the same database: read them with `npm run assistant:requests -- feedback` and decide who reviews them.
`INTAKE_RETENTION_DAYS` also deletes old feedback. In production without `INTAKE_ENCRYPTION_KEY`, comments are not
offered. Downloading a transcript is not built: it needs privacy approval first.

## Existing-client support

**Public triage (on by default).** The "Existing client support" action asks for the service, the problem and how far
work is blocked, then offers public status, approved guides and contact routes. It needs no sign-in.

- **Status** comes from a JSON feed you publish (`STATUS_FEED_URL`):
  `{ "observedAt": "<ISO time>", "services": { "web_app": "operational|degraded|outage" }, "incidents": [{ "id", "title", "services": ["web_app"], "updatedAt", "url" }] }`.
  Service ids are `web_app`, `cloud_it`, `integration` and `other`. Incident links must be on the same site as
  `STATUS_PAGE_URL`. With no feed, a broken one or one older than 10 minutes, visitors are told the status is
  unavailable or out of date, never that all is well.
- **Guides** are in [`knowledge/support-guides.json`](knowledge/support-guides.json). Only entries with
  `"approved": true` and a future `reviewBy` date are shown, and never for account or security problems.
  **None are approved yet**: the Support team needs to write and sign off the first ones.
- **Security concerns** skip troubleshooting and go to the team email. Publish a dedicated security address and use it
  instead.

**Signed-in requests (off by default).** With the portal on, visitors can carry a short summary to `/support-portal`,
sign in with your identity provider (OpenID Connect, authorization code with PKCE) and submit a ticket. The summary is
held for 10 minutes against a cookie in their browser; nothing goes in a URL. To switch it on:

1. Register a client with the identity provider, with redirect URI `https://<site>/api/v1/support/auth/callback`.
2. The ID token must list the person's organizations in a claim: `[{ "id": "...", "name": "..." }]` or `["id"]`.
3. Point `SUPPORT_WEBHOOK_URL` at the ticketing system. It receives the same signed format as consultations, and
   should treat a repeated `requestId` as the same ticket.
4. Set the variables below, then `SUPPORT_PORTAL_ENABLED=true`.

Tickets are stored encrypted in their own database (`<INTAKE_DATABASE>.tickets`) until delivered. The receipt confirms
storage only, not assignment. `npm run assistant:requests -- list --tickets` shows them.

To try it locally, `npm run assistant:e2e -- support` uses a made-up identity provider
([`e2e/idp-stand-in.ts`](e2e/idp-stand-in.ts)). Never deploy that file's server.

## Voice

**Microphone:** the text appears in the message box for the visitor to check, up to 60 seconds at a time.

- Where the browser has speech recognition (Chrome, Edge, Safari), words appear as they are spoken. The browser sends the
  audio to its maker's speech service (for example Google or Apple), not to this API. **The privacy notice must say so.**
- Otherwise (for example Firefox), or if that service can't be reached, the browser records and the API passes the audio
  to Groq's `whisper-large-v3-turbo` after stop.

This API stores and logs no audio or text from voice input. The button is shown only when voice is enabled here (needs
Groq). Browsers only allow the microphone over HTTPS (or on localhost), and the site must not send a
`Permissions-Policy` that blocks it.

**Speaker:** a question asked with the microphone is answered aloud; typed ones only if the visitor turns that on or
presses Listen. Answers are read with the browser's own voice. Nothing is sent to this API.

## Data

**Model provider.** With `GEMINI_API_KEY` set, typed questions and website passages go to Google
([`src/gemini.ts`](src/gemini.ts)); name it in the privacy notice. Requests set `store: false`. **Use a paid-tier key:**
Google says it uses free-tier content to improve its products. Sources are tagged by the model, as with Groq.

Without a Gemini key, with `GROQ_API_KEY` set, typed questions and website passages go to Groq instead of Anthropic; check Groq's
retention terms and name it in the privacy notice. Groq has no citation feature, so the model tags its own sources
([`src/groq.ts`](src/groq.ts)), which is weaker evidence than Claude's citations. Check the account's rate limits before launch.

The last few exchanges are held in memory for follow-up questions and are gone when the session expires or the server
restarts. Typed questions and website passages are sent to Anthropic; the default model requires 30-day data retention
on the Anthropic account. Consultation requests and feedback are stored as described above. Logs hold
outcomes, timings, token counts, ratings and request references, never message text or contact details.
**The website's privacy notice needs to describe this before launch.**

## Settings

| Variable | Where | Default | Purpose |
|---|---|---|---|
| `PORT` | API | `8787` | Listen port |
| `ALLOWED_ORIGINS` | API | `http://localhost:3000` (required in production) | Comma-separated site origins |
| `ASSISTANT_ENABLED` | API | `true` | `false` is the kill switch |
| `TRUST_PROXY` | API | `false` | Read client IP from `X-Forwarded-For` |
| `NODE_ENV` | API | | `production` marks cookies `Secure` |
| `GEMINI_API_KEY` | API | | Switches on AI answers using Google Gemini (takes precedence over Groq and Claude) |
| `GROQ_API_KEY` | API | | Switches on AI answers using Groq (takes precedence over Claude) and voice recordings |
| `ANTHROPIC_API_KEY` | API | | Switches on AI answers using Claude |
| `ASSISTANT_ANSWERS` | API | automatic | `true` or `false` to force AI answers on or off |
| `ASSISTANT_VOICE` | API | on with a Groq key | `false` switches the microphone off |
| `ASSISTANT_MODEL` | API | `gemini-4-hydrogen` (Gemini), `openai/gpt-oss-120b` (Groq), `claude-opus-5-6` (Claude) | Model used for answers |
| `ASSISTANT_EFFORT` | API | `low` | `low`, `medium` or `high` |
| `INTAKE_ENABLED` | API | `true` | `false` switches the consultation form off |
| `CRM_WEBHOOK_URL` | API | | Where requests are delivered (https in production) |
| `CRM_WEBHOOK_SECRET` | API | | Signs each delivery |
| `INTAKE_ENCRYPTION_KEY` | API | generated in dev, **required in production** | 32 random bytes, base64 |
| `INTAKE_DATABASE` | API | `assistant-api/data/intake.db` | Put it on persistent storage |
| `INTAKE_RETENTION_DAYS` | API | keep | Delete delivered requests and feedback after this many days |
| `ASSISTANT_CONTROL_FILE` | API | | JSON switches read while running: see the runbook |
| `ASSISTANT_ROLLOUT_PERCENT` | API | `100` | Share of visitors shown the assistant |
| `ASSISTANT_DAILY_ANSWER_LIMIT` | API | `1000` | Model calls per UTC day |
| `ASSISTANT_MAX_CONCURRENT_ANSWERS` | API | `20` | Answers generated at once |
| `STATUS_FEED_URL` | API | | Service status feed |
| `STATUS_PAGE_URL` | API | | Public status page |
| `STATUS_MAX_AGE_SECONDS` | API | `600` | Older feeds are labelled out of date |
| `SUPPORT_PORTAL_ENABLED` | API | **off** | Signed-in support requests |
| `OIDC_ISSUER`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET` | API | | Identity provider (secret optional for public clients) |
| `OIDC_REDIRECT_URI` | API | | `https://<site>/api/v1/support/auth/callback` |
| `OIDC_ORGANIZATIONS_CLAIM` | API | `organizations` | Claim listing the person's organizations |
| `SUPPORT_PORTAL_URL` | API | | `https://<site>/support-portal` |
| `SUPPORT_WEBHOOK_URL`, `SUPPORT_WEBHOOK_SECRET` | API | | Ticketing receiver (required in production) |
| `METRICS_TOKEN` | API | off | Enables `GET /metrics` (24+ characters in production) |
| `NEXT_PUBLIC_ASSISTANT_STAGED_RELEASE` | Website build | on | `false` stops the release check on page load |
| `NEXT_PUBLIC_ASSISTANT_API_URL` | Website build | none: runs in the browser | API address |

## Endpoints

- `GET  /api/v1/public-assistant/config`
- `POST /api/v1/public-assistant/sessions`
- `GET  /api/v1/public-assistant/sessions/{id}` (snapshot)
- `POST /api/v1/public-assistant/sessions/{id}/end`
- `DELETE /api/v1/public-assistant/sessions/{id}`
- `GET  /api/v1/public-assistant/privacy-requests/{receipt}`
- `POST /api/v1/public-assistant/sessions/{id}/messages` (server-sent events)
- `POST /api/v1/public-assistant/sessions/{id}/messages/{clientMessageId}/stop`
- `PUT  /api/v1/public-assistant/sessions/{id}/messages/{messageId}/feedback`
- `POST /api/v1/public-assistant/sessions/{id}/transcriptions` (audio body)
- `POST /api/v1/public-assistant/sessions/{id}/consultations` (needs an `Idempotency-Key` UUID)
- `GET  /api/v1/public-assistant/public-status?serviceId=`
- `GET  /api/v1/public-assistant/support-guidance?serviceId=&symptom=`
- `POST /api/v1/public-assistant/sessions/{id}/support-events`
- `POST /api/v1/public-assistant/sessions/{id}/support-handoffs`
- `GET  /healthz`

Signed-in support (exists only when configured):

- `GET  /api/v1/support/auth/login` and `/auth/callback`, `POST /auth/logout`
- `GET  /api/v1/support/me`
- `POST /api/v1/support/handoffs/redeem`
- `POST /api/v1/support/tickets` (needs `Idempotency-Key` and `X-CSRF-Token`)
- `GET  /api/v1/support/requests/{reference}`

Content, quick actions and allowed destinations live in [`shared/assistant/catalog.ts`](../shared/assistant/catalog.ts).

## Before production

1. Host this service and proxy `/api/v1/public-assistant/` and `/api/v1/support/` to it from the website's domain, with TLS.
2. Set `NODE_ENV=production`, `ALLOWED_ORIGINS`, and `TRUST_PROXY=true` behind that proxy.
3. Turn off response buffering in the proxy for the messages endpoint, or answers will not stream.
4. Set a spending limit on the Anthropic account. Rate limits slow abuse down but do not cap the bill.
5. Run a single instance: sessions and rate limits are held in memory and reset on restart.
6. For consultations: set `CRM_WEBHOOK_URL`, `CRM_WEBHOOK_SECRET` and `INTAKE_ENCRYPTION_KEY`
   (`node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`), put `INTAKE_DATABASE` on a
   persistent disk, agree a retention period, and check that a test request reaches a person.
7. Build the website with `NEXT_PUBLIC_ASSISTANT_API_URL=/api/v1/public-assistant`.
