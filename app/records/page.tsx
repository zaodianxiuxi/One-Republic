export const dynamic = "force-dynamic";

import Link from "next/link";
import { PageHeader, PrimaryLink } from "@/components/ui/page-header";
import { DeleteRecordButton } from "@/components/features/records/delete-record-button";
import { listStudyRecords } from "@/services/study-record.service";
import { listCategories } from "@/services/metadata.service";
import { formatMinutes } from "@/lib/format";

export default async function RecordsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const urlParams = new URLSearchParams();
  if (typeof params.keyword === "string") urlParams.set("keyword", params.keyword);
  if (typeof params.categoryId === "string") urlParams.set("categoryId", params.categoryId);

  const [records, categories] = await Promise.all([listStudyRecords(urlParams), listCategories()]);

  return (
    <>
      <PageHeader title="学习记录" description="按天或按次记录学习内容、问题、解决方案和下一步计划。" action={<PrimaryLink href="/records/new">新增记录</PrimaryLink>} />
      <form className="mb-5 grid gap-3 rounded-[2rem] border border-white/70 bg-[#fffaf0]/86 p-4 shadow-[0_14px_32px_rgba(51,44,31,0.08)] backdrop-blur md:grid-cols-[1fr_220px_auto]">
        <input name="keyword" defaultValue={typeof params.keyword === "string" ? params.keyword : ""} className="rounded-2xl border border-stone-200 bg-white px-4 py-3" placeholder="搜索标题、内容、问题、收获" />
        <select name="categoryId" defaultValue={typeof params.categoryId === "string" ? params.categoryId : ""} className="rounded-2xl border border-stone-200 bg-white px-4 py-3">
          <option value="">全部分类</option>
          {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <button className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white hover:bg-teal-900">筛选</button>
      </form>
      <div className="space-y-4">
        {records.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-stone-300 bg-[#fffaf0]/70 p-10 text-center text-slate-500">暂无学习记录</div>
        ) : records.map((record) => (
          <article key={record.id} className="group rounded-[2rem] border border-white/70 bg-[#fffaf0]/88 p-5 shadow-[0_14px_34px_rgba(51,44,31,0.08)] backdrop-blur">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-teal-900 px-3 py-1 text-xs font-black text-teal-50 shadow-sm">{record.category?.name ?? "未分类"}</span>
                  <span className="text-xs font-semibold text-slate-500">{record.learnedAt.toISOString().slice(0, 10)}</span>
                  <span className="text-xs font-semibold text-slate-500">{formatMinutes(record.durationMinutes)}</span>
                </div>
                <Link href={`/records/${record.id}`} className="mt-3 block text-xl font-black text-slate-950 group-hover:text-teal-900">{record.title}</Link>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{record.content}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {record.tags.map(({ tag }) => <span key={tag.id} className="rounded-full border border-stone-100 bg-white/85 px-3 py-1 text-xs font-bold text-slate-600 transition group-hover:border-teal-700/20 group-hover:text-teal-900">#{tag.name}</span>)}
                </div>
              </div>
              <div className="flex shrink-0 gap-3">
                <Link href={`/records/${record.id}/edit`} className="rounded-full px-3 py-1.5 text-sm font-bold text-teal-800 hover:bg-teal-50">编辑</Link>
                <DeleteRecordButton id={record.id} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}


