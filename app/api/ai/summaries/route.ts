import { ok } from "@/lib/api-response";

export async function POST() {
  return ok({
    status: "available",
    endpoints: ["/api/ai/summarize-record", "/api/ai/weekly-review"],
    message: "Configure OPENAI_API_KEY and optionally OPENAI_MODEL before using AI generation.",
  });
}
