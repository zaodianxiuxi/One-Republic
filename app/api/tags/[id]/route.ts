import { fail, ok } from "@/lib/api-response";
import { deleteTag, updateTag } from "@/services/metadata.service";
import { tagSchema } from "@/schemas/study.schema";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const parsed = tagSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "参数错误");
  const tag = await updateTag(id, parsed.data);
  if (!tag) return fail("标签不存在", "NOT_FOUND", 404);
  return ok(tag);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tag = await deleteTag(id);
  if (!tag) return fail("标签不存在", "NOT_FOUND", 404);
  return ok({ id });
}
