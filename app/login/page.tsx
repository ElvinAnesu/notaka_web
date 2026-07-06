"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Input, Pill } from "@/components/ui";
import { getSupabaseBrowserClient } from "@/lib/supabase-client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        setMessage(error.message);
        return;
      }

      const userId = data.user?.id;

      if (!userId) {
        setMessage("Signed in, but no user record was returned.");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profile")
        .select("*")
        .eq("id", userId)
        .single();

      if (profileError) {
        setMessage(profileError.message);
        return;
      }

      localStorage.setItem("notaka_profile", JSON.stringify(profile));
      setMessage("Login successful.");
      router.push("/dashboard");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to sign in.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f7fc]">
      <div className="grid min-h-screen lg:grid-cols-[1.08fr_0.92fr]">
        <section className="relative overflow-hidden bg-[#163e80] px-6 py-10 text-white sm:px-10 lg:px-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.12),_transparent_36%),radial-gradient(circle_at_bottom_left,_rgba(0,0,0,0.22),_transparent_38%)]" />
          <div className="absolute -left-16 top-14 h-44 w-44 rounded-full border border-white/10 bg-white/5 blur-0" />
          <div className="absolute bottom-10 right-[-3rem] h-72 w-72 rounded-full bg-[#0c2f67] opacity-50 blur-3xl" />

          <div className="relative flex h-full flex-col justify-between gap-10">
            <div className="space-y-4">
              <div className="rounded-2xl border border-white/10 bg-white/6 p-4 shadow-[0_14px_40px_rgba(4,16,42,0.18)] backdrop-blur-sm">
                <div className="mb-4 flex items-center">
                  <img
                    src="/logo_text_green.png"
                    alt="No Taka"
                    className="h-auto w-52 max-w-full sm:w-60"
                  />
                </div>
                <div className="grid gap-3">
                  <div className="rounded-xl border border-white/10 bg-white/6 p-3">
                    <div className="h-2.5 w-32 rounded-full bg-white/75" />
                    <div className="mt-3 h-16 rounded-lg bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))]" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="h-24 rounded-xl border border-white/10 bg-white/6 p-3">
                      <div className="h-2.5 w-20 rounded-full bg-white/75" />
                      <div className="mt-4 h-10 rounded-lg bg-white/10" />
                      <div className="mt-3 flex items-end gap-2">
                        <div className="h-4 w-4 rounded-sm bg-emerald-400/80" />
                        <div className="h-7 w-4 rounded-sm bg-sky-300/80" />
                        <div className="h-5 w-4 rounded-sm bg-amber-300/80" />
                        <div className="h-8 w-4 rounded-sm bg-violet-300/80" />
                        <div className="h-6 w-4 rounded-sm bg-white/70" />
                      </div>
                    </div>
                    <div className="h-24 rounded-xl border border-white/10 bg-white/6 p-3">
                      <div className="h-2.5 w-16 rounded-full bg-white/75" />
                      <div className="mt-4 h-12 rounded-lg bg-[linear-gradient(90deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))]" />
                      <div className="mt-3 flex gap-2">
                        <div className="h-3 w-3 rounded-full bg-emerald-400" />
                        <div className="h-3 w-3 rounded-full bg-sky-300" />
                        <div className="h-3 w-3 rounded-full bg-amber-300" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/6 p-4 shadow-[0_12px_30px_rgba(4,16,42,0.16)] backdrop-blur-sm">
                <div className="h-10 w-10 rounded-xl border border-white/15 bg-white/10" />
                <div className="mt-4 h-3 w-28 rounded-full bg-white/85" />
                <div className="mt-2 h-2.5 w-full rounded-full bg-white/35" />
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/6 p-4 shadow-[0_12px_30px_rgba(4,16,42,0.16)] backdrop-blur-sm">
                <div className="h-10 w-10 rounded-xl border border-white/15 bg-white/10" />
                <div className="mt-4 h-3 w-24 rounded-full bg-white/85" />
                <div className="mt-2 h-2.5 w-full rounded-full bg-white/35" />
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/6 p-4 shadow-[0_12px_30px_rgba(4,16,42,0.16)] backdrop-blur-sm">
                <div className="h-10 w-10 rounded-xl border border-white/15 bg-white/10" />
                <div className="mt-4 h-3 w-20 rounded-full bg-white/85" />
                <div className="mt-2 h-2.5 w-full rounded-full bg-white/35" />
              </div>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-6 py-10 sm:px-10 lg:px-12">
          <div className="w-full max-w-lg rounded-[2rem] border border-slate-200 bg-white/80 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-sm sm:p-8 lg:p-10">
            <div className="mb-8 text-center">
              <h1 className="text-3xl font-semibold tracking-tight text-slate-800">Sign in</h1>
              <p className="mt-2 text-sm text-slate-500">
                Use your credentials to access the dashboard.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Email</label>
                <Input value={email} onChange={setEmail} placeholder="Email address" type="email" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Password</label>
                <div className="relative">
                  <input
                    value={password}
                    type={showPassword ? "text" : "password"}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Password"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 pr-12 text-sm outline-none ring-0 transition focus:border-[#0D2131]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 transition hover:text-slate-700"
                  >
                    {showPassword ? (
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
                        <path d="M3 3l18 18" />
                        <path d="M10.58 10.58A2 2 0 0 0 12 14a2 2 0 0 0 1.42-.58" />
                        <path d="M9.88 5.08A10.94 10.94 0 0 1 12 5c5 0 9.27 3.11 11 7-1.02 2.3-2.76 4.24-5 5.58" />
                        <path d="M6.61 6.61C3.95 8.09 2.29 10.55 1 12c1.73 3.89 6 7 11 7 1.39 0 2.7-.2 3.93-.57" />
                      </svg>
                    ) : (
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
                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 text-sm">
                <label className="flex items-center gap-2 text-slate-600">
                  <input type="checkbox" defaultChecked className="rounded border-slate-300" />
                  Remember me
                </label>
                <a href="/forgot-password" className="font-medium text-[#0D2131]">
                  Forgot password
                </a>
              </div>

              <Button type="submit">{isSubmitting ? "Signing in..." : "Sign in"}</Button>

              {message ? <Pill tone={message === "Login successful." ? "success" : "danger"}>{message}</Pill> : null}
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
