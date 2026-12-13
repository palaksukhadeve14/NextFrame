/**
 * User-facing error text.
 *
 * A screen must never print a backend URL, a fetch/Axios message, a raw server
 * response or a stack trace. Those details go to the browser console for
 * debugging; the screen gets one friendly sentence the student can act on.
 */
export const CONNECTION_ERROR_MESSAGE =
  "We're having trouble connecting right now. Please wait a moment and try again.";

/** Shapes that mean "the plumbing failed", not "you did something wrong". */
const TECHNICAL_PATTERNS = [
  /\bhttps?:\/\//i, // backend URLs
  /cannot reach/i,
  /\bfailed to fetch\b/i,
  /\bnetwork\s?error\b/i, // NetworkError, network error
  /\berr_(network|internet|connection)\w*/i,
  /\beconn(refused|reset|aborted)\b/i,
  /\betimedout\b|\benotfound\b/i,
  /\baxios\b/i,
  /\bxmlhttprequest\b|\bxhr\b/i,
  /request failed \(\d{3}\)/i,
  /\b[a-z]*error:\s/i, // "TypeError: …", "Error: …"
  /\bunhandled\b|\bstack trace\b|\btraceback\b/i,
  /(^|\n)\s*at\s+\S+\s*\(/, // stack frames
  /\b(mongo|mongoose|objectid|cast to|e11000|duplicate key|validation failed)\b/i,
  /\bfirebase\b/i, // "Unable to reach Firebase", SDK/config errors
  /\bnot configured\b/i,
  /\bvite_[a-z0-9_]+/i, // environment variable names
];

const isTechnical = (message) =>
  TECHNICAL_PATTERNS.some((pattern) => pattern.test(message));

/**
 * Turns any thrown value into the single sentence the UI is allowed to show.
 * A message that is already written for people is kept as it is.
 */
export function friendlyErrorMessage(error) {
  const raw = (typeof error === "string" ? error : (error?.message ?? "")).trim();

  if (raw && !isTechnical(raw)) return raw;

  // Full detail stays in the console, for debugging only.
  console.error("[NextFrame] request failed:", error);
  return CONNECTION_ERROR_MESSAGE;
}
