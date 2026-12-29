/** Where the assistant API is, if one is deployed. Without it the assistant runs in the browser. */
export const API_BASE_URL = process.env.NEXT_PUBLIC_ASSISTANT_API_URL ?? "";

/** True when there is no server: see local.ts. */
export const IN_BROWSER = !API_BASE_URL;

/**
 * While true, each page load asks the service how widely the assistant is released. Keep it on
 * through the launch; after full release, build with "false" to drop that request.
 */
export const STAGED_RELEASE = !IN_BROWSER && process.env.NEXT_PUBLIC_ASSISTANT_STAGED_RELEASE !== "false";

/** The signed-in support API sits beside the public one. */
export const SUPPORT_BASE_URL = API_BASE_URL.replace(/public-assistant$/, "support");
export const PORTAL_LOGIN_URL = `${SUPPORT_BASE_URL}/auth/login`;
