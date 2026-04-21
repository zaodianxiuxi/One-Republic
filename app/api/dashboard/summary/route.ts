import { ok } from "@/lib/api-response";
import { getDashboardSummary } from "@/services/dashboard.service";

export async function GET() {
  return ok(await getDashboardSummary());
}
