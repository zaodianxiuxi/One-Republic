"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import { masteryLevels, reviewStatuses } from "@/lib/constants";
import { toDateInputValue } from "@/lib/format";

type Category = { id: string; name: string };
type Tag = { id: string; name: string; color: string };
type RecordOption = { id: string; title: string };
type Card = {
  id: string;
  title: string;
  summary: string | null;
  content: string;
  example: string | null;
  useCase: string | null;
  categoryId: string | null;
  sourceRecordId: string | null;
  masteryLevel: number;
  reviewStatus: string;
  nextReviewAt: Date | string | null;
  category: Category | null;
  sourceRecord: RecordOption | null;
  tags: { tagId: string; tag: Tag }[];
};

export function KnowledgeManager({
  cards,
  categories,
  tags,
  records,
}: {
  cards: Card[];
  categories: Category[];
  tags: Tag[];
  records: RecordOption[];
}) {
  const searchParams = useSearchParams();
  const defaultSourceRecordId = searchParams.get("sourceRecordId") ?? "";

  return (
    <div className="grid gap-5 lg:grid-cols-[430px_1fr]">
      <KnowledgeCardForm categories={categories} tags={tags} records={records} defaultSourceRecordId={defaultSourceRecordId} />
      <section className="space-y-4">
        {cards.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-stone-300 bg-[#fffaf0]/70 p-10 text-center text-slate-500">暂无知识卡片</div>
        ) : cards.map((card) => <KnowledgeCardItem key={card.id} card={card} categories={categories} tags={tags} records={records} />)}
      </section>
    </div>
  );
}

function KnowledgeCardForm({
  categories,
  tags,
  records,
  defaultSourceRecordId = "",
}: {
  categories: Category[];
  tags: Tag[];
  records: RecordOption[];
  defaultSourceRecordId?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");
    setIsSaving(true);
    const form = new FormData(formElement);
    const response = await fetch("/api/knowledge-cards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(readCardPayload(form)),
    });
    const result = await response.json();
    setIsSaving(false);
    if (!response.ok || !result.success) {
      setError(result.error?.message ?? "创建知识卡片失败");
      return;
    }
    formElement.reset();
    router.refresh();
  }

  return (
    <form onSubmit={create} className="space-y-4 rounded-[2rem] border border-stone-200 bg-[#fffaf0]/90 p-5 shadow-sm">
      <h3 className="text-lg font-black text-slate-950">新增知识卡片</h3>
      <p className="text-sm leading-6 text-slate-500">把学习记录中的概念、方法、问题经验沉淀成可复习的知识资产。</p>
      {error ? <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div> : null}
      <input name="title" className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" placeholder="知识点标题" />
      <textarea name="summary" rows={2} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" placeholder="简短摘要，可选" />
      <textarea name="content" rows={7} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" placeholder="我的理解 / 核心内容" />
      <div className="grid gap-3 md:grid-cols-2">
        <SelectCategory categories={categories} />
        <SelectSourceRecord records={records} defaultValue={defaultSourceRecordId} />
        <select name="masteryLevel" defaultValue="1" className="rounded-2xl border border-stone-200 bg-white px-4 py-3">
          {masteryLevels.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
        <select name="reviewStatus" defaultValue="NOT_REVIEWED" className="rounded-2xl border border-stone-200 bg-white px-4 py-3">
          {reviewStatuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
      </div>
      <textarea name="example" rows={3} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" placeholder="示例，可选" />
      <textarea name="useCase" rows={3} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" placeholder="使用场景，可选" />
      <label className="block space-y-2">
        <span className="text-sm font-bold text-slate-700">下次复习日期</span>
        <input name="nextReviewAt" type="date" className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" />
      </label>
      <TagCheckboxes tags={tags} />
      <button disabled={isSaving} className="rounded-full bg-teal-800 px-5 py-3 text-sm font-black text-white hover:bg-teal-950 disabled:opacity-60">
        {isSaving ? "保存中..." : "创建知识卡片"}
      </button>
    </form>
  );
}

function KnowledgeCardItem({ card, categories, tags, records }: { card: Card; categories: Category[]; tags: Tag[]; records: RecordOption[] }) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState("");
  const selectedTagIds = useMemo(() => new Set(card.tags.map((item) => item.tagId)), [card.tags]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");
    const form = new FormData(formElement);
    const response = await fetch(`/api/knowledge-cards/${card.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(readCardPayload(form)),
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
    if (!confirm("确定删除这张知识卡片吗？")) return;
    await fetch(`/api/knowledge-cards/${card.id}`, { method: "DELETE" });
    router.refresh();
  }

  if (isEditing) {
    return (
      <form onSubmit={save} className="space-y-3 rounded-[2rem] border border-stone-200 bg-[#fffaf0]/90 p-5 shadow-sm">
        <input name="title" defaultValue={card.title} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" />
        <textarea name="summary" defaultValue={card.summary ?? ""} rows={2} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" />
        <textarea name="content" defaultValue={card.content} rows={6} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" />
        <div className="grid gap-3 md:grid-cols-2">
          <SelectCategory categories={categories} defaultValue={card.categoryId ?? ""} />
          <SelectSourceRecord records={records} defaultValue={card.sourceRecordId ?? ""} />
          <select name="masteryLevel" defaultValue={card.masteryLevel} className="rounded-2xl border border-stone-200 bg-white px-4 py-3">
            {masteryLevels.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
          <select name="reviewStatus" defaultValue={card.reviewStatus} className="rounded-2xl border border-stone-200 bg-white px-4 py-3">
            {reviewStatuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </div>
        <textarea name="example" defaultValue={card.example ?? ""} rows={3} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" />
        <textarea name="useCase" defaultValue={card.useCase ?? ""} rows={3} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" />
        <input name="nextReviewAt" type="date" defaultValue={card.nextReviewAt ? toDateInputValue(card.nextReviewAt) : ""} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" />
        <TagCheckboxes tags={tags} selectedTagIds={selectedTagIds} />
        {error ? <p className="text-sm font-bold text-red-700">{error}</p> : null}
        <div className="flex gap-3">
          <button className="text-sm font-black text-teal-800">保存</button>
          <button type="button" onClick={() => setIsEditing(false)} className="text-sm font-bold text-slate-500">取消</button>
        </div>
      </form>
    );
  }

  const masteryLabel = masteryLevels.find((item) => item.value === card.masteryLevel)?.label ?? `${card.masteryLevel}`;
  const reviewLabel = reviewStatuses.find((item) => item.value === card.reviewStatus)?.label ?? card.reviewStatus;

  return (
    <article className="rounded-[2rem] border border-stone-200 bg-[#fffaf0]/90 p-5 shadow-sm">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
        <div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">{card.category?.name ?? "未分类"}</span>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600">{masteryLabel}</span>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600">{reviewLabel}</span>
          </div>
          <h3 className="mt-3 text-xl font-black text-slate-950">{card.title}</h3>
          {card.summary ? <p className="mt-2 text-sm leading-6 text-slate-600">{card.summary}</p> : null}
        </div>
        <div className="flex gap-3">
          <button onClick={() => setIsEditing(true)} className="text-sm font-bold text-teal-800">编辑</button>
          <button onClick={remove} className="text-sm font-bold text-red-700">删除</button>
        </div>
      </div>
      <div className="mt-4 whitespace-pre-wrap rounded-2xl bg-white p-4 text-sm leading-7 text-slate-600">{card.content}</div>
      {card.example ? <InfoBlock title="示例" content={card.example} /> : null}
      {card.useCase ? <InfoBlock title="使用场景" content={card.useCase} /> : null}
      <div className="mt-4 flex flex-wrap gap-2">
        {card.tags.map(({ tag }) => <span key={tag.id} className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600">#{tag.name}</span>)}
      </div>
      <p className="mt-4 text-xs font-semibold text-slate-400">
        来源：{card.sourceRecord?.title ?? "手动创建"} · 下次复习：{card.nextReviewAt ? toDateInputValue(card.nextReviewAt) : "未设置"}
      </p>
    </article>
  );
}

function readCardPayload(form: FormData) {
  return {
    title: String(form.get("title") ?? ""),
    summary: String(form.get("summary") ?? ""),
    content: String(form.get("content") ?? ""),
    example: String(form.get("example") ?? ""),
    useCase: String(form.get("useCase") ?? ""),
    categoryId: String(form.get("categoryId") ?? ""),
    sourceRecordId: String(form.get("sourceRecordId") ?? ""),
    masteryLevel: Number(form.get("masteryLevel") ?? 1),
    reviewStatus: String(form.get("reviewStatus") ?? "NOT_REVIEWED"),
    nextReviewAt: String(form.get("nextReviewAt") ?? ""),
    tagIds: form.getAll("tagIds").map(String),
  };
}

function SelectCategory({ categories, defaultValue = "" }: { categories: Category[]; defaultValue?: string }) {
  return (
    <select name="categoryId" defaultValue={defaultValue} className="rounded-2xl border border-stone-200 bg-white px-4 py-3">
      <option value="">未分类</option>
      {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select>
  );
}

function SelectSourceRecord({ records, defaultValue = "" }: { records: RecordOption[]; defaultValue?: string }) {
  return (
    <select name="sourceRecordId" defaultValue={defaultValue} className="rounded-2xl border border-stone-200 bg-white px-4 py-3">
      <option value="">无来源记录</option>
      {records.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
    </select>
  );
}

function TagCheckboxes({ tags, selectedTagIds = new Set<string>() }: { tags: Tag[]; selectedTagIds?: Set<string> }) {
  return (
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
  );
}

function InfoBlock({ title, content }: { title: string; content: string }) {
  return (
    <section className="mt-4 rounded-2xl bg-white p-4">
      <h4 className="text-sm font-black text-slate-950">{title}</h4>
      <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">{content}</p>
    </section>
  );
}
