import { ok } from "@/lib/api-response";
import { getAnalyticsSummary } from "@/services/analytics.service";

export async function GET() {
  return ok(await getAnalyticsSummary());
}
