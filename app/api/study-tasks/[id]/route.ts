import { fail, ok } from "@/lib/api-response";
import { deleteStudyTask, updateStudyTask, updateStudyTaskStatus } from "@/services/study-task.service";
import { studyTaskSchema, taskStatusSchema } from "@/schemas/study.schema";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();

  if (Object.keys(body).length === 1 && typeof body.status === "string") {
    const parsedStatus = taskStatusSchema.safeParse(body);
    if (!parsedStatus.success) return fail(parsedStatus.error.issues[0]?.message ?? "参数错误");
    const task = await updateStudyTaskStatus(id, parsedStatus.data.status);
    if (!task) return fail("学习任务不存在", "NOT_FOUND", 404);
    return ok(task);
  }

  const parsed = studyTaskSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "参数错误");
  const task = await updateStudyTask(id, parsed.data);
  if (!task) return fail("学习任务不存在", "NOT_FOUND", 404);
  return ok(task);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const task = await deleteStudyTask(id);
  if (!task) return fail("学习任务不存在", "NOT_FOUND", 404);
  return ok({ id });
}
