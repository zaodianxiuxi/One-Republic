"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { goalTypes } from "@/lib/constants";

type Category = { id: string; name: string };

export function StudyGoalForm({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");
    setIsSaving(true);
    const form = new FormData(formElement);
    const payload = {
      title: String(form.get("title") ?? ""),
      description: String(form.get("description") ?? ""),
      categoryId: String(form.get("categoryId") ?? ""),
      goalType: String(form.get("goalType") ?? "SHORT_TERM"),
      status: String(form.get("status") ?? "IN_PROGRESS"),
      priority: String(form.get("priority") ?? "MEDIUM"),
      progress: Number(form.get("progress") ?? 0),
      startDate: String(form.get("startDate") ?? ""),
      endDate: String(form.get("endDate") ?? ""),
    };
    const response = await fetch("/api/study-goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    setIsSaving(false);
    if (!response.ok || !result.success) {
      setError(result.error?.message ?? "保存失败");
      return;
    }
    formElement.reset();
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-[2rem] border border-stone-200 bg-[#fffaf0]/90 p-5 shadow-sm">
      <h3 className="text-lg font-black text-slate-950">新增学习目标</h3>
      {error ? <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div> : null}
      <input name="title" className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" placeholder="目标标题" />
      <textarea name="description" rows={3} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" placeholder="目标说明" />
      <div className="grid gap-3 md:grid-cols-2">
        <select name="categoryId" className="rounded-2xl border border-stone-200 bg-white px-4 py-3">
          <option value="">未分类</option>
          {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <select name="goalType" className="rounded-2xl border border-stone-200 bg-white px-4 py-3">
          {goalTypes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
        <select name="priority" className="rounded-2xl border border-stone-200 bg-white px-4 py-3">
          <option value="LOW">低优先级</option>
          <option value="MEDIUM">中优先级</option>
          <option value="HIGH">高优先级</option>
        </select>
        <select name="status" className="rounded-2xl border border-stone-200 bg-white px-4 py-3">
          <option value="IN_PROGRESS">进行中</option>
          <option value="NOT_STARTED">未开始</option>
          <option value="COMPLETED">已完成</option>
          <option value="PAUSED">已暂停</option>
          <option value="CANCELLED">已取消</option>
        </select>
        <input name="startDate" type="date" className="rounded-2xl border border-stone-200 bg-white px-4 py-3" />
        <input name="endDate" type="date" className="rounded-2xl border border-stone-200 bg-white px-4 py-3" />
        <input name="progress" type="number" min="0" max="100" defaultValue="0" className="rounded-2xl border border-stone-200 bg-white px-4 py-3" placeholder="进度" />
      </div>
      <button disabled={isSaving} className="rounded-full bg-teal-800 px-5 py-3 text-sm font-black text-white hover:bg-teal-950 disabled:opacity-60">
        {isSaving ? "保存中..." : "创建目标"}
      </button>
    </form>
  );
}
