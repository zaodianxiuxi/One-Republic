"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { priorities, taskStatuses } from "@/lib/constants";
import { formatMinutes, toDateInputValue } from "@/lib/format";

type Task = {
  id: string;
  goalId: string | null;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueDate: Date | string | null;
  estimatedMinutes: number | null;
  actualMinutes: number;
  sortOrder: number;
};

const statusTone: Record<string, string> = {
  TODO: "bg-slate-100 text-slate-700",
  IN_PROGRESS: "bg-blue-50 text-blue-700",
  DONE: "bg-teal-50 text-teal-800",
  DELAYED: "bg-orange-50 text-orange-700",
  PAUSED: "bg-stone-100 text-stone-600",
};

export function GoalTaskManager({ goalId, tasks }: { goalId: string; tasks: Task[] }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  async function createTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");
    const form = new FormData(formElement);
    const response = await fetch("/api/study-tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        goalId,
        title: String(form.get("title") ?? ""),
        description: String(form.get("description") ?? ""),
        status: String(form.get("status") ?? "TODO"),
        priority: String(form.get("priority") ?? "MEDIUM"),
        dueDate: String(form.get("dueDate") ?? ""),
        estimatedMinutes: String(form.get("estimatedMinutes") ?? ""),
        actualMinutes: 0,
        sortOrder: 0,
      }),
    });
    const result = await response.json();
    if (!response.ok || !result.success) {
      setError(result.error?.message ?? "创建任务失败");
      return;
    }
    formElement.reset();
    router.refresh();
  }

  return (
    <div className="mt-5 rounded-2xl bg-white/70 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-black text-slate-950">任务拆解</p>
          <p className="mt-1 text-xs font-semibold text-slate-500">将目标拆成可执行任务，学习记录可关联任务。</p>
        </div>
        <button onClick={() => setIsOpen((value) => !value)} className="rounded-full bg-slate-950 px-4 py-2 text-xs font-black text-white">
          {isOpen ? "收起" : "新增任务"}
        </button>
      </div>

      {isOpen ? (
        <form onSubmit={createTask} className="mt-4 grid gap-3 rounded-2xl border border-stone-200 bg-[#fffaf0] p-4 md:grid-cols-2">
          <input name="title" className="rounded-xl border border-stone-200 bg-white px-3 py-2 md:col-span-2" placeholder="任务标题，例如：完成学习记录详情页" />
          <textarea name="description" className="rounded-xl border border-stone-200 bg-white px-3 py-2 md:col-span-2" rows={2} placeholder="任务说明，可选" />
          <select name="status" defaultValue="TODO" className="rounded-xl border border-stone-200 bg-white px-3 py-2">
            {taskStatuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
          <select name="priority" defaultValue="MEDIUM" className="rounded-xl border border-stone-200 bg-white px-3 py-2">
            {priorities.map((item) => <option key={item.value} value={item.value}>{item.label}优先级</option>)}
          </select>
          <input name="dueDate" type="date" className="rounded-xl border border-stone-200 bg-white px-3 py-2" />
          <input name="estimatedMinutes" type="number" min="0" className="rounded-xl border border-stone-200 bg-white px-3 py-2" placeholder="预计分钟" />
          {error ? <p className="text-sm font-bold text-red-700 md:col-span-2">{error}</p> : null}
          <button className="rounded-xl bg-teal-800 px-4 py-2 text-sm font-black text-white hover:bg-teal-950 md:col-span-2">创建任务</button>
        </form>
      ) : null}

      <div className="mt-4 space-y-3">
        {tasks.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-stone-300 p-4 text-center text-sm text-slate-500">暂无任务</p>
        ) : tasks.map((task) => <TaskRow key={task.id} task={task} />)}
      </div>
    </div>
  );
}

function TaskRow({ task }: { task: Task }) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState("");

  async function updateStatus(status: string) {
    await fetch(`/api/study-tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");
    const form = new FormData(formElement);
    const response = await fetch(`/api/study-tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        goalId: task.goalId ?? "",
        title: String(form.get("title") ?? ""),
        description: String(form.get("description") ?? ""),
        status: String(form.get("status") ?? "TODO"),
        priority: String(form.get("priority") ?? "MEDIUM"),
        dueDate: String(form.get("dueDate") ?? ""),
        estimatedMinutes: String(form.get("estimatedMinutes") ?? ""),
        actualMinutes: Number(form.get("actualMinutes") ?? 0),
        sortOrder: Number(form.get("sortOrder") ?? 0),
      }),
    });
    const result = await response.json();
    if (!response.ok || !result.success) {
      setError(result.error?.message ?? "保存失败");
      return;
    }
    setIsEditing(false);
    router.refresh();
  }

  async function remove() {
    if (!confirm("确定删除这个任务吗？已关联的学习记录会变为未关联任务。")) return;
    await fetch(`/api/study-tasks/${task.id}`, { method: "DELETE" });
    router.refresh();
  }

  if (isEditing) {
    return (
      <form onSubmit={save} className="rounded-2xl border border-stone-200 bg-white p-4">
        <div className="grid gap-3 md:grid-cols-2">
          <input name="title" defaultValue={task.title} className="rounded-xl border border-stone-200 px-3 py-2 md:col-span-2" />
          <textarea name="description" defaultValue={task.description ?? ""} rows={2} className="rounded-xl border border-stone-200 px-3 py-2 md:col-span-2" />
          <select name="status" defaultValue={task.status} className="rounded-xl border border-stone-200 px-3 py-2">
            {taskStatuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
          <select name="priority" defaultValue={task.priority} className="rounded-xl border border-stone-200 px-3 py-2">
            {priorities.map((item) => <option key={item.value} value={item.value}>{item.label}优先级</option>)}
          </select>
          <input name="dueDate" type="date" defaultValue={task.dueDate ? toDateInputValue(task.dueDate) : ""} className="rounded-xl border border-stone-200 px-3 py-2" />
          <input name="estimatedMinutes" type="number" min="0" defaultValue={task.estimatedMinutes ?? ""} className="rounded-xl border border-stone-200 px-3 py-2" placeholder="预计分钟" />
          <input name="actualMinutes" type="number" min="0" defaultValue={task.actualMinutes} className="rounded-xl border border-stone-200 px-3 py-2" placeholder="实际分钟" />
          <input name="sortOrder" type="number" defaultValue={task.sortOrder} className="rounded-xl border border-stone-200 px-3 py-2" placeholder="排序" />
        </div>
        {error ? <p className="mt-2 text-sm font-bold text-red-700">{error}</p> : null}
        <div className="mt-3 flex gap-3">
          <button className="text-sm font-black text-teal-800">保存</button>
          <button type="button" onClick={() => setIsEditing(false)} className="text-sm font-bold text-slate-500">取消</button>
        </div>
      </form>
    );
  }

  return (
    <div className="rounded-2xl bg-white p-4">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-black ${statusTone[task.status] ?? "bg-slate-100 text-slate-700"}`}>
              {taskStatuses.find((item) => item.value === task.status)?.label ?? task.status}
            </span>
            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-bold text-stone-600">
              {priorities.find((item) => item.value === task.priority)?.label ?? task.priority}优先级
            </span>
          </div>
          <p className="mt-2 font-black text-slate-950">{task.title}</p>
          {task.description ? <p className="mt-1 text-sm leading-6 text-slate-500">{task.description}</p> : null}
          <p className="mt-2 text-xs font-semibold text-slate-400">
            {task.dueDate ? `截止 ${toDateInputValue(task.dueDate)} · ` : ""}
            预计 {task.estimatedMinutes ? formatMinutes(task.estimatedMinutes) : "未设置"} · 实际 {formatMinutes(task.actualMinutes)}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <select value={task.status} onChange={(event) => updateStatus(event.target.value)} className="rounded-xl border border-stone-200 bg-white px-2 py-1 text-xs font-bold text-slate-700">
            {taskStatuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
          <button onClick={() => setIsEditing(true)} className="text-sm font-bold text-teal-800">编辑</button>
          <button onClick={remove} className="text-sm font-bold text-red-700">删除</button>
        </div>
      </div>
    </div>
  );
}
