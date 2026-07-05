import type { ReactNode } from "react";
import Link from "next/link";
import { Building2, LogOut } from "lucide-react";
import type { CurrentUser } from "../../lib/auth/current-user";
import { getDashboardNav } from "./navigation";

export function AppShell({ user, title, children }: { user: CurrentUser; title: string; children: ReactNode }) {
  const nav = getDashboardNav(user.role);

  return (
    <main className="min-h-dvh bg-[#f6f7f5] text-[#151515] lg:grid lg:grid-cols-[280px_1fr]">
      <aside className="hidden border-r border-white/10 bg-[#101828] text-white lg:block">
        <div className="flex h-16 items-center gap-3 border-b border-white/10 px-6">
          <Building2 size={22} aria-hidden="true" />
          <div>
            <p className="font-semibold">Meka Asia</p>
            <p className="text-xs text-white/55">Dashboard</p>
          </div>
        </div>
        <nav className="space-y-1 p-4" aria-label="Dashboard navigation">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-white/72 transition hover:bg-white/10 hover:text-white focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <section className="min-w-0">
        <header className="border-b border-[#dedfd8] bg-white px-5 py-4 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#024ad8]">{user.role}</p>
              <h1 className="mt-1 text-2xl font-semibold">{title}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="rounded-full border border-[#dedfd8] bg-[#f6f7f5] px-3 py-2">{user.name}</span>
              <a href="/logout" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#151515] px-4 font-semibold text-white">
                <LogOut size={16} aria-hidden="true" /> Logout
              </a>
            </div>
          </div>
          <nav className="mt-4 flex gap-2 overflow-x-auto lg:hidden" aria-label="Dashboard navigation">
            {nav.map((item) => (
              <Link key={item.href} href={item.href} className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-[#dedfd8] bg-white px-4 text-sm font-medium">
                {item.label}
              </Link>
            ))}
          </nav>
        </header>
        <div className="px-5 py-6 lg:px-8 lg:py-8">{children}</div>
      </section>
    </main>
  );
}
