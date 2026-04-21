export const dynamic = "force-dynamic";

import { PageHeader } from "@/components/ui/page-header";
import { StudyGoalForm } from "@/components/features/goals/study-goal-form";
import { GoalTaskManager } from "@/components/features/goals/goal-task-manager";
import { listCategories } from "@/services/metadata.service";
import { listStudyGoals } from "@/services/study-goal.service";

const statusLabel: Record<string, string> = {
  NOT_STARTED: "未开始",
  IN_PROGRESS: "进行中",
  COMPLETED: "已完成",
  PAUSED: "已暂停",
  CANCELLED: "已取消",
};

export default async function GoalsPage() {
  const [categories, goals] = await Promise.all([listCategories(), listStudyGoals()]);

  return (
    <>
      <PageHeader title="学习目标" description="管理长期、中期和短期目标，并拆解成可执行学习任务。" />
      <div className="grid gap-5 lg:grid-cols-[390px_1fr]">
        <StudyGoalForm categories={categories} />
        <section className="space-y-4">
          {goals.length === 0 ? (
            <div className="rounded-[2rem] border border-dashed border-stone-300 bg-[#fffaf0]/70 p-10 text-center text-slate-500">暂无学习目标</div>
          ) : goals.map((goal) => (
            <article key={goal.id} className="group rounded-[2rem] border border-white/70 bg-[#fffaf0]/88 p-5 shadow-[0_14px_34px_rgba(51,44,31,0.08)] backdrop-blur">
              <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
                <div>
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-teal-900 px-3 py-1 text-xs font-black text-teal-50 shadow-sm">{goal.category?.name ?? "未分类"}</span>
                    <span className="rounded-full border border-stone-100 bg-white/85 px-3 py-1 text-xs font-bold text-slate-600 transition group-hover:border-teal-700/20 group-hover:text-teal-900">{statusLabel[goal.status]}</span>
                    <span className="rounded-full border border-stone-100 bg-white/85 px-3 py-1 text-xs font-bold text-slate-600 transition group-hover:border-teal-700/20 group-hover:text-teal-900">{goal.priority}</span>
                  </div>
                  <h3 className="mt-3 text-xl font-black text-slate-950 group-hover:text-teal-900">{goal.title}</h3>
                  {goal.description ? <p className="mt-2 text-sm leading-6 text-slate-600">{goal.description}</p> : null}
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black text-teal-800">{goal.progress}%</p>
                  <p className="text-xs font-semibold text-slate-500">目标进度</p>
                </div>
              </div>
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-stone-200/80 ring-1 ring-white/70">
                <div className="h-full rounded-full bg-gradient-to-r from-teal-900 to-teal-500 transition-all duration-500" style={{ width: `${goal.progress}%` }} />
              </div>
              <div className="mt-4 flex gap-4 text-sm font-semibold text-slate-500">
                <span>{goal._count.tasks} 个任务</span>
                <span>{goal._count.records} 条记录</span>
              </div>
              <GoalTaskManager goalId={goal.id} tasks={goal.tasks} />
            </article>
          ))}
        </section>
      </div>
    </>
  );
}
