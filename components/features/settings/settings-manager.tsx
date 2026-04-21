"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type Category = {
  id: string;
  name: string;
  description: string | null;
  color: string;
  sortOrder: number;
  _count?: { records: number; goals: number; knowledgeCards: number };
};

type Tag = {
  id: string;
  name: string;
  color: string;
  _count?: { recordTags: number; cardTags: number };
};

export function SettingsManager({ categories, tags }: { categories: Category[]; tags: Tag[] }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <CategoryPanel categories={categories} />
      <TagPanel tags={tags} />
    </div>
  );
}

function CategoryPanel({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");
    const form = new FormData(formElement);
    const response = await fetch("/api/study-categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: String(form.get("name") ?? ""),
        description: String(form.get("description") ?? ""),
        color: String(form.get("color") ?? "#2563eb"),
        sortOrder: Number(form.get("sortOrder") ?? 0),
      }),
    });
    const result = await response.json();
    if (!response.ok || !result.success) {
      setError(result.error?.message ?? "创建失败");
      return;
    }
    formElement.reset();
    router.refresh();
  }

  return (
    <section className="rounded-[2rem] border border-stone-200 bg-[#fffaf0]/90 p-5 shadow-sm">
      <h3 className="text-xl font-black text-slate-950">学习分类</h3>
      <p className="mt-1 text-sm text-slate-500">用于记录筛选、统计和目标分类。</p>
      <form onSubmit={create} className="mt-5 grid gap-3 md:grid-cols-[1fr_96px_96px]">
        <input name="name" className="rounded-2xl border border-stone-200 bg-white px-4 py-3" placeholder="分类名称" />
        <input name="color" type="color" defaultValue="#2563eb" className="h-12 rounded-2xl border border-stone-200 bg-white px-2" />
        <input name="sortOrder" type="number" defaultValue="0" className="rounded-2xl border border-stone-200 bg-white px-4 py-3" />
        <input name="description" className="rounded-2xl border border-stone-200 bg-white px-4 py-3 md:col-span-2" placeholder="描述，可选" />
        <button className="rounded-2xl bg-teal-800 px-4 py-3 text-sm font-black text-white hover:bg-teal-950">新增</button>
      </form>
      {error ? <p className="mt-3 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</p> : null}
      <div className="mt-5 space-y-3">
        {categories.map((category) => <CategoryRow key={category.id} category={category} />)}
      </div>
    </section>
  );
}

function CategoryRow({ category }: { category: Category }) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");
    const form = new FormData(formElement);
    const response = await fetch(`/api/study-categories/${category.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: String(form.get("name") ?? ""),
        description: String(form.get("description") ?? ""),
        color: String(form.get("color") ?? "#2563eb"),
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
    if (!confirm("删除分类后，关联记录会变为未分类。确定删除？")) return;
    await fetch(`/api/study-categories/${category.id}`, { method: "DELETE" });
    router.refresh();
  }

  if (isEditing) {
    return (
      <form onSubmit={save} className="rounded-2xl bg-white p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_90px_90px]">
          <input name="name" defaultValue={category.name} className="rounded-xl border border-stone-200 px-3 py-2" />
          <input name="color" type="color" defaultValue={category.color} className="h-10 rounded-xl border border-stone-200 px-2" />
          <input name="sortOrder" type="number" defaultValue={category.sortOrder} className="rounded-xl border border-stone-200 px-3 py-2" />
          <input name="description" defaultValue={category.description ?? ""} className="rounded-xl border border-stone-200 px-3 py-2 md:col-span-3" />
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
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: category.color }} />
            <p className="font-black text-slate-950">{category.name}</p>
          </div>
          {category.description ? <p className="mt-1 text-sm text-slate-500">{category.description}</p> : null}
          <p className="mt-2 text-xs font-semibold text-slate-400">记录 {category._count?.records ?? 0} · 目标 {category._count?.goals ?? 0}</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setIsEditing(true)} className="text-sm font-bold text-teal-800">编辑</button>
          <button onClick={remove} className="text-sm font-bold text-red-700">删除</button>
        </div>
      </div>
    </div>
  );
}

function TagPanel({ tags }: { tags: Tag[] }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");
    const form = new FormData(formElement);
    const response = await fetch("/api/tags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: String(form.get("name") ?? ""), color: String(form.get("color") ?? "#64748b") }),
    });
    const result = await response.json();
    if (!response.ok || !result.success) {
      setError(result.error?.message ?? "创建失败");
      return;
    }
    formElement.reset();
    router.refresh();
  }

  return (
    <section className="rounded-[2rem] border border-stone-200 bg-[#fffaf0]/90 p-5 shadow-sm">
      <h3 className="text-xl font-black text-slate-950">标签</h3>
      <p className="mt-1 text-sm text-slate-500">用于细粒度标记主题、问题和知识点。</p>
      <form onSubmit={create} className="mt-5 grid gap-3 md:grid-cols-[1fr_96px_auto]">
        <input name="name" className="rounded-2xl border border-stone-200 bg-white px-4 py-3" placeholder="标签名称" />
        <input name="color" type="color" defaultValue="#64748b" className="h-12 rounded-2xl border border-stone-200 bg-white px-2" />
        <button className="rounded-2xl bg-teal-800 px-4 py-3 text-sm font-black text-white hover:bg-teal-950">新增</button>
      </form>
      {error ? <p className="mt-3 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</p> : null}
      <div className="mt-5 flex flex-wrap gap-3">
        {tags.map((tag) => <TagPill key={tag.id} tag={tag} />)}
      </div>
    </section>
  );
}

function TagPill({ tag }: { tag: Tag }) {
  const router = useRouter();

  async function remove() {
    if (!confirm("删除标签会移除它与记录的关联。确定删除？")) return;
    await fetch(`/api/tags/${tag.id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm">
      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: tag.color }} />
      <span className="text-sm font-black text-slate-800">#{tag.name}</span>
      <span className="text-xs font-semibold text-slate-400">{tag._count?.recordTags ?? 0}</span>
      <button onClick={remove} className="text-xs font-black text-red-700">删除</button>
    </div>
  );
}
