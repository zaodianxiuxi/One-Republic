"use client";

import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AnalyticsSummary } from "@/services/analytics.service";
import { formatMinutes } from "@/lib/format";

const COLORS = ["#0f766e", "#2563eb", "#f97316", "#7c3aed", "#dc2626", "#64748b", "#16a34a"];

const taskStatusLabel: Record<string, string> = {
  TODO: "待办",
  IN_PROGRESS: "进行中",
  DONE: "已完成",
  DELAYED: "已延期",
  PAUSED: "已暂停",
};

const goalStatusLabel: Record<string, string> = {
  NOT_STARTED: "未开始",
  IN_PROGRESS: "进行中",
  COMPLETED: "已完成",
  PAUSED: "已暂停",
  CANCELLED: "已取消",
};

const knowledgeStatusLabel: Record<string, string> = {
  NOT_REVIEWED: "未复习",
  REVIEWING: "复习中",
  MASTERED: "已掌握",
};

export function AnalyticsDashboard({ data }: { data: AnalyticsSummary }) {
  const taskStatusData = data.taskStatusDistribution.map((item) => ({ ...item, label: taskStatusLabel[item.status] ?? item.status }));
  const goalStatusData = data.goalStatusDistribution.map((item) => ({ ...item, label: goalStatusLabel[item.status] ?? item.status }));
  const knowledgeStatusData = data.knowledgeStatusDistribution.map((item) => ({ ...item, label: knowledgeStatusLabel[item.status] ?? item.status }));

  return (
    <div className="space-y-5">
      <section className="grid gap-4 md:grid-cols-4">
        <MetricCard label="累计学习" value={formatMinutes(data.overview.totalMinutes)} />
        <MetricCard label="学习记录" value={`${data.overview.totalRecords} 条`} />
        <MetricCard label="平均每次" value={formatMinutes(data.overview.averageMinutes)} />
        <MetricCard label="学习天数" value={`${data.overview.activeDays} 天`} />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <ChartPanel title="最近 30 天学习趋势" description="按每日学习时长统计">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4d7c5" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={4} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value) => [`${value} 分钟`, "学习时长"]} />
              <Bar dataKey="durationMinutes" fill="#0f766e" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel title="分类学习占比" description="按累计学习时长统计">
          {data.categoryDistribution.length === 0 ? <EmptyChart /> : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={data.categoryDistribution} dataKey="durationMinutes" nameKey="name" outerRadius={105} label>
                  {data.categoryDistribution.map((entry, index) => <Cell key={entry.name} fill={entry.color || COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(value) => [formatMinutes(Number(value)), "学习时长"]} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartPanel>
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <ChartPanel title="掌握度分布" description="按学习记录数量统计">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.masteryDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4d7c5" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="recordCount" fill="#2563eb" radius={[8, 8, 0, 0]} name="记录数" />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel title="学习方式分布" description="按累计学习时长统计">
          {data.methodDistribution.length === 0 ? <EmptyChart /> : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.methodDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4d7c5" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [formatMinutes(Number(value)), "学习时长"]} />
                <Bar dataKey="durationMinutes" fill="#f97316" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartPanel>
      </section>

      <section className="grid gap-5 xl:grid-cols-3">
        <StatusPanel title="任务完成情况" items={taskStatusData} />
        <StatusPanel title="目标状态" items={goalStatusData} extraKey="averageProgress" extraLabel="平均进度" />
        <StatusPanel title="知识卡片复习状态" items={knowledgeStatusData} />
      </section>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[2rem] border border-stone-200 bg-[#fffaf0]/90 p-5 shadow-sm">
      <p className="text-sm font-bold text-slate-500">{label}</p>
      <p className="mt-3 text-2xl font-black text-slate-950">{value}</p>
    </div>
  );
}

function ChartPanel({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[2rem] border border-stone-200 bg-[#fffaf0]/90 p-5 shadow-sm">
      <div className="mb-4">
        <h3 className="text-lg font-black text-slate-950">{title}</h3>
        <p className="text-sm text-slate-500">{description}</p>
      </div>
      {children}
    </div>
  );
}

function StatusPanel({
  title,
  items,
  extraKey,
  extraLabel,
}: {
  title: string;
  items: Array<{ label: string; count: number; [key: string]: string | number }>;
  extraKey?: string;
  extraLabel?: string;
}) {
  return (
    <div className="rounded-[2rem] border border-stone-200 bg-[#fffaf0]/90 p-5 shadow-sm">
      <h3 className="text-lg font-black text-slate-950">{title}</h3>
      <div className="mt-4 space-y-3">
        {items.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-stone-300 p-4 text-center text-sm text-slate-500">暂无数据</p>
        ) : items.map((item, index) => (
          <div key={item.label} className="rounded-2xl bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="font-bold text-slate-800">{item.label}</span>
              </div>
              <span className="text-lg font-black text-slate-950">{item.count}</span>
            </div>
            {extraKey && typeof item[extraKey] === "number" ? (
              <p className="mt-2 text-xs font-semibold text-slate-400">{extraLabel}: {item[extraKey]}%</p>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyChart() {
  return <div className="flex h-[280px] items-center justify-center rounded-2xl border border-dashed border-stone-300 text-sm text-slate-500">暂无数据</div>;
}
