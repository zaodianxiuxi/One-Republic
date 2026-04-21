"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeleteRecordButton({ id }: { id: string }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  async function onDelete() {
    if (!confirm("确定删除这条学习记录吗？")) return;
    setIsDeleting(true);
    await fetch(`/api/study-records/${id}`, { method: "DELETE" });
    setIsDeleting(false);
    router.refresh();
  }

  return (
    <button onClick={onDelete} disabled={isDeleting} className="text-sm font-bold text-red-700 disabled:opacity-60">
      {isDeleting ? "删除中" : "删除"}
    </button>
  );
}
