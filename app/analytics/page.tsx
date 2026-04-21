export const dynamic = "force-dynamic";

import { AnalyticsDashboard } from "@/components/features/analytics/analytics-dashboard";
import { PageHeader } from "@/components/ui/page-header";
import { getAnalyticsSummary } from "@/services/analytics.service";

export default async function AnalyticsPage() {
  const data = await getAnalyticsSummary();

  return (
    <>
      <PageHeader title="数据分析" description="查看学习时长趋势、分类投入、掌握度、任务完成和知识复习状态。" />
      <AnalyticsDashboard data={data} />
    </>
  );
}
