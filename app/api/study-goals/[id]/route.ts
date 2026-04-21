import { fail, ok } from "@/lib/api-response";
import { deleteStudyGoal, updateStudyGoal } from "@/services/study-goal.service";
import { studyGoalSchema } from "@/schemas/study.schema";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const parsed = studyGoalSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "参数错误");
  const goal = await updateStudyGoal(id, parsed.data);
  if (!goal) return fail("学习目标不存在", "NOT_FOUND", 404);
  return ok(goal);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const goal = await deleteStudyGoal(id);
  if (!goal) return fail("学习目标不存在", "NOT_FOUND", 404);
  return ok({ id });
}
