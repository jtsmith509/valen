# 0015 — Host the web app on Cloudflare Workers

Date: 2026-12-09. Status: accepted.

## Context

Testers, and Josh on his phone, need a stable link to the current game. The web app is a static Vite build with
no server. Until now the only shareable build was a private artifact, updated by hand.

## Decision

Serve `apps/web/dist` as static assets from the Cloudflare Worker `valen` at valen.jtsmith509.workers.dev,
deployed by Cloudflare Workers Builds on every push to `main`. Josh chose to make it open to anyone with the link
(no Cloudflare Access) and gave his explicit OK for this public deploy.

## Consequences

- Every merge to `main` goes live within minutes, so `main` must stay playable.
- `wrangler.jsonc` lives at the repo root and `wrangler` is a root dev dependency.
- The build command is a dashboard setting (Workers Builds ignores Wrangler custom builds); see
  `docs/deployment.md`.
- If the dev site should become private later, put Cloudflare Access in front of the Worker; no code change.
