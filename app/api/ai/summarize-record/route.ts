import { fail, ok } from "@/lib/api-response";
import { isAiConfigurationError, summarizeStudyRecord } from "@/services/ai.service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const recordId = typeof body.recordId === "string" ? body.recordId : "";
    if (!recordId) return fail("缺少 recordId");

    const result = await summarizeStudyRecord(recordId);
    if (!result) return fail("学习记录不存在", "NOT_FOUND", 404);
    return ok(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI 总结失败";
    return fail(message, isAiConfigurationError(error) ? "AI_CONFIG_MISSING" : "AI_ERROR", isAiConfigurationError(error) ? 400 : 500);
  }
}
