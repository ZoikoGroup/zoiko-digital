/**
 * A stand-in OpenID Connect provider for tests and local development only. It signs real tokens and
 * enforces PKCE and single-use codes, but "signing in" is just choosing a made-up user.
 * Run: node assistant-api/e2e/idp-stand-in.ts   (port 8798 is taken by stand-in.ts; this uses 8797)
 */
import { createHash, generateKeyPairSync, randomUUID, sign } from "node:crypto";
import { createServer, type Server } from "node:http";
import { pathToFileURL } from "node:url";

export const USERS = {
  alex: { sub: "user-alex", name: "Alex Client", organizations: [{ id: "org-a", name: "Acme Ltd" }] },
  sam: { sub: "user-sam", name: "Sam Other", organizations: [{ id: "org-b", name: "Beta GmbH" }] },
};
export type UserId = keyof typeof USERS;

export function createIdentityStandIn(issuer: () => string, options: { badSignature?: boolean; badNonce?: boolean } = {}) {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const forger = generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey;
  const codes = new Map<string, { user: UserId; challenge: string; nonce: string; redirectUri: string; clientId: string }>();
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");

  return createServer(async (req, res) => {
    const url = new URL(req.url!, issuer());
    const json = (status: number, body: object) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(body));
    };

    if (url.pathname === "/.well-known/openid-configuration") {
      return json(200, {
        issuer: issuer(),
        authorization_endpoint: `${issuer()}/authorize`,
        token_endpoint: `${issuer()}/token`,
        jwks_uri: `${issuer()}/jwks`,
        response_types_supported: ["code"],
        subject_types_supported: ["public"],
        id_token_signing_alg_values_supported: ["RS256"],
        code_challenge_methods_supported: ["S256"],
      });
    }
    if (url.pathname === "/jwks") {
      return json(200, { keys: [{ ...publicKey.export({ format: "jwk" }), kid: "test", alg: "RS256", use: "sig" }] });
    }
    if (url.pathname === "/authorize") {
      const q = url.searchParams;
      const user = q.get("as") as UserId | null;
      if (!user) {
        const links = Object.entries(USERS).map(([id, u]) => {
          const next = new URLSearchParams(q);
          next.set("as", id);
          return `<p><a href="/authorize?${next.toString().replaceAll("&", "&amp;")}">Sign in as ${u.name}</a></p>`;
        });
        res.writeHead(200, { "Content-Type": "text/html" });
        return res.end(`<!doctype html><title>Stand-in sign-in</title><h1>Stand-in sign-in (testing only)</h1>${links.join("")}`);
      }
      if (q.get("code_challenge_method") !== "S256" || !q.get("code_challenge")) return json(400, { error: "pkce_required" });
      const code = randomUUID();
      codes.set(code, {
        user,
        challenge: q.get("code_challenge")!,
        nonce: q.get("nonce") ?? "",
        redirectUri: q.get("redirect_uri")!,
        clientId: q.get("client_id")!,
      });
      const back = new URL(q.get("redirect_uri")!);
      back.search = new URLSearchParams({ code, state: q.get("state") ?? "" }).toString();
      res.writeHead(302, { Location: back.href });
      return res.end();
    }
    if (url.pathname === "/token" && req.method === "POST") {
      let body = "";
      for await (const chunk of req) body += chunk;
      const form = new URLSearchParams(body);
      const grant = codes.get(form.get("code") ?? "");
      codes.delete(form.get("code") ?? "");
      const challenge = createHash("sha256").update(form.get("code_verifier") ?? "").digest("base64url");
      if (!grant || grant.challenge !== challenge || grant.redirectUri !== form.get("redirect_uri")) {
        return json(400, { error: "invalid_grant" });
      }
      const now = Math.floor(Date.now() / 1000);
      const claims = {
        iss: issuer(),
        aud: grant.clientId,
        iat: now,
        exp: now + 300,
        nonce: options.badNonce ? "wrong" : grant.nonce,
        ...USERS[grant.user],
      };
      const unsigned = `${encode({ alg: "RS256", kid: "test", typ: "JWT" })}.${encode(claims)}`;
      const signature = sign("sha256", Buffer.from(unsigned), options.badSignature ? forger : privateKey).toString("base64url");
      return json(200, { access_token: randomUUID(), token_type: "Bearer", id_token: `${unsigned}.${signature}` });
    }
    json(404, { error: "not_found" });
  }) satisfies Server;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  createIdentityStandIn(() => "http://localhost:8797").listen(8797);
}
