import { fail, ok } from "@/lib/api-response";
import { createReview, listReviews } from "@/services/review.service";
import { reviewSchema } from "@/schemas/study.schema";

export async function GET(request: Request) {
  return ok(await listReviews(new URL(request.url).searchParams));
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "参数错误");
  return ok(await createReview(parsed.data), { status: 201 });
}
