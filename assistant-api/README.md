# Zoiko Digital Assistant API

Backend for the website chat widget. Quick actions get fixed, approved copy. Typed questions are answered by
Claude from the website's own pages, with citations. Without model credentials they get a fixed "can't answer yet" reply.
It also takes consultation requests from the widget's form, stores them, and sends them to your CRM or ticket queue.

## Run locally

Needs Node 22.18 or newer (it runs TypeScript directly).

```bash
npm --prefix assistant-api install   # once
npm run assistant:api                # http://localhost:8787
npm run dev                          # website, in a second terminal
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

## Data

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
| `ANTHROPIC_API_KEY` | API | | Switches on AI answers |
| `ASSISTANT_ANSWERS` | API | automatic | `true` or `false` to force AI answers on or off |
| `ASSISTANT_MODEL` | API | `claude-opus-5-6` | Model used for answers |
| `ASSISTANT_EFFORT` | API | `low` | `low`, `medium` or `high` |
| `INTAKE_ENABLED` | API | `true` | `false` switches the consultation form off |
| `CRM_WEBHOOK_URL` | API | | Where requests are delivered (https in production) |
| `CRM_WEBHOOK_SECRET` | API | | Signs each delivery |
| `INTAKE_ENCRYPTION_KEY` | API | generated in dev, **required in production** | 32 random bytes, base64 |
| `INTAKE_DATABASE` | API | `assistant-api/data/intake.db` | Put it on persistent storage |
| `INTAKE_RETENTION_DAYS` | API | keep | Delete delivered requests and feedback after this many days |
| `NEXT_PUBLIC_ASSISTANT_ENABLED` | Website build | on in dev, **off in production** | Show the widget |
| `NEXT_PUBLIC_ASSISTANT_API_URL` | Website build | `/api/v1/public-assistant` | API address |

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
- `POST /api/v1/public-assistant/sessions/{id}/consultations` (needs an `Idempotency-Key` UUID)
- `GET  /healthz`

Content, quick actions and allowed destinations live in [`shared/assistant/catalog.ts`](../shared/assistant/catalog.ts).

## Before production

1. Host this service and proxy `/api/v1/public-assistant/` to it from the website's domain, with TLS.
2. Set `NODE_ENV=production`, `ALLOWED_ORIGINS`, and `TRUST_PROXY=true` behind that proxy.
3. Turn off response buffering in the proxy for the messages endpoint, or answers will not stream.
4. Set a spending limit on the Anthropic account. Rate limits slow abuse down but do not cap the bill.
5. Run a single instance: sessions and rate limits are held in memory and reset on restart.
6. For consultations: set `CRM_WEBHOOK_URL`, `CRM_WEBHOOK_SECRET` and `INTAKE_ENCRYPTION_KEY`
   (`node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`), put `INTAKE_DATABASE` on a
   persistent disk, agree a retention period, and check that a test request reaches a person.
7. Build the website with `NEXT_PUBLIC_ASSISTANT_ENABLED=true`.
