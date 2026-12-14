"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase, configured } from "@/lib/supabase";
import { useI18n } from "@/lib/i18n";
import LanguagePicker from "@/components/LanguagePicker";

type Mode = "signup" | "login";

function authMessage(error: unknown): string {
  const e = error as { message?: string } | null;
  const msg = (e?.message || "").toLowerCase();
  if (msg.includes("already registered") || msg.includes("already exists") || msg.includes("user_already_exists")) return "An account with this email already exists. Please log in.";
  if (msg.includes("invalid login credentials")) return "Incorrect email or password.";
  if (msg.includes("password") && (msg.includes("least") || msg.includes("short"))) return "Password must be at least 8 characters.";
  if (msg.includes("email not confirmed")) return "Email confirmation is enabled in Supabase. Disable it in Authentication settings to create accounts without email links.";
  if (msg.includes("failed to fetch") || msg.includes("network")) return "Network problem. Check your connection and try again.";
  return e?.message || "Something went wrong. Please try again.";
}

export default function Login() {
  const { t, lang } = useI18n();
  const hi = lang === "hi";
  const [mode, setMode] = useState<Mode>("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const [err, setErr] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function continueToAccount(userId: string) {
    const { data: profile, error } = await supabase.from("farmer_profiles").select("user_id").eq("user_id", userId).maybeSingle();
    if (error) console.error("farmer profile lookup failed", error);
    router.replace(profile ? "/home" : "/onboarding");
  }

  async function sendPasswordReset() {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setErr(hi ? "पहले अपना सही ईमेल पता दर्ज करें।" : "Enter your email address first.");
      return;
    }
    if (!configured || busy) return;
    setBusy(true);
    setErr("");
    setNotice("");
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
        redirectTo: `${window.location.origin}/reset-password/`,
      });
      if (error) throw error;
      setResetSent(true);
      setNotice(hi ? "यदि इस ईमेल से खाता मौजूद है, तो पासवर्ड रीसेट लिंक भेज दिया गया है।" : "If an account exists for this email, a password reset link has been sent. Check your inbox and spam folder.");
    } catch (error) {
      const message = authMessage(error);
      setErr(hi ? `रीसेट अनुरोध विफल: ${message}` : message);
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setErr(hi ? "सही ईमेल पता दर्ज करें।" : "Enter a valid email address.");
      return;
    }
    if (mode === "signup" && password.length < 8) {
      setErr(hi ? "पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।" : "Password must be at least 8 characters.");
      return;
    }
    if (mode === "signup" && password !== confirmPassword) {
      setErr(hi ? "दोनों पासवर्ड मेल नहीं खाते।" : "Passwords do not match.");
      return;
    }
    if (!configured) {
      setErr(hi ? "लॉगिन सेवा कॉन्फ़िगर नहीं है।" : "Login service is not configured.");
      return;
    }

    setBusy(true);
    setErr("");
    setNotice("");
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email: normalizedEmail, password });
        if (error) throw error;
        if (data.session?.user) {
          await continueToAccount(data.session.user.id);
        } else {
          setNotice(hi
            ? "खाता बन गया है। ईमेल पुष्टि चालू होने पर पुष्टि ईमेल आवश्यक होगा। बिना ईमेल लिंक के उपयोग के लिए Supabase में Email confirmations बंद करें।"
            : "Your account was created. Supabase email confirmation is currently required. To avoid confirmation links, disable Email confirmations in Supabase Authentication settings.");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password });
        if (error) throw error;
        if (!data.session?.user) throw new Error("Login session was not created. Please try again.");
        await continueToAccount(data.session.user.id);
      }
    } catch (error) {
      console.error("email/password authentication failed", error);
      const message = authMessage(error);
      setErr(hi ? `आवेदन विफल: ${message}` : message);
    } finally {
      setBusy(false);
    }
  }

  function changeMode(next: Mode) {
    setMode(next);
    setErr("");
    setNotice("");
    setResetSent(false);
    setPassword("");
    setConfirmPassword("");
  }

  return (
    <div className="mx-auto max-w-lg space-y-7 py-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="text-2xl font-extrabold text-forest">KRISHIWALE 🌱</Link>
        <LanguagePicker />
      </header>
      <section className="rounded-3xl bg-forest p-6 text-white">
        <p className="text-sm font-bold tracking-widest text-lime-200">{t("welcome")}</p>
        <h1 className="mt-3 text-3xl font-extrabold">{mode === "signup" ? (hi ? "खाता बनाएँ" : "Create account") : t("login")}</h1>
        <p className="mt-2 text-sm text-white/80">{t("tag")}</p>
      </section>
      <div className="grid grid-cols-2 rounded-full bg-white p-1 shadow-sm" role="tablist" aria-label="Account action">
        <button type="button" role="tab" aria-selected={mode === "signup"} onClick={() => changeMode("signup")} className={`rounded-full px-3 py-3 text-sm font-bold ${mode === "signup" ? "bg-forest text-white" : "text-forest"}`}>
          {hi ? "खाता बनाएँ" : "Create account"}
        </button>
        <button type="button" role="tab" aria-selected={mode === "login"} onClick={() => changeMode("login")} className={`rounded-full px-3 py-3 text-sm font-bold ${mode === "login" ? "bg-forest text-white" : "text-forest"}`}>
          {hi ? "लॉगिन" : "Log in"}
        </button>
      </div>
      {!configured && <p className="err" role="alert">{t("config")}</p>}
      <form className="space-y-4 rounded-3xl bg-white p-6 shadow-sm" onSubmit={submit}>
        <label className="block space-y-2 font-semibold">
          {hi ? "ईमेल पता" : "Email address"}
          <input className="field" autoComplete="email" inputMode="email" type="email" value={email} placeholder="name@example.com" onChange={(event) => setEmail(event.target.value)} disabled={busy} required />
        </label>
        <label className="block space-y-2 font-semibold">
          {hi ? "पासवर्ड" : "Password"}
          <input className="field" autoComplete={mode === "signup" ? "new-password" : "current-password"} type="password" value={password} placeholder={hi ? "कम से कम 8 अक्षर" : "At least 8 characters"} onChange={(event) => setPassword(event.target.value)} disabled={busy} minLength={mode === "signup" ? 8 : undefined} required />
        </label>
        {mode === "signup" && <label className="block space-y-2 font-semibold">
          {hi ? "पासवर्ड दोबारा दर्ज करें" : "Confirm password"}
          <input className="field" autoComplete="new-password" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} disabled={busy} minLength={8} required />
        </label>}
        {mode === "login" && <button type="button" className="text-sm font-semibold text-forest underline disabled:opacity-50" onClick={() => void sendPasswordReset()} disabled={busy || resetSent}>{hi ? "पासवर्ड भूल गए?" : "Forgot password?"}</button>}
        {err && <p className="err" role="alert">{err}</p>}
        {notice && <p className="rounded-xl bg-mist p-4 text-sm text-forest" role="status">{notice}</p>}
        <button type="submit" className="btn" disabled={!configured || busy || !email.trim() || !password || (mode === "signup" && !confirmPassword)}>
          {busy ? t("loading") : mode === "signup" ? (hi ? "खाता बनाएँ" : "Create account") : (hi ? "लॉगिन करें" : "Log in")}
        </button>
      </form>
      <p className="text-center text-sm text-forest/60"><Link href="/" className="underline">{t("backHome")}</Link></p>
    </div>
  );
}
