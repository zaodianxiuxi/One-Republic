export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { StudyRecordForm } from "@/components/features/records/study-record-form";
import { getStudyRecord } from "@/services/study-record.service";
import { listCategories, listTags, listTasks } from "@/services/metadata.service";
import { listStudyGoals } from "@/services/study-goal.service";

export default async function EditRecordPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [record, categories, tags, goals, tasks] = await Promise.all([
    getStudyRecord(id),
    listCategories(),
    listTags(),
    listStudyGoals(),
    listTasks(),
  ]);

  if (!record) notFound();

  return (
    <>
      <PageHeader title="编辑学习记录" description="修正记录内容、状态、标签和关联目标。" />
      <StudyRecordForm categories={categories} tags={tags} goals={goals} tasks={tasks} initialRecord={record} />
    </>
  );
}

