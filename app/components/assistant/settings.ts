import { API_PREFIX } from "../../../shared/assistant/catalog";

const isDevelopment = process.env.NODE_ENV === "development";

/**
 * Off in production builds until the assistant API is deployed.
 * Set NEXT_PUBLIC_ASSISTANT_ENABLED=true at build time to switch it on.
 */
export const ASSISTANT_ENABLED = process.env.NEXT_PUBLIC_ASSISTANT_ENABLED
  ? process.env.NEXT_PUBLIC_ASSISTANT_ENABLED === "true"
  : isDevelopment;

/**
 * While true, each page load asks the service how widely the assistant is released. Keep it on
 * through the launch; after full release, build with "false" to drop that request.
 */
export const STAGED_RELEASE = process.env.NEXT_PUBLIC_ASSISTANT_STAGED_RELEASE !== "false";

/** Same origin in production (reverse proxy); the local API in development. */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_ASSISTANT_API_URL ??
  (isDevelopment ? `http://localhost:8787${API_PREFIX}` : API_PREFIX);

/** The signed-in support API sits beside the public one. */
export const SUPPORT_BASE_URL = API_BASE_URL.replace(/public-assistant$/, "support");
export const PORTAL_LOGIN_URL = `${SUPPORT_BASE_URL}/auth/login`;
