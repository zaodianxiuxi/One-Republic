import { fail, ok } from "@/lib/api-response";
import { deleteReview, updateReview } from "@/services/review.service";
import { reviewSchema } from "@/schemas/study.schema";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "参数错误");
  const review = await updateReview(id, parsed.data);
  if (!review) return fail("复盘不存在", "NOT_FOUND", 404);
  return ok(review);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const review = await deleteReview(id);
  if (!review) return fail("复盘不存在", "NOT_FOUND", 404);
  return ok({ id });
}
