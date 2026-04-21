import { fail, ok } from "@/lib/api-response";
import { createStudyGoal, listStudyGoals } from "@/services/study-goal.service";
import { studyGoalSchema } from "@/schemas/study.schema";

export async function GET() {
  return ok(await listStudyGoals());
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = studyGoalSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "参数错误");
  const goal = await createStudyGoal(parsed.data);
  return ok(goal, { status: 201 });
}
