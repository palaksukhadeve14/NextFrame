/**
 * Which browser origins may call this API.
 *
 * CLIENT_ORIGIN takes a comma-separated list (local dev plus the deployed
 * frontend). Local dev ports and Vercel deployments are always allowed, so a
 * missing or stale CLIENT_ORIGIN can never lock the deployed frontend out.
 */
const DEV_ORIGINS = ["http://localhost:5173", "http://127.0.0.1:5173"];

const configuredOrigins = (process.env.CLIENT_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const isAllowedOrigin = (origin) => {
  // No Origin header: curl, health checks, server-to-server calls.
  if (!origin) return true;

  const clean = origin.replace(/\/+$/, "");

  if (configuredOrigins.includes("*")) return true;
  if (configuredOrigins.includes(clean)) return true;
  if (DEV_ORIGINS.includes(clean)) return true;

  // Any other local dev port, e.g. Vite moving to 5174.
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(clean)) return true;

  // Deployed Vercel builds: production and preview URLs.
  if (/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.vercel\.app$/i.test(clean)) return true;

  return false;
};

const corsOptions = {
  origin(origin, callback) {
    // false = send no CORS headers, so the browser blocks the response.
    callback(null, isAllowedOrigin(origin));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

module.exports = { corsOptions, isAllowedOrigin };
