import { fail, ok } from "@/lib/api-response";
import { createTag, listTags } from "@/services/metadata.service";
import { tagSchema } from "@/schemas/study.schema";

export async function GET() {
  return ok(await listTags());
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = tagSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "参数错误");
  return ok(await createTag(parsed.data), { status: 201 });
}
