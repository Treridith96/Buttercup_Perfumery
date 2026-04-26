// Runtime configuration — overwritten by the container entrypoint in production.
// In dev, this stub is served as-is so window.__CONFIG__ is always defined and
// the resolver in src/config.js falls through to the Vite env vars.
window.__CONFIG__ = window.__CONFIG__ || {};
