"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const FOUNDER_EMAIL = (process.env.NEXT_PUBLIC_FOUNDER_EMAIL || "").toLowerCase();

export default function FounderDashboardPage() {
  const [status, setStatus] = useState<"loading" | "unauthorized" | "authorized">("loading");
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function verifyFounder() {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (!active) return;

      const email = user?.email?.toLowerCase() ?? null;
      setUserEmail(user?.email ?? null);

      if (userError || !user || !email || email !== FOUNDER_EMAIL) {
        setStatus("unauthorized");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("is_founder")
        .eq("id", user.id)
        .single();

      if (!active) return;

      if (profileError || !profile?.is_founder) {
        setStatus("unauthorized");
        return;
      }

      setStatus("authorized");
    }

    verifyFounder();

    return () => {
      active = false;
    };
  }, []);

  if (status === "loading") {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <p className="text-sm opacity-75">Verifying founder access...</p>
      </main>
    );
  }

  if (status === "unauthorized") {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full border rounded-lg p-6 space-y-2">
          <h1 className="text-lg font-semibold">Access Restricted</h1>
          <p className="text-sm opacity-80">
            This area is reserved for authorized founder access only.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-6 max-w-5xl mx-auto space-y-6">
      <header className="border-b pb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Founder Admin Dashboard</h1>
          <p className="text-sm opacity-75">Signed in as {userEmail}</p>
        </div>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="border rounded-lg p-4">
          <h2 className="font-semibold">Moderation</h2>
          <p className="text-sm opacity-75 mt-1">Review reported content and take action.</p>
        </div>
        <div className="border rounded-lg p-4">
          <h2 className="font-semibold">Verification</h2>
          <p className="text-sm opacity-75 mt-1">Manage creator and account verifications.</p>
        </div>
        <div className="border rounded-lg p-4">
          <h2 className="font-semibold">Analytics</h2>
          <p className="text-sm opacity-75 mt-1">Monitor platform growth and activity.</p>
        </div>
      </section>
    </main>
  );
}
