import { fail, ok } from "@/lib/api-response";
import { generateWeeklyReview, isAiConfigurationError } from "@/services/ai.service";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const periodStart = typeof body.periodStart === "string" && body.periodStart ? new Date(body.periodStart) : undefined;
    const periodEnd = typeof body.periodEnd === "string" && body.periodEnd ? new Date(body.periodEnd) : undefined;

    const review = await generateWeeklyReview({ periodStart, periodEnd });
    return ok(review, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI 周复盘生成失败";
    return fail(message, isAiConfigurationError(error) ? "AI_CONFIG_MISSING" : "AI_ERROR", isAiConfigurationError(error) ? 400 : 500);
  }
}
