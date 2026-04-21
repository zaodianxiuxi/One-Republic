import { fail, ok } from "@/lib/api-response";
import { deleteKnowledgeCard, getKnowledgeCard, updateKnowledgeCard } from "@/services/knowledge-card.service";
import { knowledgeCardSchema } from "@/schemas/study.schema";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const card = await getKnowledgeCard(id);
  if (!card) return fail("知识卡片不存在", "NOT_FOUND", 404);
  return ok(card);
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const parsed = knowledgeCardSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "参数错误");
  const card = await updateKnowledgeCard(id, parsed.data);
  if (!card) return fail("知识卡片不存在", "NOT_FOUND", 404);
  return ok(card);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const card = await deleteKnowledgeCard(id);
  if (!card) return fail("知识卡片不存在", "NOT_FOUND", 404);
  return ok({ id });
}
