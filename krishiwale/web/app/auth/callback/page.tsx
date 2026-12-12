"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AuthCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [message, setMessage] = useState("Completing your Google sign-in...");

  useEffect(() => {
    let active = true;
    async function completeSignIn() {
      const authError = searchParams.get("error_description") || searchParams.get("error");
      if (authError) {
        if (active) {
          setMessage(decodeURIComponent(authError.replace(/\+/g, " ")));
          window.setTimeout(() => router.replace("/login"), 2500);
        }
        return;
      }

      try {
        const code = searchParams.get("code");
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
        }
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (!data.session) throw new Error("Google sign-in did not return a session. Please try again.");

        const { data: profile, error: profileError } = await supabase
          .from("farmer_profiles")
          .select("user_id")
          .eq("user_id", data.session.user.id)
          .maybeSingle();
        if (profileError) throw profileError;
        if (active) router.replace(profile ? "/home" : "/onboarding");
      } catch (error) {
        console.error("Google auth callback failed", error);
        if (active) {
          setMessage(error instanceof Error ? error.message : "Sign-in failed. Please try again.");
          window.setTimeout(() => router.replace("/login"), 2500);
        }
      }
    }
    void completeSignIn();
    return () => { active = false; };
  }, [router, searchParams]);

  return (
    <main className="mx-auto max-w-lg py-16 text-center">
      <p className="text-lg font-semibold text-forest" role="status">{message}</p>
    </main>
  );
}
