"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase-client";

const profileStorageKey = "notaka_profile";

export function DashboardUserMenu() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");

  useEffect(() => {
    const storedProfile = window.localStorage.getItem(profileStorageKey);

    if (!storedProfile) {
      return;
    }

    try {
      const profile = JSON.parse(storedProfile) as { full_name?: string };
      if (profile.full_name) {
        setFullName(profile.full_name);
      }
    } catch {
      window.localStorage.removeItem(profileStorageKey);
    }
  }, []);

  async function handleLogout() {
    setOpen(false);

    const supabase = getSupabaseBrowserClient();
    await supabase.auth.signOut();
    window.localStorage.removeItem(profileStorageKey);
    setFullName("");
    router.push("/login");
  }

  return (
    <div className="relative flex items-center gap-3">
      {fullName ? <span className="hidden text-sm font-medium text-slate-600 sm:block">{fullName}</span> : null}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-label="Open user menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
            aria-hidden="true"
          >
            <path d="M20 21a8 8 0 0 0-16 0" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        </button>

        {open ? (
          <div className="absolute right-0 z-20 mt-3 w-40 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
            <button
              type="button"
              onClick={() => {
                void handleLogout();
              }}
              className="flex w-full items-center rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              Logout
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
