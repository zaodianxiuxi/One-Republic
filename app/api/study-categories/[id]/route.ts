import { fail, ok } from "@/lib/api-response";
import { deleteCategory, updateCategory } from "@/services/metadata.service";
import { studyCategorySchema } from "@/schemas/study.schema";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const parsed = studyCategorySchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "参数错误");
  const category = await updateCategory(id, parsed.data);
  if (!category) return fail("学习分类不存在", "NOT_FOUND", 404);
  return ok(category);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const category = await deleteCategory(id);
  if (!category) return fail("学习分类不存在", "NOT_FOUND", 404);
  return ok({ id });
}
