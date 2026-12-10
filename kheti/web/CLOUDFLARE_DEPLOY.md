# Kheti web deployment — Cloudflare Pages

Connect this repository to Cloudflare Pages and configure:

- Root directory: `kheti/web`
- Build command: `npm install && npm run build`
- Build output directory: `out`
- Node version: `20` (environment variable `NODE_VERSION=20`)

Add the following environment variables for Production and Preview:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Apply the SQL migrations in `kheti/backend/supabase/migrations/` to your Supabase project. Enable phone authentication and configure an SMS provider. Never expose a Supabase service-role key in browser variables.

The root Expo starter project is preserved; Cloudflare must use `kheti/web` as its root so it does not deploy the Expo starter screen.
