# Assistant runbook

## Stop or limit it now

Edit the control file (`ASSISTANT_CONTROL_FILE`). It takes effect within 5 seconds, with no restart.

```json
{ "enabled": false }
```

| Setting | Effect of turning it off or down |
|---|---|
| `"enabled": false` | Nothing new is accepted. Open chats show "unavailable" with contact links. Visitors can still end or delete. |
| `"answers": false` | No model calls (stops AI cost). Quick actions and forms keep working. |
| `"consultations": false` | The form is refused and visitors are told to email. |
| `"support": false` | Support triage is not offered; the action links to Help & Support instead. |
| `"portal": false` | No sign-in or ticket submission. Visitors are given contact routes. |
| `"rolloutPercent": 0` | The button is hidden from new page loads. |

Remove a setting to return to its default. A mistake in the file keeps the last good settings and logs
`ALERT_controls_invalid`: check the log after every change for `controls_changed`.

**Roll back a release:** set `rolloutPercent` to 0, then redeploy the previous image if needed. Removing the widget
entirely means rebuilding the website with no `NEXT_PUBLIC_ASSISTANT_API_URL`, which switches it to the
in-browser mode, or removing `AssistantLauncher` from `app/layout.tsx`.

## Releasing

Build the website with `NEXT_PUBLIC_ASSISTANT_API_URL=/api/v1/public-assistant`, and set `ASSISTANT_ROLLOUT_PERCENT=0` on the API.

| Stage | Setting | Move on when |
|---|---|---|
| Internal pilot | 0, team uses `?assistant=preview` | Real answers reviewed; a test request reaches a person |
| Small share | 10 | A few days with no alerts; reported answers reviewed |
| Half | 50 | Latency and error targets met; cost per day known |
| Everyone | 100 | Sign-off below complete |

The preview link is a convenience, not access control. After full release, rebuild the website with
`NEXT_PUBLIC_ASSISTANT_STAGED_RELEASE=false` to drop the request each page load makes (percentages then stop working;
the kill switch still does).

## Monitoring

`GET /metrics` with `Authorization: Bearer $METRICS_TOKEN` (the path returns 404 without it). Rules are in
[`deploy/alerts.yml`](deploy/alerts.yml). Logs are one JSON object per line and contain no message text.

| Signal | What to do |
|---|---|
| `ALERT_delivery_failed` | Fix the webhook receiver, then `npm run assistant:requests -- requeue`. Nothing is lost. |
| `ALERT_delivery_failed` for a `ZS-` reference | A support ticket. Fix ticketing, then `npm run assistant:requests -- requeue --tickets`. |
| `signin_failed` / `signin_unavailable` rising | Check the identity provider and client settings. Turn `portal` off if it persists. |
| `ALERT_answer_budget_spent` | Check for abuse. Raise `ASSISTANT_DAILY_ANSWER_LIMIT` only after checking the bill. |
| `error` events | Check the AI provider's status. Turn `answers` off if it persists. |
| Many 429s | One client is being limited (expected), or the proxy isn't passing the client address (check `TRUST_PROXY`). |
| 503 on messages | More than `ASSISTANT_MAX_CONCURRENT_ANSWERS` at once. Raise it within the provider's rate limits. |
| Bad or harmful answer reported | `npm run assistant:requests -- feedback`. Turn `answers` off if serious, fix the source page, rebuild knowledge. |

## Capacity and limits

- One instance only: chats, limits and the daily budget are held in memory and reset on restart.
- Default 20 answers at once and 1,000 a day. With 6-second answers, 20 at once is roughly 3 answers a second.
- Set a spending limit on the AI provider account. The in-app budget is not a substitute.

## Backups and privacy requests

- Back up the database and, separately, `INTAKE_ENCRYPTION_KEY`. Decide how long backups are kept: deletion does not
  reach into them.
- Access or erasure for a consultation request: verify the person, then `show` or `delete` by reference.
- Suspected data exposure: set `enabled` to false, keep the logs, and contact the privacy owner.

## Before public launch

| Check | Owner | Done |
|---|---|---|
| Real answers evaluated (`npm --prefix assistant-api run eval`) | Product | |
| Latency measured with the real model and targets agreed | Engineering | |
| Test request received in the real CRM; queue owners named | Commercial | |
| Screen reader testing by hand (NVDA, VoiceOver iOS and macOS, TalkBack) | QA | |
| Independent penetration test | Security | |
| Website dependency advisories reviewed (`npm audit`) | Engineering | |
| Support guides written and approved; status feed connected | Support | |
| Security contact address published | Security | |
| Before `SUPPORT_PORTAL_ENABLED=true`: identity provider and ticketing tested, including another client's access | Security | |
| Privacy notice updated; retention and backup periods set | Privacy | |
| Alerts wired to an on-call person; kill switch and rollback rehearsed | Operations | |
| Release approved | Release owner | |
