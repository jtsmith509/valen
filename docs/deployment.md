# Deployment

The web app is hosted on Cloudflare Workers at **https://valen.jtsmith509.workers.dev** (decision 0015).
Josh approved this dev site as open to anyone with the link (2026-12-09). It is unlisted, not announced.

## How it works

- `wrangler.jsonc` (repo root) defines the Worker `valen`. It has no Worker code: it serves `apps/web/dist`
  as static assets. Unknown paths fall back to `index.html` (`not_found_handling: single-page-application`).
- Cloudflare **Workers Builds** is connected to this GitHub repository and deploys on every push to `main`.
  Pushes to other branches create preview builds (`wrangler preview`) with their own public preview link,
  posted on the PR by the Cloudflare bot. Josh chose to keep these (2026-12-09). `wrangler preview` needs the
  (empty) `previews` block in `wrangler.jsonc`.
- `wrangler` is a root dev dependency, so Workers Builds uses the pinned version from `pnpm-lock.yaml`.

## Workers Builds settings (Cloudflare dashboard → Workers → valen → Settings → Build)

| Setting | Value |
| --- | --- |
| Git repository | `jtsmith509/valen`, production branch `main` |
| Build command | `pnpm build` |
| Deploy command | `npx wrangler deploy` |
| Root directory | `/` (empty) |
| Preview builds | enabled; preview Build command `pnpm build`, preview command `npx wrangler preview` |

Workers Builds installs dependencies with pnpm automatically because `pnpm-lock.yaml` is present. It does not
run the `build` block of a Wrangler config, which is why the build command must be set in the dashboard, separately for production and for preview builds.
Alternatively, leave the build command empty and set the deploy command to `pnpm run deploy`
(`pnpm build && wrangler deploy`).

## Deploying by hand

```sh
pnpm install
pnpm exec wrangler login   # once
pnpm run deploy            # pnpm build && wrangler deploy
```

`pnpm exec wrangler deploy --dry-run` (after `pnpm build`) checks the configuration without uploading.

## Rules

- Only `main` deploys to production. Merge to `main` only after green CI, Codex review and Josh's approval.
- No secrets in the repository. The site has no server code, no API keys and no data storage.
