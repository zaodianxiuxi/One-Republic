import { fail, ok } from "@/lib/api-response";
import { generateKnowledgeCardFromRecord, isAiConfigurationError } from "@/services/ai.service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const recordId = typeof body.recordId === "string" ? body.recordId : "";
    if (!recordId) return fail("缺少 recordId");

    const card = await generateKnowledgeCardFromRecord(recordId);
    if (!card) return fail("学习记录不存在", "NOT_FOUND", 404);

    return ok(card, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI 知识卡片生成失败";
    return fail(message, isAiConfigurationError(error) ? "AI_CONFIG_MISSING" : "AI_ERROR", isAiConfigurationError(error) ? 400 : 500);
  }
}
