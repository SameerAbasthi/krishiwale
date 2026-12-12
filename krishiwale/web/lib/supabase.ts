import { createClient } from "@supabase/supabase-js";

// Public (browser-safe) Supabase values. The anon key is designed to be public; access is enforced by Row Level Security.
// Cloudflare build variables, when set, take priority over these defaults.
const DIRECT_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://mltsogfaxjgkonfmoseb.supabase.co";
const ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1sdHNvZ2ZheGpna29uZm1vc2ViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQwMjg4NjAsImV4cCI6MjA5OTYwNDg2MH0.YluQ4KxUVt9dso3cejdDjtR2U3AtJhKIz1NAnv8fdds";

// In the browser, talk to Supabase through our own domain (/sb/* is proxied by the Worker in worker/index.js).
// Some Indian ISPs block *.supabase.co directly, which shows up as "Network problem" at login.
// During the static build (no window) the direct URL is used; no requests are made then.
const url = typeof window !== "undefined" ? `${window.location.origin}/sb` : DIRECT_URL;

export const configured = Boolean(url && ANON_KEY);
export const supabase = createClient(url, ANON_KEY);
