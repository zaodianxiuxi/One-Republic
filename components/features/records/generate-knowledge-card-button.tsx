"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function GenerateKnowledgeCardButton({ recordId }: { recordId: string }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function generate() {
    setError("");
    setIsLoading(true);

    const response = await fetch("/api/ai/knowledge-card-from-record", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recordId }),
    });
    const result = await response.json();
    setIsLoading(false);

    if (!response.ok || !result.success) {
      setError(result.error?.message ?? "AI 知识卡片生成失败");
      return;
    }

    router.push(`/knowledge?sourceRecordId=${recordId}`);
    router.refresh();
  }

  return (
    <div className="space-y-2">
      <button onClick={generate} disabled={isLoading} className="rounded-full bg-teal-800 px-4 py-2 text-sm font-black text-white hover:bg-teal-950 disabled:opacity-60">
        {isLoading ? "生成中..." : "AI 生成知识卡片"}
      </button>
      {error ? <p className="max-w-xl text-sm font-bold text-red-700">{error}</p> : null}
    </div>
  );
}
