"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { CLIENT_HEADER, ROUTES } from "../../../shared/assistant/catalog";
import {
  IMPACTS,
  MAX_SUMMARY,
  SUPPORT_SERVICES,
  type HandoffSummary,
  type Impact,
  type PortalUser,
  type ServiceId,
  type TicketReceipt,
  type TicketRequest,
} from "../../../shared/assistant/support";
import { newId } from "../../components/assistant/newId";
import { PORTAL_LOGIN_URL, SUPPORT_BASE_URL } from "../../components/assistant/settings";

const CONTROL =
  "w-full min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-[#007C83]";
const PRIMARY =
  "inline-flex min-h-11 items-center justify-center rounded-lg bg-[#0F1F3D] px-5 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007C83] disabled:opacity-60";
const LINK = "font-semibold text-[#007C83] underline";
const NOTE = "rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950";

type View =
  | { name: "loading" }
  | { name: "off" }
  | { name: "signed_out" }
  | { name: "form"; user: PortalUser }
  | { name: "received"; receipt: TicketReceipt };

function call(path: string, csrf?: string, body?: object, extra: Record<string, string> = {}) {
  return fetch(`${SUPPORT_BASE_URL}${path}`, {
    method: body ? "POST" : "GET",
    credentials: "include",
    headers: {
      [CLIENT_HEADER]: "web",
      ...(body && { "Content-Type": "application/json", "X-CSRF-Token": csrf ?? "" }),
      ...extra,
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
}

export default function SupportPortal() {
  const [view, setView] = useState<View>({ name: "loading" });
  const [signInProblem, setSignInProblem] = useState("");
  const [handoff, setHandoff] = useState<HandoffSummary | null>(null);
  const [organizationId, setOrganizationId] = useState("");
  const [serviceId, setServiceId] = useState<ServiceId>("other");
  const [impactHint, setImpactHint] = useState<Impact>("unsure");
  const [summary, setSummary] = useState("");
  const [includeExcerpts, setIncludeExcerpts] = useState(true);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<"unconfirmed" | "expired" | "signed_out" | "rejected" | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  /** The same key is reused for the same request, so trying again can't create a second ticket. */
  const attempt = useRef<{ body: string; key: string } | null>(null);

  const load = useCallback(async () => {
    const reason = new URLSearchParams(window.location.search).get("signin");
    try {
      const me = await call("/me");
      if (me.status === 401) {
        setSignInProblem(reason ?? "");
        return setView({ name: "signed_out" });
      }
      if (!me.ok) return setView({ name: "off" });
      const user = (await me.json()) as PortalUser;
      setOrganizationId(user.organizations[0]?.id ?? "");
      const carried = await call("/handoffs/redeem", user.csrfToken, {});
      if (carried.ok) {
        const details = (await carried.json()) as HandoffSummary;
        setHandoff(details);
        setServiceId(details.serviceId);
        setImpactHint(details.impactHint);
        setSummary(details.summary);
      }
      setView({ name: "form", user });
    } catch {
      setView({ name: "off" });
    }
  }, []);

  useEffect(() => {
    // The page is static, so who is signed in can only be asked once it is in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  useEffect(() => {
    if (view.name !== "loading") headingRef.current?.focus();
  }, [view.name]);

  async function send(event: FormEvent, user: PortalUser) {
    event.preventDefault();
    const request: TicketRequest = {
      organizationId,
      serviceId,
      impactHint,
      summary: summary.trim(),
      includeExcerpts: Boolean(handoff?.excerpts.length) && includeExcerpts,
      draftVersion: handoff?.draftVersion ?? 0,
    };
    const body = JSON.stringify(request);
    if (attempt.current?.body !== body) attempt.current = { body, key: newId() };
    setSending(true);
    setProblem(null);
    try {
      const response = await call("/tickets", user.csrfToken, request, { "Idempotency-Key": attempt.current.key });
      if (response.ok) {
        const receipt = (await response.json()) as TicketReceipt;
        // Never show success without the server's reference.
        if (receipt.reference) return setView({ name: "received", receipt });
        setProblem("unconfirmed");
      } else if (response.status === 401) {
        setProblem("signed_out");
      } else if (response.status === 409) {
        setHandoff(null);
        setProblem("expired");
      } else {
        setProblem(response.status < 500 ? "rejected" : "unconfirmed");
      }
    } catch {
      setProblem("unconfirmed");
    } finally {
      setSending(false);
    }
  }

  async function signOut(user: PortalUser) {
    const done = await call("/auth/logout", user.csrfToken, {}).catch(() => null);
    if (done?.ok || done?.status === 401) window.location.assign(window.location.pathname);
    else setProblem("unconfirmed");
  }

  const help = (
    <p className="text-sm">
      Can&apos;t sign in or need another route?{" "}
      <Link href={ROUTES.support} className={LINK}>
        Help Center
      </Link>{" "}
      or{" "}
      <a href={ROUTES.email} className={LINK}>
        email our team
      </a>
      .
    </p>
  );

  const title =
    view.name === "received" ? "Your request has been received" : view.name === "off" ? "Secure sign-in isn't available" : "Client support request";

  return (
    <div className="mx-auto w-full max-w-xl space-y-5 px-4 py-16 text-[#0F1F3D]">
      <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold outline-none">
        {title}
      </h1>

      {view.name === "loading" && <p role="status">Loading…</p>}
      {view.name === "off" && help}

      {view.name === "signed_out" && (
        <>
          {signInProblem === "failed" && (
            <p role="alert" className={NOTE}>
              Sign-in didn&apos;t complete. Please try again.
            </p>
          )}
          {signInProblem === "unavailable" && (
            <p role="alert" className={NOTE}>
              The sign-in service is unavailable right now. Try again shortly, or contact our team.
            </p>
          )}
          <p>Sign in to access your support account. We will not ask for your password here.</p>
          <a href={PORTAL_LOGIN_URL} className={PRIMARY}>
            Continue to secure sign-in
          </a>
          {help}
        </>
      )}

      {view.name === "form" && (
        <>
          <p className="flex flex-wrap items-center gap-x-3 text-sm">
            Signed in as <strong>{view.user.name}</strong>
            <button type="button" className={`${LINK} min-h-8`} onClick={() => void signOut(view.user)}>
              Sign out
            </button>
          </p>
          {view.user.organizations.length === 0 ? (
            <>
              <p role="alert" className={NOTE}>
                Your account isn&apos;t linked to an organization that can raise requests.
              </p>
              {help}
            </>
          ) : (
            <form className="space-y-4" onSubmit={(event) => void send(event, view.user)}>
              {handoff && <p className="text-sm">We carried over what you entered in the chat. Check it before sending.</p>}
              <label className="block text-sm font-semibold">
                Organization
                <select className={CONTROL} value={organizationId} onChange={(event) => setOrganizationId(event.target.value)}>
                  {view.user.organizations.map((organization) => (
                    <option key={organization.id} value={organization.id}>
                      {organization.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-semibold">
                Service
                <select className={CONTROL} value={serviceId} onChange={(event) => setServiceId(event.target.value as ServiceId)}>
                  {Object.entries(SUPPORT_SERVICES).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-semibold">
                Is your work blocked?
                <select className={CONTROL} value={impactHint} onChange={(event) => setImpactHint(event.target.value as Impact)}>
                  {Object.entries(IMPACTS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-semibold">
                What is happening?
                <textarea
                  className={CONTROL}
                  rows={5}
                  required
                  maxLength={MAX_SUMMARY}
                  value={summary}
                  onChange={(event) => setSummary(event.target.value)}
                />
              </label>
              {handoff && handoff.excerpts.length > 0 && (
                <fieldset className="rounded-lg border border-slate-200 p-3 text-sm">
                  <legend className="px-1 font-semibold">Messages from the chat</legend>
                  {handoff.excerpts.map((excerpt, index) => (
                    <p key={index} dir="auto" className="whitespace-pre-wrap break-words">
                      “{excerpt}”
                    </p>
                  ))}
                  <label className="mt-2 flex min-h-11 items-center gap-2">
                    <input type="checkbox" checked={includeExcerpts} onChange={(event) => setIncludeExcerpts(event.target.checked)} />
                    Include these with my request
                  </label>
                </fieldset>
              )}
              <p className="text-xs text-slate-600">
                Leave out passwords and keys.{" "}
                <Link href={ROUTES.privacy} className="underline">
                  Privacy notice
                </Link>
              </p>
              {problem && (
                <div role="alert" className={NOTE}>
                  {problem === "unconfirmed" && "We could not confirm receipt. Trying again is safe and won't create a duplicate."}
                  {problem === "expired" && "The details from the chat expired. Check what's here and send again."}
                  {problem === "rejected" && "We couldn't accept that. Check the details and try again, or contact our team."}
                  {problem === "signed_out" && (
                    <>
                      Your sign-in expired. Copy your description, then{" "}
                      <a href={PORTAL_LOGIN_URL} className={LINK}>
                        sign in again
                      </a>
                      .
                    </>
                  )}
                </div>
              )}
              <button type="submit" className={PRIMARY} disabled={sending}>
                {sending ? "Sending…" : problem === "unconfirmed" ? "Check and retry" : "Send support request"}
              </button>
              {help}
            </form>
          )}
        </>
      )}

      {view.name === "received" && (
        <>
          <p role="status">
            Reference: <strong className="select-all">{view.receipt.reference}</strong>
          </p>
          <p className="text-sm">
            It is stored and on its way to the support team. It hasn&apos;t been assigned to anyone yet, so this is not a
            response time.
          </p>
          <Link href={ROUTES.support} className={PRIMARY}>
            Back to Help &amp; Support
          </Link>
        </>
      )}
    </div>
  );
}
