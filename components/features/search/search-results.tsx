import Link from "next/link";
import { GlobalSearchResult } from "@/services/search.service";
import { formatMinutes, toDateInputValue } from "@/lib/format";

const searchTypes = [
  { value: "all", label: "全部" },
  { value: "records", label: "学习记录" },
  { value: "goals", label: "目标" },
  { value: "tasks", label: "任务" },
  { value: "reviews", label: "复盘" },
  { value: "knowledge", label: "知识卡片" },
];

const reviewTypeLabel: Record<string, string> = {
  DAILY_SUMMARY: "日复盘",
  WEEKLY_REVIEW: "周复盘",
  MONTHLY_REVIEW: "月复盘",
  NEXT_STEP_SUGGESTION: "下一步计划",
  RECORD_SUMMARY: "记录总结",
};

export function SearchResults({ result }: { result: GlobalSearchResult }) {
  return (
    <div className="space-y-5">
      <form className="grid gap-3 rounded-[2rem] border border-stone-200 bg-[#fffaf0]/90 p-4 shadow-sm md:grid-cols-[1fr_180px_auto]">
        <input
          name="q"
          defaultValue={result.query}
          className="rounded-2xl border border-stone-200 bg-white px-4 py-3"
          placeholder="搜索学习记录、问题、任务、复盘、知识卡片"
        />
        <select name="type" defaultValue={result.type} className="rounded-2xl border border-stone-200 bg-white px-4 py-3">
          {searchTypes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
        <button className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white">搜索</button>
      </form>

      {!result.query ? (
        <EmptyState text="输入关键词开始搜索。建议搜索具体主题、问题、技术名词或目标关键词。" />
      ) : result.total === 0 ? (
        <EmptyState text={`没有找到与“${result.query}”相关的内容。`} />
      ) : (
        <div className="space-y-5">
          <p className="px-2 text-sm font-semibold text-slate-500">共找到 {result.total} 条结果</p>
          <Section title="学习记录" count={result.records.length} visible={result.records.length > 0}>
            {result.records.map((record) => (
              <ResultCard key={record.id} href={`/records/${record.id}`} label={record.category?.name ?? "未分类"} title={record.title}>
                <p>{record.content}</p>
                <p className="mt-2 text-xs font-semibold text-slate-400">{toDateInputValue(record.learnedAt)} · {formatMinutes(record.durationMinutes)}</p>
              </ResultCard>
            ))}
          </Section>

          <Section title="学习目标" count={result.goals.length} visible={result.goals.length > 0}>
            {result.goals.map((goal) => (
              <ResultCard key={goal.id} href="/goals" label={goal.category?.name ?? "未分类"} title={goal.title}>
                <p>{goal.description || "无描述"}</p>
                <p className="mt-2 text-xs font-semibold text-slate-400">进度 {goal.progress}% · 任务 {goal._count.tasks} · 记录 {goal._count.records}</p>
              </ResultCard>
            ))}
          </Section>

          <Section title="学习任务" count={result.tasks.length} visible={result.tasks.length > 0}>
            {result.tasks.map((task) => (
              <ResultCard key={task.id} href="/goals" label={task.status} title={task.title}>
                <p>{task.description || "无描述"}</p>
                <p className="mt-2 text-xs font-semibold text-slate-400">所属目标：{task.goal?.title ?? "未关联"}</p>
              </ResultCard>
            ))}
          </Section>

          <Section title="复盘" count={result.reviews.length} visible={result.reviews.length > 0}>
            {result.reviews.map((review) => (
              <ResultCard key={review.id} href="/reviews" label={reviewTypeLabel[review.type] ?? review.type} title={review.title}>
                <p>{review.content}</p>
                <p className="mt-2 text-xs font-semibold text-slate-400">创建于 {toDateInputValue(review.createdAt)}</p>
              </ResultCard>
            ))}
          </Section>

          <Section title="知识卡片" count={result.knowledgeCards.length} visible={result.knowledgeCards.length > 0}>
            {result.knowledgeCards.map((card) => (
              <ResultCard key={card.id} href="/knowledge" label={card.category?.name ?? "未分类"} title={card.title}>
                <p>{card.summary || card.content}</p>
                <p className="mt-2 text-xs font-semibold text-slate-400">来源：{card.sourceRecord?.title ?? "手动创建"}</p>
              </ResultCard>
            ))}
          </Section>
        </div>
      )}
    </div>
  );
}

function Section({ title, count, visible, children }: { title: string; count: number; visible: boolean; children: React.ReactNode }) {
  if (!visible) return null;
  return (
    <section className="rounded-[2rem] border border-stone-200 bg-[#fffaf0]/90 p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-black text-slate-950">{title}</h3>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-500">{count}</span>
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function ResultCard({ href, label, title, children }: { href: string; label: string; title: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="block rounded-2xl bg-white p-4 transition hover:bg-teal-50">
      <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-black text-stone-600">{label}</span>
      <h4 className="mt-3 text-base font-black text-slate-950">{title}</h4>
      <div className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{children}</div>
    </Link>
  );
}

function EmptyState({ text }: { text: string }) {
  return <div className="rounded-[2rem] border border-dashed border-stone-300 bg-[#fffaf0]/70 p-10 text-center text-slate-500">{text}</div>;
}
