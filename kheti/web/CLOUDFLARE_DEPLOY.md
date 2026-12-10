# KRISHIWALE website — Cloudflare Workers Builds

This repository has two separate Cloudflare deployments:

1. **Website Worker** — the static Next.js export from `kheti/web`, served using the repository-root `wrangler.jsonc`.
2. **API Worker** — the authenticated crop-photo API in `kheti/workers/api`, deployed separately.

## Configure the website Worker

In Cloudflare Dashboard, open the `krishiwale` Worker → **Settings → Build**:

| Setting | Value |
|---|---|
| Production branch | `master` |
| Root directory | `/` (repository root; leave blank if blank means root) |
| Build command | Leave blank |
| Deploy command | `npm run deploy` |

Set the build environment variable `NODE_VERSION=20`.

**Important:** Use `npm run deploy`, not plain `npx wrangler deploy`. The deploy script first runs `npm run build`, which installs the web app dependencies and generates `kheti/web/out`. Only after that does it run the pinned Wrangler CLI to publish the static files. This avoids Wrangler trying to upload an output directory that has not been generated yet.

The root Expo app is preserved for mobile development; it is not the website build target.

## Website environment variables

Set these as build variables for the website:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (the project's publishable/legacy anon key)
- `NEXT_PUBLIC_API_BASE_URL` (the deployed API Worker URL)

Never expose a Supabase service-role/secret key in public build variables.

## API Worker deployment

Deploy the API separately from `kheti/workers/api`. Follow that directory's README. Configure its `APP_ORIGIN` to the exact website Worker origin and set the website's `NEXT_PUBLIC_API_BASE_URL` to the API Worker URL.

## Notes

- The Next.js app uses `output: "export"`; its static output is `kheti/web/out`.
- The root `wrangler.jsonc` serves only `kheti/web/out` as static assets.
- The existing R2 bucket name `kheti-scan-images` is retained to avoid breaking existing object references.
- Supabase phone OTP and SMS provider configuration must be enabled in the Supabase project.
- Do not run `npm audit fix --force` blindly. Review dependency updates separately and test them.
