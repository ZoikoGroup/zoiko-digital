/**
 * Gradual release. The server says what share of visitors see the assistant; each browser tab
 * draws a number once and keeps it until it is closed. Nothing about the visitor is sent anywhere.
 *
 * Opening any page with ?assistant=preview shows the assistant regardless, for the internal pilot.
 * That is a convenience, not access control: never rely on it to keep something private.
 */
const BUCKET_KEY = "zoiko-assistant-bucket";
const PREVIEW_KEY = "zoiko-assistant-preview";

/** `bucket` is from 0 up to, but not including, 100. */
export const isSelected = (rolloutPercent: number, bucket: number, preview = false) => preview || bucket < rolloutPercent;

export function isVisibleHere(rolloutPercent: number): boolean {
  if (rolloutPercent >= 100) return true;
  try {
    if (new URLSearchParams(window.location.search).get("assistant") === "preview") {
      sessionStorage.setItem(PREVIEW_KEY, "1");
    }
    let bucket = Number(sessionStorage.getItem(BUCKET_KEY) ?? NaN);
    if (Number.isNaN(bucket)) {
      bucket = Math.random() * 100;
      sessionStorage.setItem(BUCKET_KEY, String(bucket));
    }
    return isSelected(rolloutPercent, bucket, sessionStorage.getItem(PREVIEW_KEY) === "1");
  } catch {
    // Storage can be blocked. Without it a visitor simply isn't part of a partial release.
    return false;
  }
}
