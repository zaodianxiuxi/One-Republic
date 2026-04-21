export const dynamic = "force-dynamic";

import { KnowledgeManager } from "@/components/features/knowledge/knowledge-manager";
import { PageHeader } from "@/components/ui/page-header";
import { listKnowledgeCards } from "@/services/knowledge-card.service";
import { listCategories, listTags } from "@/services/metadata.service";
import { listStudyRecords } from "@/services/study-record.service";

export default async function KnowledgePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const urlParams = new URLSearchParams();
  if (typeof params.keyword === "string") urlParams.set("keyword", params.keyword);
  if (typeof params.categoryId === "string") urlParams.set("categoryId", params.categoryId);
  if (typeof params.tagId === "string") urlParams.set("tagId", params.tagId);
  if (typeof params.sourceRecordId === "string") urlParams.set("sourceRecordId", params.sourceRecordId);

  const [cards, categories, tags, records] = await Promise.all([
    listKnowledgeCards(urlParams),
    listCategories(),
    listTags(),
    listStudyRecords(),
  ]);

  return (
    <>
      <PageHeader title="知识卡片" description="把学习记录、问题解决方案和阶段收获沉淀成可复习、可检索的个人知识资产。" />
      <KnowledgeManager cards={cards} categories={categories} tags={tags} records={records.map((record) => ({ id: record.id, title: record.title }))} />
    </>
  );
}
