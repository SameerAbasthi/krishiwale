# KRISHIWALE website — Cloudflare Workers Builds

This repository contains two separate Cloudflare deployments:

1. **Website Worker** — a static Next.js export from `kheti/web`, served using the repository-root `wrangler.jsonc`.
2. **API Worker** — the crop-photo API in `kheti/workers/api`, deployed separately.

## Configure the website Worker

In Cloudflare Dashboard, open the `krishiwale` Worker → **Settings → Build** and set:

| Setting | Value |
|---|---|
| Production branch | `main` |
| Root directory | `/` (repository root; leave blank if blank means root) |
| Build command | Leave blank |
| Deploy command | `npm run deploy` |

Set the build environment variable `NODE_VERSION=20`.

**The deploy command builds before publishing.** The root `deploy` script runs `npm run build`, which installs the web app dependencies and runs the Next.js static export. It then runs the pinned Wrangler CLI to publish `kheti/web/out`. Do not use plain `npx wrangler deploy`, because that can run before the output directory exists.

The root Expo app is preserved for mobile development; it is not the website build target. The root `postinstall` hook has intentionally been removed so installing the mobile/root dependencies does not unexpectedly run a full website build.

## Website environment variables

Set these as build variables for the website:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (the project's publishable/legacy anon key)
- `NEXT_PUBLIC_API_BASE_URL` (the deployed API Worker URL)

Never expose a Supabase service-role/secret key in public build variables.

## API Worker deployment

Deploy the API separately from `kheti/workers/api`. Follow that directory's README. Configure its `APP_ORIGIN` to the exact deployed website Worker origin and set the website's `NEXT_PUBLIC_API_BASE_URL` to the API Worker URL.

## Important production checks

- Confirm the root `wrangler.jsonc` assets directory exists after the build: `kheti/web/out`.
- Confirm the website environment variables are set in Cloudflare before deploying.
- Confirm Supabase phone OTP and the SMS provider are enabled in the Supabase project.
- Keep the API R2 bucket private.
- The scan API queues photos for expert review; it does not run an AI diagnosis model.
- Do not put a Supabase service-role/secret key in browser-visible environment variables.
