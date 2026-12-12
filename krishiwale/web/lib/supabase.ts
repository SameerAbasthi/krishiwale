import { createClient } from "@supabase/supabase-js";

// Public (browser-safe) Supabase values. The anon key is designed to be public; access is enforced by Row Level Security.
// Cloudflare build variables, when set, take priority over these defaults.
const DEFAULT_URL = "https://mltsogfaxjgkonfmoseb.supabase.co";
const DEFAULT_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1sdHNvZ2ZheGpna29uZm1vc2ViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQwMjg4NjAsImV4cCI6MjA5OTYwNDg2MH0.YluQ4KxUVt9dso3cejdDjtR2U3AtJhKIz1NAnv8fdds";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || DEFAULT_ANON_KEY;

export const configured = Boolean(url && key);
export const supabase = createClient(url, key);
