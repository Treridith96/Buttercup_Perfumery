/**
 * Runtime configuration resolver.
 * --------------------------------
 * Vite bakes `import.meta.env.VITE_*` values into the bundle at build time,
 * which means a single image can't be reused across environments. To keep the
 * Docker image truly environment-agnostic we look for `window.__CONFIG__` first
 * — the Vue container's entrypoint writes it into `/usr/share/nginx/html/config.js`
 * from container env vars at startup (see Buttercup_Perfumery/docker/docker-entrypoint.sh).
 *
 * Resolution order:
 *   1. window.__CONFIG__.API_URL         — runtime, set per-deployment
 *   2. import.meta.env.VITE_API_URL      — build-time (used by `npm run dev`)
 *   3. http://localhost:8000/api         — last-resort dev fallback
 *
 * Always call this through the helper — never read `import.meta.env` directly
 * from a component, otherwise the runtime override stops working in prod.
 */

export function getApiBase() {
    if (typeof window !== 'undefined' && window.__CONFIG__?.API_URL) {
        return window.__CONFIG__.API_URL;
    }
    if (import.meta.env?.VITE_API_URL) {
        return import.meta.env.VITE_API_URL;
    }
    return 'http://localhost:8000/api';
}

/**
 * Optional Sentry DSN — same runtime-first pattern. Empty string means
 * Sentry stays disabled (the SDK no-ops without a DSN), which is the
 * correct behaviour in dev.
 */
export function getSentryDsn() {
    if (typeof window !== 'undefined' && window.__CONFIG__?.SENTRY_DSN) {
        return window.__CONFIG__.SENTRY_DSN;
    }
    return import.meta.env?.VITE_SENTRY_DSN ?? '';
}

/**
 * Tracking key for the analytics endpoint. Build-time only — there's no
 * security benefit to runtime injection here because the key is shipped
 * to the browser anyway, but keeping the same shape makes the API consistent.
 */
export function getTrackingKey() {
    if (typeof window !== 'undefined' && window.__CONFIG__?.TRACKING_KEY) {
        return window.__CONFIG__.TRACKING_KEY;
    }
    return import.meta.env?.VITE_TRACKING_API_KEY ?? '';
}
