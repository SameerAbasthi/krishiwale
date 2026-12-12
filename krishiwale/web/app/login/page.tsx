"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase, configured } from "@/lib/supabase";
import { useI18n } from "@/lib/i18n";
import LanguagePicker from "@/components/LanguagePicker";

const RESEND_SECONDS = 60;

function friendlyAuthError(error: unknown, hi: boolean): string {
  const e = error as { message?: string; code?: string } | null;
  const msg = (e?.message || "").toLowerCase();
  if (msg.includes("rate limit") || msg.includes("after")) {
    return hi ? "कृपया 1 मिनट रुककर दोबारा लिंक मँगाएँ।" : "Please wait a minute before requesting another link.";
  }
  if (msg.includes("failed to fetch") || msg.includes("network")) {
    return hi ? "इंटरनेट कनेक्शन जाँचें और दोबारा प्रयास करें।" : "Network problem. Check your connection and try again.";
  }
  return e?.message || (hi ? "कुछ गड़बड़ हुई। दोबारा प्रयास करें।" : "Something went wrong. Please try again.");
}

export default function Login() {
  const { t, lang } = useI18n();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const hi = lang === "hi";

  async function continueToAccount(userId: string) {
    const { data: profile } = await supabase
      .from("farmer_profiles")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle();
    router.replace(profile ? "/home" : "/onboarding");
  }

  // Supabase verifies the email link and restores the session on this page.
  useEffect(() => {
    let active = true;
    const finish = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (active && session?.user?.id) await continueToAccount(session.user.id);
    };
    void finish();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active && session?.user?.id) {
        window.setTimeout(() => { if (active) void continueToAccount(session.user.id); }, 0);
      }
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  async function sendSignInLink() {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setErr(hi ? "सही ईमेल पता दर्ज करें।" : "Enter a valid email address.");
      return;
    }
    if (!configured) {
      setErr(hi ? "लॉगिन सेवा कॉन्फ़िगर नहीं है। सहायता से संपर्क करें।" : "Login service is not configured. Please contact support.");
      return;
    }
    if (busy) return;
    setBusy(true);
    setErr("");
    try {
      const redirectTo = `${window.location.origin}/login/`;
      const { error } = await supabase.auth.signInWithOtp({
        email: normalizedEmail,
        options: { shouldCreateUser: true, emailRedirectTo: redirectTo },
      });
      if (error) throw error;
      setEmail(normalizedEmail);
      setSent(true);
      setSeconds(RESEND_SECONDS);
    } catch (error) {
      console.error("email sign-in link failed", error);
      setErr(friendlyAuthError(error, hi));
    } finally {
      setBusy(false);
    }
  }

  function changeEmail() {
    setSent(false);
    setSeconds(0);
    setErr("");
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
      <form
        className="space-y-4 rounded-3xl bg-white p-6 shadow-sm"
        onSubmit={(event) => { event.preventDefault(); void sendSignInLink(); }}
      >
        <label className="block space-y-2 font-semibold">
          {hi ? "ईमेल पता" : "Email address"}
          <input
            className="field"
            aria-label={hi ? "ईमेल पता" : "Email address"}
            autoComplete="email"
            inputMode="email"
            type="email"
            value={email}
            placeholder="name@example.com"
            onChange={(event) => setEmail(event.target.value)}
            disabled={busy || sent}
            required
          />
        </label>
        {sent && (
          <div className="rounded-xl bg-mist p-4 text-sm text-forest" aria-live="polite">
            {hi
              ? `लॉगिन लिंक ${email} पर भेजा गया है। ईमेल खोलें और लिंक पर टैप करें। Inbox और Spam फ़ोल्डर भी देखें।`
              : `A secure sign-in link was sent to ${email}. Open the email and tap the link to sign in. Check your spam folder too.`}
          </div>
        )}
        {err && <p className="err" role="alert">{err}</p>}
        <button type="submit" className="btn" disabled={!configured || busy || !email.trim() || (sent && seconds > 0)}>
          {busy ? t("loading") : sent
            ? (seconds > 0 ? (hi ? `${seconds} सेकंड में फिर भेजें` : `Resend in ${seconds}s`) : (hi ? "लॉगिन लिंक फिर भेजें" : "Resend sign-in link"))
            : (hi ? "ईमेल पर लॉगिन लिंक भेजें" : "Send sign-in link")}
        </button>
        {sent && (
          <button type="button" className="block text-sm font-semibold text-forest underline" onClick={changeEmail} disabled={busy}>
            {hi ? "ईमेल बदलें" : "Change email"}
          </button>
        )}
      </form>
      <p className="text-center text-sm text-forest/60"><Link href="/" className="underline">{t("backHome")}</Link></p>
    </div>
  );
}
