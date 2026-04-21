import { fail, ok } from "@/lib/api-response";
import { createKnowledgeCard, listKnowledgeCards } from "@/services/knowledge-card.service";
import { knowledgeCardSchema } from "@/schemas/study.schema";

export async function GET(request: Request) {
  return ok(await listKnowledgeCards(new URL(request.url).searchParams));
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = knowledgeCardSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "参数错误");
  return ok(await createKnowledgeCard(parsed.data), { status: 201 });
}
