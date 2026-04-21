import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { StudyGoalInput } from "@/schemas/study.schema";

export async function listStudyGoals() {
  const user = await getCurrentUser();
  return prisma.studyGoal.findMany({
    where: { userId: user.id },
    include: {
      category: true,
      tasks: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
      _count: { select: { records: true, tasks: true } },
    },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });
}

export async function createStudyGoal(input: StudyGoalInput) {
  const user = await getCurrentUser();
  return prisma.studyGoal.create({
    data: { ...input, userId: user.id },
    include: { category: true, tasks: true },
  });
}

export async function updateStudyGoal(id: string, input: StudyGoalInput) {
  const user = await getCurrentUser();
  const existing = await prisma.studyGoal.findFirst({ where: { id, userId: user.id } });
  if (!existing) return null;
  return prisma.studyGoal.update({ where: { id }, data: input, include: { category: true, tasks: true } });
}

export async function deleteStudyGoal(id: string) {
  const user = await getCurrentUser();
  const existing = await prisma.studyGoal.findFirst({ where: { id, userId: user.id } });
  if (!existing) return null;
  await prisma.studyGoal.delete({ where: { id } });
  return existing;
}

export type StudyGoalWithRelations = Awaited<ReturnType<typeof listStudyGoals>>[number];

