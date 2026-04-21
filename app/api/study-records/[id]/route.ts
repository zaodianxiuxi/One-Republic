import { fail, ok } from "@/lib/api-response";
import { deleteStudyRecord, getStudyRecord, updateStudyRecord } from "@/services/study-record.service";
import { studyRecordSchema } from "@/schemas/study.schema";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const record = await getStudyRecord(id);
  if (!record) return fail("学习记录不存在", "NOT_FOUND", 404);
  return ok(record);
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const parsed = studyRecordSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "参数错误");
  const record = await updateStudyRecord(id, parsed.data);
  if (!record) return fail("学习记录不存在", "NOT_FOUND", 404);
  return ok(record);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const record = await deleteStudyRecord(id);
  if (!record) return fail("学习记录不存在", "NOT_FOUND", 404);
  return ok({ id });
}
