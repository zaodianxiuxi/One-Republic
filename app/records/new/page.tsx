export const dynamic = "force-dynamic";

import { PageHeader } from "@/components/ui/page-header";
import { StudyRecordForm } from "@/components/features/records/study-record-form";
import { listCategories, listTags, listTasks } from "@/services/metadata.service";
import { listStudyGoals } from "@/services/study-goal.service";

export default async function NewRecordPage() {
  const [categories, tags, goals, tasks] = await Promise.all([listCategories(), listTags(), listStudyGoals(), listTasks()]);
  return (
    <>
      <PageHeader title="新增学习记录" description="先记录真实学习过程，后续再逐步复盘和沉淀。" />
      <StudyRecordForm categories={categories} tags={tags} goals={goals} tasks={tasks} />
    </>
  );
}

