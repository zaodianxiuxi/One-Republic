export const dynamic = "force-dynamic";

import { PageHeader, PrimaryLink } from "@/components/ui/page-header";
import { StudyTrendChart } from "@/components/features/dashboard/study-trend-chart";
import { getDashboardSummary } from "@/services/dashboard.service";
import { formatMinutes } from "@/lib/format";

export default async function DashboardPage() {
  const summary = await getDashboardSummary();
  const cards = [
    { label: "今日学习", value: formatMinutes(summary.todayMinutes), tone: "from-teal-900 to-teal-700" },
    { label: "本周学习", value: formatMinutes(summary.weekMinutes), tone: "from-slate-950 to-slate-700" },
    { label: "本月学习", value: formatMinutes(summary.monthMinutes), tone: "from-amber-800 to-orange-700" },
    { label: "累计学习", value: formatMinutes(summary.totalMinutes), tone: "from-emerald-900 to-emerald-700" },
    { label: "学习记录", value: `${summary.totalRecords} 条`, tone: "from-stone-900 to-stone-700" },
    { label: "进行中目标", value: `${summary.activeGoals} 个`, tone: "from-cyan-900 to-teal-700" },
  ];

  return (
    <>
      <PageHeader title="仪表盘" description="查看当前学习投入、目标状态和最近记录。" action={<PrimaryLink href="/records/new">新增学习记录</PrimaryLink>} />
      <section className="grid gap-4 md:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="group relative overflow-hidden rounded-[2rem] border border-white/70 bg-[#fffaf0]/88 p-5 shadow-[0_16px_38px_rgba(51,44,31,0.08)] transition hover:-translate-y-1 hover:border-teal-800/25 hover:bg-white/80 hover:shadow-[0_22px_55px_rgba(51,44,31,0.14)]">
            <div className={`absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br ${card.tone} opacity-10 blur-2xl transition group-hover:opacity-20`} />
            <p className="relative text-sm font-black text-slate-500">{card.label}</p>
            <p className="relative mt-3 text-2xl font-black tracking-tight text-slate-950">{card.value}</p>
            <div className={`mt-4 h-1.5 w-16 rounded-full bg-gradient-to-r ${card.tone} opacity-80 transition group-hover:w-24`} />
          </div>
        ))}
      </section>
      <section className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <StudyTrendChart data={summary.trend} />
        <div className="rounded-[2rem] border border-white/70 bg-[#fffaf0]/88 p-5 shadow-[0_16px_38px_rgba(51,44,31,0.08)] backdrop-blur transition hover:-translate-y-1 hover:border-teal-800/25 hover:bg-white/80 hover:shadow-[0_22px_55px_rgba(51,44,31,0.14)]">
          <h3 className="text-lg font-black text-slate-950">最近学习记录</h3>
          <div className="mt-4 space-y-3">
            {summary.recentRecords.length === 0 ? (
              <p className="text-sm text-slate-500">暂无记录，先新增一条学习记录。</p>
            ) : summary.recentRecords.map((record) => (
              <div key={record.id} className="rounded-2xl border border-stone-100 bg-white/85 p-4 transition hover:-translate-y-0.5 hover:border-teal-700/25 hover:shadow-md">
                <p className="font-bold text-slate-950">{record.title}</p>
                <p className="mt-1 text-sm text-slate-500">{record.category?.name ?? "未分类"} · {formatMinutes(record.durationMinutes)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

