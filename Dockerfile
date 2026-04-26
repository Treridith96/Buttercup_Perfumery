# syntax=docker/dockerfile:1.7

# ─── Stage 1 — build ──────────────────────────────────────────────────────────
# `npm ci` is a clean, reproducible install — fails if package.json and
# package-lock.json drift, which is what we want in CI/Docker. We pin the
# Node minor (22-alpine) to match the engines.node range in package.json.
FROM node:22-alpine AS build

WORKDIR /app

# Copy lockfile + manifest first so the dependency layer caches across
# code-only changes. A full `COPY .` here would invalidate this on every
# tweak to App.vue.
COPY package.json package-lock.json* ./

# `npm ci` requires package-lock.json. If it's missing the build fails fast
# instead of silently producing a non-reproducible bundle.
RUN npm ci --no-audit --no-fund --prefer-offline

# Now bring in the rest of the source and produce dist/.
COPY . .

# Vite's `build` reads VITE_* env vars at this point, but we deliberately
# DON'T pass any — the runtime config injection in stage 2 handles per-env
# values so the same image works in dev/staging/prod.
RUN npm run build

# ─── Stage 2 — runtime ────────────────────────────────────────────────────────
# nginx 1.27 alpine — minimal image (~30 MB compressed) that just serves
# the static dist/ tree. No node, no npm, nothing executable left behind.
FROM nginx:1.27-alpine AS runtime

# Drop the stock default site so our config is the only one nginx serves.
RUN rm -f /etc/nginx/conf.d/default.conf

# Copy built assets and the per-environment config files.
COPY --from=build /app/dist /usr/share/nginx/html
COPY docker/nginx.conf /etc/nginx/conf.d/buttercup.conf
COPY docker/docker-entrypoint.sh /docker-entrypoint.d/40-write-runtime-config.sh

# nginx's official entrypoint runs every executable in /docker-entrypoint.d/
# in lexical order before starting nginx. Naming our script `40-…` puts it
# after the stock 10-listen-on-ipv6, 20-envsubst, 30-tune-worker and before
# nginx itself starts.
RUN chmod +x /docker-entrypoint.d/40-write-runtime-config.sh

# Listen on the standard port; Traefik publishes us to the host.
EXPOSE 80

# Let nginx's stock entrypoint do the heavy lifting; our hook just
# regenerates /usr/share/nginx/html/config.js from environment variables
# before nginx forks.
