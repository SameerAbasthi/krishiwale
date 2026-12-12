"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase, configured } from "@/lib/supabase";
import { useI18n } from "@/lib/i18n";
import LanguagePicker from "@/components/LanguagePicker";

export default function Login() {
  const { t } = useI18n();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function signInWithGoogle() {
    if (!configured) {
      setErr("Login service is not configured. Please contact support.");
      return;
    }
    if (busy) return;
    setBusy(true);
    setErr("");
    try {
      const redirectTo = `${window.location.origin}/auth/callback`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo },
      });
      if (error) throw error;
      // Supabase redirects the browser to Google; the callback page completes the session.
    } catch (error) {
      console.error("Google sign-in failed", error);
      setErr(error instanceof Error ? error.message : "Could not start Google sign-in. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-7 py-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="text-2xl font-extrabold text-forest">KRISHIWALE 🌱</Link>
        <LanguagePicker />
      </header>
      <section className="rounded-3xl bg-forest p-6 text-white">
        <p className="text-sm font-bold tracking-widest text-lime-200">{t("welcome")}</p>
        <h1 className="mt-3 text-3xl font-extrabold">{t("login")}</h1>
        <p className="mt-2 text-sm text-white/80">{t("tag")}</p>
      </section>
      {!configured && <p className="err" role="alert">{t("config")}</p>}
      <section className="space-y-4 rounded-3xl bg-white p-6 shadow-sm">
        <p className="text-sm text-forest/70">Sign in securely with your Google account to continue to KRISHIWALE.</p>
        {err && <p className="err" role="alert">{err}</p>}
        <button
          type="button"
          className="btn flex w-full items-center justify-center gap-3"
          disabled={!configured || busy}
          onClick={signInWithGoogle}
        >
          {busy ? t("loading") : (
            <>
              <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 3.06 13.22l7.98 6.19C12.93 13.72 18.05 9.5 24 9.5Z" transform="translate(0 4)"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.95 46.98 31.85 46.98 24.55Z"/>
                <path fill="#FBBC05" d="M10.04 28.59A14.4 14.4 0 0 1 9.28 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.58 10.78l7.46-6.19Z" transform="translate(0 0)"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.44-4.88 2.3-8.18 2.3-5.95 0-11.07-4.02-12.96-9.42l-7.98 6.19C6.51 43.02 14.62 48 24 48Z"/>
              </svg>
              Continue with Google
            </>
          )}
        </button>
      </section>
      <p className="text-center text-sm text-forest/60"><Link href="/" className="underline">{t("backHome")}</Link></p>
    </div>
  );
}
