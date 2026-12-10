# Kheti Cloudflare API (Workers + R2 + Supabase)

This Worker accepts authenticated crop-image submissions. Supabase Auth verifies the user's access token; the Worker forwards the same token and the publishable key to PostgREST so existing Row Level Security policies remain in force. Image bytes are stored in a private Cloudflare R2 bucket. No service-role key is used.

## Cloudflare setup (one time)

1. In Cloudflare, create an R2 bucket named `kheti-scan-images` (private; do not enable public access).
2. In Workers & Pages, create/deploy the Worker from this directory, or use the Wrangler commands below.
3. Set `SUPABASE_PUBLISHABLE_KEY` as a Worker secret (the current publishable key from the Kheti Supabase project):
   `npx wrangler secret put SUPABASE_PUBLISHABLE_KEY`
4. Replace `APP_ORIGIN` in `wrangler.toml` with the exact deployed Pages origin, then deploy.
5. Set Pages environment variable `NEXT_PUBLIC_API_BASE_URL` to the Worker URL, e.g. `https://kheti-api.<your-account-subdomain>.workers.dev`, and redeploy Pages.

## Commands

```bash
npm install
npx wrangler r2 bucket create kheti-scan-images
npx wrangler secret put SUPABASE_PUBLISHABLE_KEY
npm run deploy
```

If the bucket already exists, do not create it again. Keep R2 private. Do not add a Supabase service-role/secret key to this Worker; it intentionally uses the user's JWT and publishable key to preserve RLS.

## Endpoints

- `GET /health` — liveness check.
- `POST /v1/scans` — multipart form fields `cropId`, `plantPart`, and `image`; requires `Authorization: Bearer <Supabase access token>`. Allows JPEG, PNG, WebP up to 10 MB. Creates the scan record through Supabase and stores its photo in R2.

The Worker returns a queued-for-expert status. It does not run an AI model or make a disease diagnosis.
