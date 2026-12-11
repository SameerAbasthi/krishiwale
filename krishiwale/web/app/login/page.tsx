"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase, configured } from "@/lib/supabase";
import { useI18n } from "@/lib/i18n";
import LanguagePicker from "@/components/LanguagePicker";

const cleanDigits = (value: string, max: number) => value.replace(/[^\d]/g, "").slice(0, max);

export default function Login() {
  const { t, lang } = useI18n();
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  async function sendOtp() {
    if (!/^\d{10}$/.test(phone)) {
      setErr(lang === "hi" ? "10 अंकों का मोबाइल नंबर दर्ज करें।" : "Enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!configured) {
      setErr("Login service is not configured. Please contact support.");
      return;
    }

    setBusy(true);
    setErr("");
    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: `+91${phone}`,
        options: { shouldCreateUser: true },
      });
      if (error) throw error;
      setSent(true);
      setOtp("");
      setSeconds(30);
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Could not send OTP. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp() {
    if (!/^\d{6}$/.test(otp)) {
      setErr(lang === "hi" ? "6 अंकों का OTP दर्ज करें।" : "Enter the 6-digit OTP.");
      return;
    }
    if (!configured) {
      setErr("Login service is not configured. Please contact support.");
      return;
    }

    setBusy(true);
    setErr("");
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone: `+91${phone}`,
        token: otp,
        type: "sms",
      });
      if (error) throw error;
      if (!data.session) throw new Error("OTP was accepted but no login session was returned. Please try again.");
      router.replace("/onboarding");
    } catch (error) {
      setErr(error instanceof Error ? error.message : "OTP verification failed. Please check the code and try again.");
    } finally {
      setBusy(false);
    }
  }

  function changePhone() {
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
      <section className="space-y-4 rounded-3xl bg-white p-6 shadow-sm">
        <label className="block space-y-2 font-semibold">
          {t("phone")}
          <div className="flex gap-2">
            <span className="flex items-center rounded-xl border border-forest/20 bg-mist px-3">+91</span>
            <input
              className="field"
              aria-label={t("phone")}
              autoComplete="tel-national"
              inputMode="numeric"
              type="tel"
              value={phone}
              maxLength={10}
              placeholder="10-digit mobile number"
              onChange={(event) => setPhone(cleanDigits(event.target.value, 10))}
              disabled={busy || sent}
            />
          </div>
        </label>
        {sent && (
          <>
            <p className="text-sm text-forest/70" aria-live="polite">OTP sent to +91 {phone}. Check your SMS inbox.</p>
            <label className="block space-y-2 font-semibold">
              {t("otp")}
              <input
                className="field"
                aria-label={t("otp")}
                autoComplete="one-time-code"
                inputMode="numeric"
                type="text"
                value={otp}
                maxLength={6}
                placeholder="6-digit OTP"
                onChange={(event) => setOtp(cleanDigits(event.target.value, 6))}
                disabled={busy}
              />
            </label>
          </>
        )}
        {err && <p className="err" role="alert">{err}</p>}
        <button
          className="btn"
          disabled={!configured || busy || phone.length !== 10 || (sent && otp.length !== 6)}
          onClick={sent ? verifyOtp : sendOtp}
        >
          {busy ? t("loading") : sent ? t("verify") : t("send")}
        </button>
        {sent && (
          <div className="flex items-center justify-between gap-3 text-sm">
            <button className="font-semibold text-forest underline" onClick={changePhone} disabled={busy}>Change number</button>
            <button className="font-semibold text-forest underline disabled:opacity-40" onClick={sendOtp} disabled={busy || seconds > 0}>
              {seconds > 0 ? `Resend OTP in ${seconds}s` : "Resend OTP"}
            </button>
          </div>
        )}
      </section>
      <p className="text-center text-sm text-forest/60"><Link href="/" className="underline">{t("backHome")}</Link></p>
    </div>
  );
}
