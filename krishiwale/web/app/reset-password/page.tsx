"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase, configured } from "@/lib/supabase";
import { useI18n } from "@/lib/i18n";
import LanguagePicker from "@/components/LanguagePicker";

export default function ResetPasswordPage() {
  const { lang } = useI18n();
  const hi = lang === "hi";
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (!active) return;
      if (error || !data.session) {
        setError(hi ? "रीसेट लिंक अमान्य या समाप्त हो गया है। लॉगिन पेज से नया लिंक मँगाएँ।" : "This password reset link is invalid or expired. Request a new link from the login page.");
      }
      setReady(true);
    };
    void checkSession();
    return () => { active = false; };
  }, [hi]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (password.length < 8) {
      setError(hi ? "पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।" : "Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError(hi ? "दोनों पासवर्ड मेल नहीं खाते।" : "Passwords do not match.");
      return;
    }
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setSuccess(hi ? "पासवर्ड सफलतापूर्वक बदल गया। अब लॉगिन करें।" : "Password updated successfully. You can now log in.");
      window.setTimeout(() => router.replace("/login/"), 1400);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Could not update password.";
      setError(message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-lg space-y-6 py-8">
      <header className="flex items-center justify-between gap-3">
        <Link href="/" className="text-2xl font-extrabold text-forest">KRISHIWALE 🌱</Link>
        <LanguagePicker />
      </header>
      <section className="rounded-3xl bg-forest p-6 text-white">
        <h1 className="text-3xl font-extrabold">{hi ? "नया पासवर्ड सेट करें" : "Set a new password"}</h1>
        <p className="mt-2 text-white/80">{hi ? "अपने खाते के लिए नया पासवर्ड बनाएँ।" : "Choose a new password for your account."}</p>
      </section>
      <form className="space-y-4 rounded-3xl bg-white p-6 shadow-sm" onSubmit={submit}>
        <label className="block space-y-2 font-semibold">
          {hi ? "नया पासवर्ड" : "New password"}
          <input className="field" type="password" autoComplete="new-password" minLength={8} value={password} onChange={e => setPassword(e.target.value)} required disabled={!ready || busy} />
        </label>
        <label className="block space-y-2 font-semibold">
          {hi ? "पासवर्ड की पुष्टि करें" : "Confirm new password"}
          <input className="field" type="password" autoComplete="new-password" minLength={8} value={confirm} onChange={e => setConfirm(e.target.value)} required disabled={!ready || busy} />
        </label>
        {error && <p className="err" role="alert">{error}</p>}
        {success && <p className="rounded-xl bg-mist p-4 text-sm text-forest" role="status">{success}</p>}
        <button className="btn" type="submit" disabled={!configured || !ready || busy || !password || !confirm}>
          {busy ? (hi ? "अपडेट हो रहा है..." : "Updating...") : (hi ? "पासवर्ड अपडेट करें" : "Update password")}
        </button>
      </form>
      <p className="text-center text-sm text-forest/60"><Link href="/login/" className="underline">{hi ? "लॉगिन पर वापस जाएँ" : "Back to login"}</Link></p>
    </main>
  );
}
