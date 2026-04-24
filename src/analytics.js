/**
 * Buttercup Analytics
 * --------------------
 * Lightweight client for the Laravel /api/analytics/track endpoint.
 *
 * Never throws — every public method silently swallows errors so a failing
 * tracker can't break the UX.
 *
 * Public API:
 *   trackPageview(pageUrl, meta)
 *   trackClick(selector, meta)
 *   trackAddToCart(productId, meta)
 *   trackRemoveFromCart(productId, meta)
 *   trackCheckout(meta)
 *   trackTimeSpent(seconds, pageUrl)
 */

const API_URL     = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
const TRACKING_KEY = import.meta.env.VITE_TRACKING_API_KEY || '';
const ENDPOINT    = `${API_URL}/analytics/track`;
const PING_ENDPOINT = `${API_URL}/analytics/ping`;

// Heartbeat — keeps the session in the "active now" bucket while the page is
// visible. Shorter than the server's 2-min active window so we never miss a beat.
const HEARTBEAT_INTERVAL_MS = 30 * 1000;

// Session persistence:
// - localStorage so refreshing / closing+reopening the tab keeps the same session.
// - A new session_id is minted when the user has been idle longer than SESSION_TIMEOUT_MIN
//   (standard web-analytics behavior, e.g. Google Analytics default = 30 min).
const SESSION_ID_KEY       = 'buttercup_session_id';
const SESSION_ACTIVITY_KEY = 'buttercup_session_last_activity';
const SESSION_TIMEOUT_MIN  = 30;
const SESSION_TIMEOUT_MS   = SESSION_TIMEOUT_MIN * 60 * 1000;

/* ─── session id ─────────────────────────────────────────────────────── */

function generateSessionId() {
    // 32-char url-safe random id (fits the Laravel max:64 validation)
    if (window.crypto?.randomUUID) {
        return window.crypto.randomUUID().replace(/-/g, '');
    }
    return Array.from({ length: 32 }, () =>
        Math.floor(Math.random() * 36).toString(36)
    ).join('');
}

function getSessionId() {
    try {
        const now      = Date.now();
        const stored   = localStorage.getItem(SESSION_ID_KEY);
        const lastSeen = parseInt(localStorage.getItem(SESSION_ACTIVITY_KEY) || '0', 10);
        const expired  = !lastSeen || (now - lastSeen) > SESSION_TIMEOUT_MS;

        let id = stored;
        if (!id || expired) {
            id = generateSessionId();
            localStorage.setItem(SESSION_ID_KEY, id);
        }
        localStorage.setItem(SESSION_ACTIVITY_KEY, String(now));
        return id;
    } catch {
        // Private-mode / storage-disabled fallback — regenerate per call.
        return generateSessionId();
    }
}

/* ─── low-level send ─────────────────────────────────────────────────── */

async function send(eventType, payload = {}) {
    if (!TRACKING_KEY) return; // silently noop if misconfigured

    const body = {
        session_id: getSessionId(),
        event_type: eventType,
        page_url:   payload.page_url || window.location.pathname + window.location.search,
        element_selector: payload.element_selector ?? null,
        duration_seconds: payload.duration_seconds ?? null,
        product_id:       payload.product_id ?? null,
        meta:             payload.meta ?? null,
    };

    try {
        await fetch(ENDPOINT, {
            method:  'POST',
            headers: {
                'Content-Type':   'application/json',
                'Accept':         'application/json',
                'X-Tracking-Key': TRACKING_KEY,
            },
            body: JSON.stringify(body),
            // keepalive so a pageview fired during unload still goes through
            keepalive: true,
        });
    } catch {
        /* swallow — analytics must never break the page */
    }
}

/* ─── public api ─────────────────────────────────────────────────────── */

export function trackPageview(pageUrl, meta = null, productId = null) {
    return send('pageview', { page_url: pageUrl, meta, product_id: productId });
}

export function trackClick(selector, meta = null, productId = null) {
    return send('click', { element_selector: selector, meta, product_id: productId });
}

export function trackAddToCart(productId, meta = null) {
    return send('add_to_cart', { product_id: productId, meta });
}

export function trackRemoveFromCart(productId, meta = null) {
    return send('remove_from_cart', { product_id: productId, meta });
}

export function trackCheckout(meta = null) {
    return send('checkout', { meta });
}

export function trackTimeSpent(seconds, pageUrl = null) {
    if (!seconds || seconds < 1) return;
    return send('time_spent', {
        duration_seconds: Math.round(seconds),
        page_url: pageUrl || undefined,
    });
}

/* ─── helper: start time-spent tracker for the active "page" ─────────── */

/**
 * Starts a timer that will emit a `time_spent` event when the user
 * navigates away, hides the tab, or unloads the window.
 * Returns a stop() function that flushes the timer immediately.
 */
export function startTimeTracker(pageUrl) {
    let start = Date.now();
    let stopped = false;

    const flush = () => {
        if (stopped) return;
        stopped = true;
        const elapsed = (Date.now() - start) / 1000;
        trackTimeSpent(elapsed, pageUrl);
    };

    const onVisibility = () => {
        if (document.visibilityState === 'hidden') flush();
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', flush);

    return () => {
        document.removeEventListener('visibilitychange', onVisibility);
        window.removeEventListener('pagehide', flush);
        flush();
    };
}

/* ─── heartbeat ──────────────────────────────────────────────────────── */

/**
 * Fires a lightweight ping (session_id only) that bumps the server's
 * last_seen_at without creating an event row. Used by the heartbeat loop.
 */
async function sendPing() {
    if (!TRACKING_KEY) return;
    try {
        await fetch(PING_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type':   'application/json',
                'Accept':         'application/json',
                'X-Tracking-Key': TRACKING_KEY,
            },
            body: JSON.stringify({ session_id: getSessionId() }),
            keepalive: true,
        });
    } catch {
        /* silent — analytics must never break the page */
    }
}

/**
 * Starts a heartbeat that pings every HEARTBEAT_INTERVAL_MS while the page is
 * visible (document.visibilityState === 'visible'). Pauses when the tab is
 * hidden and resumes on return. Returns a stop() function.
 */
export function startHeartbeat() {
    let timerId = null;

    const start = () => {
        if (timerId !== null) return;
        sendPing(); // immediate beat on start so the session shows as active right away
        timerId = window.setInterval(sendPing, HEARTBEAT_INTERVAL_MS);
    };

    const stop = () => {
        if (timerId !== null) {
            window.clearInterval(timerId);
            timerId = null;
        }
    };

    const onVisibility = () => {
        if (document.visibilityState === 'visible') start();
        else stop();
    };

    document.addEventListener('visibilitychange', onVisibility);
    if (document.visibilityState === 'visible') start();

    return () => {
        document.removeEventListener('visibilitychange', onVisibility);
        stop();
    };
}

export default {
    trackPageview,
    trackClick,
    trackAddToCart,
    trackRemoveFromCart,
    trackCheckout,
    trackTimeSpent,
    startTimeTracker,
    startHeartbeat,
};
