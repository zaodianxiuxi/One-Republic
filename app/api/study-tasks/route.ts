import { fail, ok } from "@/lib/api-response";
import { listStudyTasks, createStudyTask } from "@/services/study-task.service";
import { studyTaskSchema } from "@/schemas/study.schema";

export async function GET(request: Request) {
  const goalId = new URL(request.url).searchParams.get("goalId") ?? undefined;
  return ok(await listStudyTasks(goalId));
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = studyTaskSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "参数错误");
  return ok(await createStudyTask(parsed.data), { status: 201 });
}
