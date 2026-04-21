import { fail, ok } from "@/lib/api-response";
import { createStudyRecord, listStudyRecords } from "@/services/study-record.service";
import { studyRecordSchema } from "@/schemas/study.schema";

export async function GET(request: Request) {
  const records = await listStudyRecords(new URL(request.url).searchParams);
  return ok(records);
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = studyRecordSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "参数错误");
  const record = await createStudyRecord(parsed.data);
  return ok(record, { status: 201 });
}
