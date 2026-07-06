"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

type AppShellProps = {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
};

const navItems = [
  ["/dashboard", "Dashboard"],
  ["/surveys", "Surveys"],
  ["/enumerators", "Enumerators"],
  ["/lookups", "Lookups"],
  ["/notifications", "Notifications"],
  ["/users", "Users"]
];

export function AppShell({ title, subtitle, actions, children }: AppShellProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="grid min-h-screen lg:grid-cols-[260px_1fr]">
        <aside className="border-r border-slate-200 bg-[#0D2131] text-white">
          <div className="sticky top-0 flex h-screen flex-col gap-8 p-6">
            <div>
              <img src="/logo_text_green.png" alt="No Taka" className="h-auto w-44 max-w-full" />
              <div className="mt-2 text-sm text-slate-300">Admin dashboard</div>
            </div>
            <nav className="space-y-2">
              {navItems.map(([href, label]) => {
                const active = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`block rounded-xl px-4 py-3 text-sm font-medium transition ${
                      active ? "bg-[#D1F43b] text-[#0D2131]" : "text-slate-200 hover:bg-white/10"
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        <main className="flex min-h-screen flex-col">
          <header className="border-b border-slate-200 bg-white px-6 py-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
                {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
              </div>
              {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
            </div>
          </header>
          <div className="flex-1 p-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
