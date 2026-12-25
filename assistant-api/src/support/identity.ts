/**
 * Sign-in with the organization's identity provider: OpenID Connect authorization code flow with
 * PKCE, state and nonce. The protocol and token checks are left to the openid-client library.
 */
import * as oidc from "openid-client";
import type { Organization } from "../../../shared/assistant/support.ts";

export interface IdentityOptions {
  issuer: string;
  clientId: string;
  clientSecret?: string;
  redirectUri: string;
  /** ID token claim listing the organizations the person may raise requests for. */
  organizationsClaim: string;
}

export interface Identity {
  /** Stable, unique across identity providers. */
  subject: string;
  name: string;
  organizations: Organization[];
}

export interface Flow {
  state: string;
  nonce: string;
  verifier: string;
}

export interface IdentityProvider {
  start(): Promise<{ url: string; flow: Flow }>;
  finish(callbackSearch: string, flow: Flow): Promise<Identity>;
}

/** Accepts `[{ "id", "name" }]` or `["id"]`, and ignores anything else. */
export function parseOrganizations(claim: unknown): Organization[] {
  if (!Array.isArray(claim)) return [];
  return claim.slice(0, 50).flatMap((item) => {
    if (typeof item === "string" && item) return [{ id: item, name: item }];
    const { id, name } = (item ?? {}) as { id?: unknown; name?: unknown };
    return typeof id === "string" && id ? [{ id, name: typeof name === "string" && name ? name : id }] : [];
  });
}

export function createIdentityProvider(options: IdentityOptions): IdentityProvider {
  let discovered: Promise<oidc.Configuration> | null = null;

  function configuration() {
    discovered ??= oidc
      .discovery(
        new URL(options.issuer),
        options.clientId,
        undefined,
        options.clientSecret ? oidc.ClientSecretPost(options.clientSecret) : oidc.None(),
        {
          // Verify token signatures even though they arrive over TLS. Plain HTTP only for local stand-ins:
          // configuration rejects it in production.
          execute: [
            oidc.enableNonRepudiationChecks,
            ...(options.issuer.startsWith("http://") ? [oidc.allowInsecureRequests] : []),
          ],
        },
      )
      .catch((error) => {
        discovered = null; // Try again next time: the provider may only be down briefly.
        throw error;
      });
    return discovered;
  }

  return {
    async start() {
      const config = await configuration();
      const flow = { state: oidc.randomState(), nonce: oidc.randomNonce(), verifier: oidc.randomPKCECodeVerifier() };
      const url = oidc.buildAuthorizationUrl(config, {
        redirect_uri: options.redirectUri,
        scope: "openid profile",
        state: flow.state,
        nonce: flow.nonce,
        code_challenge: await oidc.calculatePKCECodeChallenge(flow.verifier),
        code_challenge_method: "S256",
      });
      return { url: url.href, flow };
    },

    async finish(callbackSearch, flow) {
      // Built from our configured address, never from the Host header.
      const current = new URL(options.redirectUri);
      current.search = callbackSearch;
      const tokens = await oidc.authorizationCodeGrant(await configuration(), current, {
        pkceCodeVerifier: flow.verifier,
        expectedState: flow.state,
        expectedNonce: flow.nonce,
        idTokenExpected: true,
      });
      const claims = tokens.claims()!;
      return {
        subject: `${claims.iss}|${claims.sub}`,
        name: typeof claims.name === "string" ? claims.name : "Signed-in user",
        organizations: parseOrganizations(claims[options.organizationsClaim]),
      };
    },
  };
}
