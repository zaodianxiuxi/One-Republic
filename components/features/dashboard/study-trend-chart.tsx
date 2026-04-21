"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type TrendItem = { date: string; durationMinutes: number; recordCount: number };

export function StudyTrendChart({ data }: { data: TrendItem[] }) {
  return (
    <div className="h-72 rounded-[2rem] border border-white/70 bg-[#fffaf0]/88 p-5 shadow-[0_16px_38px_rgba(51,44,31,0.08)] backdrop-blur transition hover:-translate-y-1 hover:border-teal-800/25 hover:bg-white/80 hover:shadow-[0_22px_55px_rgba(51,44,31,0.14)]">
      <div className="mb-4">
        <h3 className="text-lg font-black text-slate-950">最近 7 天趋势</h3>
        <p className="text-sm text-slate-500">按学习时长统计</p>
      </div>
      <ResponsiveContainer width="100%" height="75%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2d4bf" vertical={false} />
          <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
          <Tooltip
            cursor={{ fill: "rgba(15, 118, 110, 0.08)" }}
            contentStyle={{
              border: "1px solid rgba(15, 118, 110, 0.18)",
              borderRadius: 18,
              boxShadow: "0 18px 40px rgba(15, 23, 42, 0.12)",
            }}
          />
          <Bar dataKey="durationMinutes" fill="#0f766e" radius={[10, 10, 0, 0]} name="分钟" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
