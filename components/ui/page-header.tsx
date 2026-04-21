import Link from "next/link";

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="relative mb-6 overflow-hidden rounded-[2rem] border border-white/70 bg-[#fffaf0]/82 p-6 shadow-[0_22px_60px_rgba(51,44,31,0.12)] backdrop-blur-xl md:p-7">
      <div className="pointer-events-none absolute -right-14 -top-16 h-40 w-40 rounded-full bg-teal-700/12 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-8 h-20 w-56 rounded-full bg-amber-600/10 blur-3xl" />
      <div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="inline-flex rounded-full bg-teal-900/90 px-3 py-1 text-xs font-black uppercase tracking-[0.28em] text-teal-50 shadow-sm">Learning OS</p>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 md:text-4xl">{title}</h2>
          {description ? <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-slate-600">{description}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </div>
  );
}

export function PrimaryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex rounded-full bg-slate-950 px-5 py-3 text-sm font-black text-white shadow-[0_14px_30px_rgba(15,23,42,0.16)] transition hover:-translate-y-0.5 hover:bg-teal-900 hover:shadow-[0_18px_38px_rgba(15,118,110,0.22)]">
      {children}
    </Link>
  );
}
