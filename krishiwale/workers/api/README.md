# KRISHIWALE Cloudflare API (Workers + R2 + Supabase)

This Worker accepts authenticated crop-image submissions. Supabase Auth verifies the user's access token; the Worker forwards the same token and the publishable key to PostgREST so existing Row Level Security policies remain in force. Image bytes are stored in a private Cloudflare R2 bucket. No service-role key is used.

## Cloudflare setup (one time)

1. Keep the existing private R2 bucket named `kheti-scan-images`; do not enable public access or rename it during this codebase rebrand.
2. In Workers & Pages, create/deploy the Worker from `krishiwale/workers/api`, or use the Wrangler commands below.
3. Set `SUPABASE_PUBLISHABLE_KEY` as a Worker secret (the current publishable key from the KRISHIWALE Supabase project): `npx wrangler secret put SUPABASE_PUBLISHABLE_KEY`.
4. Set `APP_ORIGIN` in `wrangler.toml` to the confirmed production website origin, then deploy. Do not use an assumed domain.
5. Set website build variable `NEXT_PUBLIC_API_BASE_URL` to the actual API Worker URL, then redeploy the website.

## Commands

```bash
npm install
npx wrangler r2 bucket list
npx wrangler secret put SUPABASE_PUBLISHABLE_KEY
npm run deploy
```

If the bucket is confirmed missing, create it with `npx wrangler r2 bucket create kheti-scan-images`. Keep R2 private. Do not add a Supabase service-role/secret key to this Worker; it intentionally uses the user's JWT and publishable key to preserve RLS.

## Endpoints

- `GET /health` — liveness check.
- `POST /v1/scans` — multipart form fields `cropId`, `plantPart`, and `image`; requires `Authorization: Bearer <Supabase access token>`. Allows JPEG, PNG, WebP up to 10 MB. Creates the scan record through Supabase and stores its photo in R2.

The Worker returns a queued-for-expert status. It does not run an AI model or make a disease diagnosis.
