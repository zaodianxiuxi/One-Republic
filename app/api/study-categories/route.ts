import { fail, ok } from "@/lib/api-response";
import { createCategory, listCategories } from "@/services/metadata.service";
import { studyCategorySchema } from "@/schemas/study.schema";

export async function GET() {
  return ok(await listCategories());
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = studyCategorySchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "参数错误");
  return ok(await createCategory(parsed.data), { status: 201 });
}
