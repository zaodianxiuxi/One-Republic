export const dynamic = "force-dynamic";

import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteRecordButton } from "@/components/features/records/delete-record-button";
import { GenerateKnowledgeCardButton } from "@/components/features/records/generate-knowledge-card-button";
import { GenerateRecordSummaryButton } from "@/components/features/records/generate-record-summary-button";
import { PageHeader, PrimaryLink } from "@/components/ui/page-header";
import { getStudyRecord } from "@/services/study-record.service";
import { formatMinutes } from "@/lib/format";

const methodLabel: Record<string, string> = {
  READING: "阅读",
  VIDEO: "视频",
  PRACTICE: "练习",
  PROJECT: "项目",
  REVIEW: "复盘",
  EXERCISE: "刷题",
  OTHER: "其他",
};

const statusLabel: Record<string, string> = {
  DRAFT: "草稿",
  COMPLETED: "已完成",
  NEEDS_REVIEW: "待复盘",
  REVIEWED: "已复盘",
  ARCHIVED: "已归档",
};

const masteryLabel: Record<number, string> = {
  1: "未理解",
  2: "初步理解",
  3: "能复述",
  4: "能实践",
  5: "熟练掌握",
};

export default async function RecordDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const record = await getStudyRecord(id);
  if (!record) notFound();

  return (
    <>
      <PageHeader
        title="学习记录详情"
        description="查看完整学习过程、问题解决方案、学习收获和下一步计划。"
        action={
          <div className="flex flex-wrap gap-3">
            <PrimaryLink href={`/knowledge?sourceRecordId=${record.id}`}>沉淀知识卡片</PrimaryLink>
            <PrimaryLink href={`/records/${record.id}/edit`}>编辑记录</PrimaryLink>
          </div>
        }
      />
      <article className="rounded-[2rem] border border-stone-200 bg-[#fffaf0]/90 p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">{record.category?.name ?? "未分类"}</span>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600">{statusLabel[record.status]}</span>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600">{methodLabel[record.learningMethod]}</span>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600">{masteryLabel[record.masteryLevel]}</span>
            </div>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950">{record.title}</h2>
            <p className="mt-2 text-sm font-semibold text-slate-500">
              {record.learnedAt.toISOString().slice(0, 10)} · {formatMinutes(record.durationMinutes)}
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/records" className="text-sm font-bold text-slate-500">返回列表</Link>
            <DeleteRecordButton id={record.id} />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {record.tags.length === 0 ? <span className="text-sm text-slate-400">暂无标签</span> : record.tags.map(({ tag }) => (
            <span key={tag.id} className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600">#{tag.name}</span>
          ))}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <InfoBlock title="关联目标" content={record.goal?.title ?? "未关联"} />
          <InfoBlock title="关联任务" content={record.task?.title ?? "未关联"} />
        </div>

        <div className="mt-6 space-y-4">
          <ContentBlock title="学习内容" content={record.content} />
          <ContentBlock title="遇到的问题" content={record.problems} />
          <ContentBlock title="解决方案" content={record.solutions} />
          <ContentBlock title="学习收获" content={record.takeaways} />
          <ContentBlock title="下一步计划" content={record.nextPlan} />
          <section className="rounded-2xl bg-white p-5">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
              <div>
                <h3 className="font-black text-slate-950">AI 总结</h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">{record.aiSummary?.trim() ? record.aiSummary : "暂未生成 AI 总结"}</p>
              </div>
              <GenerateRecordSummaryButton recordId={record.id} />
            </div>
          </section>
          <section className="rounded-2xl bg-white p-5">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
              <div>
                <h3 className="font-black text-slate-950">知识沉淀</h3>
                <p className="mt-2 text-sm leading-7 text-slate-600">从当前学习记录中提炼概念、方法、问题经验，生成一张可复习的知识卡片。</p>
              </div>
              <GenerateKnowledgeCardButton recordId={record.id} />
            </div>
          </section>
        </div>
      </article>
    </>
  );
}

function InfoBlock({ title, content }: { title: string; content: string }) {
  return (
    <div className="rounded-2xl bg-white p-4">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">{title}</p>
      <p className="mt-2 font-bold text-slate-800">{content}</p>
    </div>
  );
}

function ContentBlock({ title, content, empty = "未填写" }: { title: string; content?: string | null; empty?: string }) {
  return (
    <section className="rounded-2xl bg-white p-5">
      <h3 className="font-black text-slate-950">{title}</h3>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">{content?.trim() ? content : empty}</p>
    </section>
  );
}
