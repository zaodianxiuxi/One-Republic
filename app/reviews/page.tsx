export const dynamic = "force-dynamic";

import { PageHeader } from "@/components/ui/page-header";
import { ReviewManager } from "@/components/features/reviews/review-manager";
import { listReviews } from "@/services/review.service";

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const urlParams = new URLSearchParams();
  if (typeof params.type === "string") urlParams.set("type", params.type);
  if (typeof params.keyword === "string") urlParams.set("keyword", params.keyword);
  const reviews = await listReviews(urlParams);

  return (
    <>
      <PageHeader title="复盘中心" description="沉淀日复盘、周复盘、月复盘和下一步计划。当前先支持手动复盘，后续接入 AI 自动生成草稿。" />
      <ReviewManager reviews={reviews} />
    </>
  );
}
