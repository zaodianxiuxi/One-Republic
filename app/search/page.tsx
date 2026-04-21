export const dynamic = "force-dynamic";

import { SearchResults } from "@/components/features/search/search-results";
import { PageHeader } from "@/components/ui/page-header";
import { globalSearch } from "@/services/search.service";

export default async function SearchPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const urlParams = new URLSearchParams();
  if (typeof params.q === "string") urlParams.set("q", params.q);
  if (typeof params.type === "string") urlParams.set("type", params.type);
  const result = await globalSearch(urlParams);

  return (
    <>
      <PageHeader title="全局搜索" description="先支持普通关键词搜索，后续自然语言检索和 AI 问答会接入这个入口。" />
      <SearchResults result={result} />
    </>
  );
}
