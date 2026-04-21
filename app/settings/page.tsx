export const dynamic = "force-dynamic";

import { PageHeader } from "@/components/ui/page-header";
import { SettingsManager } from "@/components/features/settings/settings-manager";
import { listCategories, listTags } from "@/services/metadata.service";

export default async function SettingsPage() {
  const [categories, tags] = await Promise.all([listCategories(), listTags()]);

  return (
    <>
      <PageHeader title="设置" description="维护分类和标签，保证学习记录后续能稳定筛选、统计和沉淀。" />
      <SettingsManager categories={categories} tags={tags} />
    </>
  );
}
