"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { learningMethods, masteryLevels } from "@/lib/constants";
import { toDateInputValue } from "@/lib/format";

type Option = { id: string; name?: string; title?: string };
type InitialRecord = {
  id: string;
  title: string;
  content: string;
  learnedAt: string | Date;
  durationMinutes: number;
  categoryId?: string | null;
  goalId?: string | null;
  taskId?: string | null;
  learningMethod: string;
  masteryLevel: number;
  status: string;
  problems?: string | null;
  solutions?: string | null;
  takeaways?: string | null;
  nextPlan?: string | null;
  tags?: { tagId: string }[];
};

export function StudyRecordForm({
  categories,
  tags,
  goals,
  tasks,
  initialRecord,
}: {
  categories: Option[];
  tags: Option[];
  goals: Option[];
  tasks: Option[];
  initialRecord?: InitialRecord;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const selectedTagIds = new Set(initialRecord?.tags?.map((item) => item.tagId) ?? []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSaving(true);

    const form = new FormData(event.currentTarget);
    const tagIds = form.getAll("tagIds").map(String);
    const payload = {
      title: String(form.get("title") ?? ""),
      content: String(form.get("content") ?? ""),
      learnedAt: String(form.get("learnedAt") ?? ""),
      durationMinutes: Number(form.get("durationMinutes") ?? 0),
      categoryId: String(form.get("categoryId") ?? ""),
      goalId: String(form.get("goalId") ?? ""),
      taskId: String(form.get("taskId") ?? ""),
      learningMethod: String(form.get("learningMethod") ?? "OTHER"),
      masteryLevel: Number(form.get("masteryLevel") ?? 1),
      status: String(form.get("status") ?? "COMPLETED"),
      problems: String(form.get("problems") ?? ""),
      solutions: String(form.get("solutions") ?? ""),
      takeaways: String(form.get("takeaways") ?? ""),
      nextPlan: String(form.get("nextPlan") ?? ""),
      tagIds,
    };

    const response = await fetch(initialRecord ? `/api/study-records/${initialRecord.id}` : "/api/study-records", {
      method: initialRecord ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    setIsSaving(false);

    if (!response.ok || !result.success) {
      setError(result.error?.message ?? "保存失败");
      return;
    }

    router.push("/records");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-[2rem] border border-stone-200 bg-[#fffaf0]/90 p-6 shadow-sm">
      {error ? <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2 md:col-span-2">
          <span className="text-sm font-bold text-slate-700">学习标题</span>
          <input name="title" defaultValue={initialRecord?.title ?? ""} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" placeholder="例如：完成 Prisma 数据模型设计" />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-bold text-slate-700">学习日期</span>
          <input name="learnedAt" type="date" defaultValue={initialRecord ? toDateInputValue(initialRecord.learnedAt) : toDateInputValue(new Date())} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-bold text-slate-700">学习时长（分钟）</span>
          <input name="durationMinutes" type="number" min="0" defaultValue={initialRecord?.durationMinutes ?? 60} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-bold text-slate-700">分类</span>
          <select name="categoryId" defaultValue={initialRecord?.categoryId ?? ""} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3">
            <option value="">未分类</option>
            {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label className="space-y-2">
          <span className="text-sm font-bold text-slate-700">学习方式</span>
          <select name="learningMethod" defaultValue={initialRecord?.learningMethod ?? "OTHER"} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3">
            {learningMethods.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        <label className="space-y-2">
          <span className="text-sm font-bold text-slate-700">掌握程度</span>
          <select name="masteryLevel" defaultValue={initialRecord?.masteryLevel ?? 1} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3">
            {masteryLevels.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        <label className="space-y-2">
          <span className="text-sm font-bold text-slate-700">状态</span>
          <select name="status" defaultValue={initialRecord?.status ?? "COMPLETED"} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3">
            <option value="DRAFT">草稿</option>
            <option value="COMPLETED">已完成</option>
            <option value="NEEDS_REVIEW">待复盘</option>
            <option value="REVIEWED">已复盘</option>
            <option value="ARCHIVED">已归档</option>
          </select>
        </label>
        <label className="space-y-2">
          <span className="text-sm font-bold text-slate-700">关联目标</span>
          <select name="goalId" defaultValue={initialRecord?.goalId ?? ""} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3">
            <option value="">不关联</option>
            {goals.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label>
        <label className="space-y-2">
          <span className="text-sm font-bold text-slate-700">关联任务</span>
          <select name="taskId" defaultValue={initialRecord?.taskId ?? ""} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3">
            <option value="">不关联</option>
            {tasks.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label>
      </div>

      <label className="block space-y-2">
        <span className="text-sm font-bold text-slate-700">学习内容</span>
        <textarea name="content" defaultValue={initialRecord?.content ?? ""} rows={6} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" />
      </label>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2"><span className="text-sm font-bold text-slate-700">遇到的问题</span><textarea name="problems" defaultValue={initialRecord?.problems ?? ""} rows={4} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" /></label>
        <label className="space-y-2"><span className="text-sm font-bold text-slate-700">解决方案</span><textarea name="solutions" defaultValue={initialRecord?.solutions ?? ""} rows={4} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" /></label>
        <label className="space-y-2"><span className="text-sm font-bold text-slate-700">学习收获</span><textarea name="takeaways" defaultValue={initialRecord?.takeaways ?? ""} rows={4} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" /></label>
        <label className="space-y-2"><span className="text-sm font-bold text-slate-700">下一步计划</span><textarea name="nextPlan" defaultValue={initialRecord?.nextPlan ?? ""} rows={4} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" /></label>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-bold text-slate-700">标签</legend>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <label key={tag.id} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
              <input name="tagIds" type="checkbox" value={tag.id} defaultChecked={selectedTagIds.has(tag.id)} />
              {tag.name}
            </label>
          ))}
        </div>
      </fieldset>

      <button type="submit" disabled={isSaving} className="rounded-full bg-teal-800 px-6 py-3 text-sm font-black text-white transition hover:bg-teal-950 disabled:cursor-not-allowed disabled:opacity-60">
        {isSaving ? "保存中..." : initialRecord ? "保存修改" : "创建学习记录"}
      </button>
    </form>
  );
}

