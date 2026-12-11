# KRISHIWALE website — Cloudflare Workers Builds

The production Cloudflare Worker is connected to this repository's **master** branch. Keep Cloudflare's production branch set to `master` unless the Cloudflare project is deliberately migrated to another branch.

This repository has two separate Cloudflare deployments:

1. **Website Worker** — static Next.js export from `krishiwale/web`, served using the repository-root `wrangler.jsonc`.
2. **API Worker** — crop-photo API in `krishiwale/workers/api`, deployed separately.

## Website Worker build settings

In Cloudflare Dashboard → Workers & Pages → `krishiwale` → Settings → Builds:

| Setting | Value |
|---|---|
| Production branch | `master` |
| Root directory | `/` (repository root) |
| Build command | Leave blank |
| Deploy command | `npm run deploy` |
| Build environment | `NODE_VERSION=20` |

The root `deploy` script first runs the Next.js static export and then publishes `krishiwale/web/out` using Wrangler. Do not use plain `npx wrangler deploy` as the Cloudflare deploy command because the output directory must exist first. The root Expo app remains available for mobile development; it is not the website build target.

## Website environment variables

Configure these in Cloudflare as build environment variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable/legacy anon key)
- `NEXT_PUBLIC_API_BASE_URL` (actual deployed API Worker URL)

Never expose a Supabase service-role/secret key in browser-visible `NEXT_PUBLIC_*` variables.

## API Worker deployment

Deploy the API separately from `krishiwale/workers/api`. Follow that directory's README. Set `APP_ORIGIN` to the exact production website origin only after confirming the public domain in Cloudflare. Set the website's `NEXT_PUBLIC_API_BASE_URL` to the actual API Worker URL.

## Production checks

- Verify `krishiwale/web/out/index.html` exists after the build.
- Confirm Supabase phone OTP and SMS provider configuration.
- Keep the existing `kheti-scan-images` R2 bucket private; its name is retained to avoid breaking stored object references.
- The scan API queues photos for expert review; it does not perform AI diagnosis.
