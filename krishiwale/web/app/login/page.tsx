"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase, configured } from "@/lib/supabase";
import { useI18n } from "@/lib/i18n";
import LanguagePicker from "@/components/LanguagePicker";

const cleanDigits = (value: string, max: number) => value.replace(/[^\d]/g, "").slice(0, max);
const RESEND_SECONDS = 60;

function friendlyAuthError(error: unknown, hi: boolean): string {
  const e = error as { message?: string; code?: string } | null;
  const msg = (e?.message || "").toLowerCase();
  const code = (e?.code || "").toLowerCase();

  if (code.includes("rate") || msg.includes("rate limit") || msg.includes("after")) {
    return hi ? "कृपया 1 मिनट रुककर दोबारा OTP मँगाएँ।" : "Please wait a minute before requesting another code.";
  }
  if (code === "otp_expired" || msg.includes("expired") || msg.includes("invalid")) {
    return hi ? "OTP गलत है या समाप्त हो गया है। नया OTP मँगाएँ।" : "That code is incorrect or expired. Please request a new one.";
  }
  if (msg.includes("email") && (msg.includes("disabled") || msg.includes("not enabled"))) {
    return hi ? "ईमेल लॉगिन सक्षम नहीं है। Supabase में Email provider चालू करें।" : "Email login is not enabled. Enable the Email provider in Supabase Authentication settings.";
  }
  if (msg.includes("failed to fetch") || msg.includes("network")) {
    return hi ? "इंटरनेट कनेक्शन जाँचें और दोबारा प्रयास करें।" : "Network problem. Check your connection and try again.";
  }
  return e?.message || (hi ? "कुछ गड़बड़ हुई। दोबारा प्रयास करें।" : "Something went wrong. Please try again.");
}

export default function Login() {
  const { t, lang } = useI18n();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const hi = lang === "hi";

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  async function sendOtp() {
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
      const { error } = await supabase.auth.signInWithOtp({
        email: normalizedEmail,
        options: { shouldCreateUser: true },
      });
      if (error) throw error;
      setEmail(normalizedEmail);
      setSent(true);
      setOtp("");
      setSeconds(RESEND_SECONDS);
    } catch (error) {
      console.error("email signInWithOtp failed", error);
      setErr(friendlyAuthError(error, hi));
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp() {
    if (!/^\d{6}$/.test(otp)) {
      setErr(hi ? "6 अंकों का OTP दर्ज करें।" : "Enter the 6-digit verification code.");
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
      const { data, error } = await supabase.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: otp,
        type: "email",
      });
      if (error) throw error;
      if (!data.session) throw new Error("The code was accepted but no login session was returned. Please try again.");

      const { data: profile } = await supabase
        .from("farmer_profiles")
        .select("user_id")
        .eq("user_id", data.session.user.id)
        .maybeSingle();
      router.replace(profile ? "/home" : "/onboarding");
    } catch (error) {
      console.error("email verifyOtp failed", error);
      setErr(friendlyAuthError(error, hi));
    } finally {
      setBusy(false);
    }
  }

  function changeEmail() {
    setSent(false);
    setOtp("");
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
        onSubmit={(event) => {
          event.preventDefault();
          if (sent) void verifyOtp();
          else void sendOtp();
        }}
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
          <>
            <p className="text-sm text-forest/70" aria-live="polite">
              {hi ? `OTP ${email} पर भेजा गया है। अपना इनबॉक्स देखें।` : `A verification code was sent to ${email}. Check your inbox and spam folder.`}
            </p>
            <label className="block space-y-2 font-semibold">
              {hi ? "6 अंकों का OTP" : "6-digit verification code"}
              <input
                className="field"
                aria-label={hi ? "6 अंकों का OTP" : "6-digit verification code"}
                autoComplete="one-time-code"
                inputMode="numeric"
                type="text"
                value={otp}
                maxLength={6}
                placeholder="123456"
                onChange={(event) => setOtp(cleanDigits(event.target.value, 6))}
                disabled={busy}
              />
            </label>
          </>
        )}
        {err && <p className="err" role="alert">{err}</p>}
        <button
          type="submit"
          className="btn"
          disabled={!configured || busy || !email.trim() || (sent && otp.length !== 6)}
        >
          {busy ? t("loading") : sent ? t("verify") : (hi ? "ईमेल पर OTP भेजें" : "Send email OTP")}
        </button>
        {sent && (
          <div className="flex items-center justify-between gap-3 text-sm">
            <button type="button" className="font-semibold text-forest underline" onClick={changeEmail} disabled={busy}>
              {hi ? "ईमेल बदलें" : "Change email"}
            </button>
            <button type="button" className="font-semibold text-forest underline disabled:opacity-40" onClick={sendOtp} disabled={busy || seconds > 0}>
              {seconds > 0 ? (hi ? `${seconds} सेकंड में फिर भेजें` : `Resend in ${seconds}s`) : (hi ? "OTP फिर भेजें" : "Resend OTP")}
            </button>
          </div>
        )}
      </form>
      <p className="text-center text-sm text-forest/60"><Link href="/" className="underline">{t("backHome")}</Link></p>
    </div>
  );
}
