import { API_PREFIX } from "../../../shared/assistant/catalog";

const isDevelopment = process.env.NODE_ENV === "development";

/**
 * Off in production builds until the assistant API is deployed.
 * Set NEXT_PUBLIC_ASSISTANT_ENABLED=true at build time to switch it on.
 */
export const ASSISTANT_ENABLED = process.env.NEXT_PUBLIC_ASSISTANT_ENABLED
  ? process.env.NEXT_PUBLIC_ASSISTANT_ENABLED === "true"
  : isDevelopment;

/** Same origin in production (reverse proxy); the local API in development. */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_ASSISTANT_API_URL ??
  (isDevelopment ? `http://localhost:8787${API_PREFIX}` : API_PREFIX);
