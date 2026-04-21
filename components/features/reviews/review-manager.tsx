"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { toDateInputValue } from "@/lib/format";

type Review = {
  id: string;
  type: string;
  title: string;
  content: string;
  periodStart: Date | string | null;
  periodEnd: Date | string | null;
  createdAt: Date | string;
};

const reviewTypes = [
  { value: "DAILY_SUMMARY", label: "日复盘" },
  { value: "WEEKLY_REVIEW", label: "周复盘" },
  { value: "MONTHLY_REVIEW", label: "月复盘" },
  { value: "NEXT_STEP_SUGGESTION", label: "下一步计划" },
] as const;

const typeTone: Record<string, string> = {
  DAILY_SUMMARY: "bg-blue-50 text-blue-700",
  WEEKLY_REVIEW: "bg-teal-50 text-teal-800",
  MONTHLY_REVIEW: "bg-orange-50 text-orange-700",
  NEXT_STEP_SUGGESTION: "bg-purple-50 text-purple-700",
};

export function ReviewManager({ reviews }: { reviews: Review[] }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[420px_1fr]">
      <div className="space-y-5">
        <WeeklyAiReviewForm />
        <ReviewForm />
      </div>
      <section className="space-y-4">
        {reviews.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-stone-300 bg-[#fffaf0]/70 p-10 text-center text-slate-500">暂无复盘记录</div>
        ) : reviews.map((review) => <ReviewCard key={review.id} review={review} />)}
      </section>
    </div>
  );
}

function WeeklyAiReviewForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setIsGenerating(true);
    const response = await fetch("/api/ai/weekly-review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        periodStart: String(form.get("periodStart") ?? ""),
        periodEnd: String(form.get("periodEnd") ?? ""),
      }),
    });
    const result = await response.json();
    setIsGenerating(false);

    if (!response.ok || !result.success) {
      setError(result.error?.message ?? "AI 周复盘生成失败");
      return;
    }

    router.refresh();
  }

  return (
    <form onSubmit={generate} className="space-y-4 rounded-[2rem] border border-teal-200 bg-teal-50/80 p-5 shadow-sm">
      <h3 className="text-lg font-black text-slate-950">AI 周复盘草稿</h3>
      <p className="text-sm leading-6 text-slate-600">基于指定时间范围内的学习记录、任务和目标生成周复盘草稿。</p>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-bold text-slate-700">开始日期</span>
          <input name="periodStart" type="date" className="w-full rounded-2xl border border-teal-100 bg-white px-4 py-3" />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-bold text-slate-700">结束日期</span>
          <input name="periodEnd" type="date" className="w-full rounded-2xl border border-teal-100 bg-white px-4 py-3" />
        </label>
      </div>
      {error ? <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div> : null}
      <button disabled={isGenerating} className="rounded-full bg-teal-800 px-5 py-3 text-sm font-black text-white hover:bg-teal-950 disabled:opacity-60">
        {isGenerating ? "生成中..." : "生成 AI 周复盘"}
      </button>
    </form>
  );
}

function ReviewForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");
    setIsSaving(true);
    const form = new FormData(formElement);
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: String(form.get("type") ?? "WEEKLY_REVIEW"),
        title: String(form.get("title") ?? ""),
        content: String(form.get("content") ?? ""),
        periodStart: String(form.get("periodStart") ?? ""),
        periodEnd: String(form.get("periodEnd") ?? ""),
        sourceType: "MANUAL_REVIEW",
      }),
    });
    const result = await response.json();
    setIsSaving(false);
    if (!response.ok || !result.success) {
      setError(result.error?.message ?? "创建复盘失败");
      return;
    }
    formElement.reset();
    router.refresh();
  }

  return (
    <form onSubmit={create} className="space-y-4 rounded-[2rem] border border-stone-200 bg-[#fffaf0]/90 p-5 shadow-sm">
      <h3 className="text-lg font-black text-slate-950">新增复盘</h3>
      <p className="text-sm leading-6 text-slate-500">先手动沉淀复盘内容。后续 AI 生成的日/周/月总结会复用这个入口。</p>
      {error ? <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div> : null}
      <select name="type" defaultValue="WEEKLY_REVIEW" className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3">
        {reviewTypes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
      </select>
      <input name="title" className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" placeholder="例如：本周 AI 项目开发复盘" />
      <div className="grid gap-3 md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-bold text-slate-700">开始日期</span>
          <input name="periodStart" type="date" className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" />
        </label>
        <label className="space-y-2">
          <span className="text-sm font-bold text-slate-700">结束日期</span>
          <input name="periodEnd" type="date" className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" />
        </label>
      </div>
      <textarea name="content" rows={12} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" placeholder="建议包括：本阶段学了什么、完成了什么、遇到的问题、解决方式、收获、下一步计划。" />
      <button disabled={isSaving} className="rounded-full bg-teal-800 px-5 py-3 text-sm font-black text-white hover:bg-teal-950 disabled:opacity-60">
        {isSaving ? "保存中..." : "保存复盘"}
      </button>
    </form>
  );
}

function ReviewCard({ review }: { review: Review }) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");
    const form = new FormData(formElement);
    const response = await fetch(`/api/reviews/${review.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: String(form.get("type") ?? "WEEKLY_REVIEW"),
        title: String(form.get("title") ?? ""),
        content: String(form.get("content") ?? ""),
        periodStart: String(form.get("periodStart") ?? ""),
        periodEnd: String(form.get("periodEnd") ?? ""),
        sourceType: "MANUAL_REVIEW",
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
    if (!confirm("确定删除这条复盘吗？")) return;
    await fetch(`/api/reviews/${review.id}`, { method: "DELETE" });
    router.refresh();
  }

  if (isEditing) {
    return (
      <form onSubmit={save} className="space-y-3 rounded-[2rem] border border-stone-200 bg-[#fffaf0]/90 p-5 shadow-sm">
        <select name="type" defaultValue={review.type} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3">
          {reviewTypes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
        <input name="title" defaultValue={review.title} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" />
        <div className="grid gap-3 md:grid-cols-2">
          <input name="periodStart" type="date" defaultValue={review.periodStart ? toDateInputValue(review.periodStart) : ""} className="rounded-2xl border border-stone-200 bg-white px-4 py-3" />
          <input name="periodEnd" type="date" defaultValue={review.periodEnd ? toDateInputValue(review.periodEnd) : ""} className="rounded-2xl border border-stone-200 bg-white px-4 py-3" />
        </div>
        <textarea name="content" defaultValue={review.content} rows={10} className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3" />
        {error ? <p className="text-sm font-bold text-red-700">{error}</p> : null}
        <div className="flex gap-3">
          <button className="text-sm font-black text-teal-800">保存</button>
          <button type="button" onClick={() => setIsEditing(false)} className="text-sm font-bold text-slate-500">取消</button>
        </div>
      </form>
    );
  }

  const typeLabel = reviewTypes.find((item) => item.value === review.type)?.label ?? review.type;

  return (
    <article className="rounded-[2rem] border border-stone-200 bg-[#fffaf0]/90 p-5 shadow-sm">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
        <div>
          <div className="flex flex-wrap gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-black ${typeTone[review.type] ?? "bg-slate-100 text-slate-700"}`}>{typeLabel}</span>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-500">
              {review.periodStart ? toDateInputValue(review.periodStart) : "未设开始"} 至 {review.periodEnd ? toDateInputValue(review.periodEnd) : "未设结束"}
            </span>
          </div>
          <h3 className="mt-3 text-xl font-black text-slate-950">{review.title}</h3>
          <p className="mt-2 text-xs font-semibold text-slate-400">创建于 {toDateInputValue(review.createdAt)}</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setIsEditing(true)} className="text-sm font-bold text-teal-800">编辑</button>
          <button onClick={remove} className="text-sm font-bold text-red-700">删除</button>
        </div>
      </div>
      <MarkdownContent content={review.content} />
    </article>
  );
}

function MarkdownContent({ content }: { content: string }) {
  const blocks = parseMarkdownBlocks(content);

  return (
    <div className="mt-4 space-y-3 rounded-2xl bg-white p-5 text-sm leading-7 text-slate-700">
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          return <MarkdownHeading key={index} level={block.level} text={block.text} />;
        }

        if (block.type === "list") {
          return (
            <ul key={index} className="ml-5 list-disc space-y-1">
              {block.items.map((item, itemIndex) => <li key={itemIndex}>{renderInlineMarkdown(item)}</li>)}
            </ul>
          );
        }

        if (block.type === "ordered-list") {
          return (
            <ol key={index} className="ml-5 list-decimal space-y-1">
              {block.items.map((item, itemIndex) => <li key={itemIndex}>{renderInlineMarkdown(item)}</li>)}
            </ol>
          );
        }

        if (block.type === "quote") {
          return <blockquote key={index} className="border-l-4 border-teal-700 bg-teal-50 px-4 py-2 text-slate-600">{renderInlineMarkdown(block.text)}</blockquote>;
        }

        if (block.type === "code") {
          return <pre key={index} className="overflow-x-auto rounded-2xl bg-slate-950 p-4 text-xs leading-6 text-slate-100"><code>{block.text}</code></pre>;
        }

        return <p key={index}>{renderInlineMarkdown(block.text)}</p>;
      })}
    </div>
  );
}

function MarkdownHeading({ level, text }: { level: number; text: string }) {
  const className = "mt-4 font-black text-slate-950 first:mt-0";

  if (level === 1) {
    return <h1 className={`${className} text-xl`}>{renderInlineMarkdown(text)}</h1>;
  }

  if (level === 2) {
    return <h2 className={`${className} text-lg`}>{renderInlineMarkdown(text)}</h2>;
  }

  return <h3 className={`${className} text-base`}>{renderInlineMarkdown(text)}</h3>;
}

type MarkdownBlock =
  | { type: "heading"; level: number; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "ordered-list"; items: string[] }
  | { type: "quote"; text: string }
  | { type: "code"; text: string };

function parseMarkdownBlocks(content: string): MarkdownBlock[] {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];
  let orderedList: string[] = [];
  let code: string[] = [];
  let inCode = false;

  function flushParagraph() {
    if (paragraph.length > 0) {
      blocks.push({ type: "paragraph", text: paragraph.join("\n") });
      paragraph = [];
    }
  }

  function flushList() {
    if (list.length > 0) {
      blocks.push({ type: "list", items: list });
      list = [];
    }
    if (orderedList.length > 0) {
      blocks.push({ type: "ordered-list", items: orderedList });
      orderedList = [];
    }
  }

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      flushParagraph();
      flushList();
      if (inCode) {
        blocks.push({ type: "code", text: code.join("\n") });
        code = [];
        inCode = false;
      } else {
        inCode = true;
      }
      continue;
    }

    if (inCode) {
      code.push(line);
      continue;
    }

    if (!line.trim()) {
      flushParagraph();
      flushList();
      continue;
    }

    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      flushList();
      blocks.push({ type: "heading", level: headingMatch[1].length, text: headingMatch[2] });
      continue;
    }

    const unorderedMatch = line.match(/^\s*[-*]\s+(.+)$/);
    if (unorderedMatch) {
      flushParagraph();
      if (orderedList.length > 0) {
        blocks.push({ type: "ordered-list", items: orderedList });
        orderedList = [];
      }
      list.push(unorderedMatch[1]);
      continue;
    }

    const orderedMatch = line.match(/^\s*\d+[.)]\s+(.+)$/);
    if (orderedMatch) {
      flushParagraph();
      if (list.length > 0) {
        blocks.push({ type: "list", items: list });
        list = [];
      }
      orderedList.push(orderedMatch[1]);
      continue;
    }

    const quoteMatch = line.match(/^\s*>\s+(.+)$/);
    if (quoteMatch) {
      flushParagraph();
      flushList();
      blocks.push({ type: "quote", text: quoteMatch[1] });
      continue;
    }

    flushList();
    paragraph.push(line);
  }

  if (inCode && code.length > 0) blocks.push({ type: "code", text: code.join("\n") });
  flushParagraph();
  flushList();

  return blocks.length > 0 ? blocks : [{ type: "paragraph", text: content }];
}

function renderInlineMarkdown(text: string) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter(Boolean);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index} className="font-black text-slate-950">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={index} className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-bold text-slate-800">{part.slice(1, -1)}</code>;
    }
    return <span key={index}>{part}</span>;
  });
}
