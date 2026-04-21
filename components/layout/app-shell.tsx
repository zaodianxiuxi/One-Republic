"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "仪表盘" },
  { href: "/records", label: "学习记录" },
  { href: "/records/new", label: "新增记录" },
  { href: "/goals", label: "学习目标" },
  { href: "/reviews", label: "复盘中心" },
  { href: "/knowledge", label: "知识卡片" },
  { href: "/analytics", label: "数据分析" },
  { href: "/search", label: "全局搜索" },
  { href: "/settings", label: "设置" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen px-4 py-4 text-slate-900 md:px-8">
      <div className="mx-auto flex max-w-7xl gap-5">
        <aside className="hidden w-64 shrink-0 md:block">
          <div className="sticky top-4 overflow-hidden rounded-[2rem] border border-white/70 bg-[#fffaf0]/82 p-5 shadow-[0_24px_70px_rgba(51,44,31,0.13)] backdrop-blur-xl">
            <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-teal-700/15 blur-2xl" />
            <Link href="/dashboard" className="group relative block rounded-[1.5rem] bg-white/55 p-4 ring-1 ring-white/70 hover:-translate-y-0.5 hover:bg-white/80 hover:shadow-lg">
              <p className="text-xs font-black uppercase tracking-[0.32em] text-teal-700">AI Study</p>
              <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-950">学习记录系统</h1>
              <p className="mt-2 text-xs font-semibold leading-5 text-slate-500">记录、复盘、沉淀、追踪成长。</p>
            </Link>
            <nav className="mt-8 space-y-2">
              {navItems.map((item) => {
                const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={[
                      "group relative flex items-center justify-between overflow-hidden rounded-2xl px-4 py-3 text-sm font-black transition",
                      isActive
                        ? "bg-slate-950 text-white shadow-[0_14px_30px_rgba(15,23,42,0.18)]"
                        : "text-slate-700 hover:-translate-y-0.5 hover:bg-white/80 hover:text-teal-900 hover:shadow-sm",
                    ].join(" ")}
                  >
                    <span>{item.label}</span>
                    <span className={isActive ? "h-2 w-2 rounded-full bg-teal-300" : "h-2 w-2 rounded-full bg-teal-700/0 transition group-hover:bg-teal-700/40"} />
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>
        <main className="min-w-0 flex-1">
          <div className="mb-4 flex items-center justify-between rounded-[1.5rem] border border-white/70 bg-[#fffaf0]/85 px-4 py-3 shadow-[0_16px_35px_rgba(51,44,31,0.12)] backdrop-blur-xl md:hidden">
            <Link href="/dashboard" className="font-black text-slate-950">AI 学习记录</Link>
            <Link href="/records/new" className="rounded-full bg-slate-950 px-3 py-2 text-sm font-bold text-white shadow-sm hover:-translate-y-0.5 hover:bg-teal-900">新增</Link>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
