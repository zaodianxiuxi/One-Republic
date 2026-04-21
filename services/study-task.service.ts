import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { StudyTaskInput } from "@/schemas/study.schema";

export async function listStudyTasks(goalId?: string) {
  const user = await getCurrentUser();
  return prisma.studyTask.findMany({
    where: { userId: user.id, ...(goalId ? { goalId } : {}) },
    include: { goal: true },
    orderBy: [{ status: "asc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
  });
}

export async function createStudyTask(input: StudyTaskInput) {
  const user = await getCurrentUser();
  return prisma.studyTask.create({
    data: {
      ...input,
      userId: user.id,
      completedAt: input.status === "DONE" ? new Date() : null,
    },
    include: { goal: true },
  });
}

export async function updateStudyTask(id: string, input: StudyTaskInput) {
  const user = await getCurrentUser();
  const existing = await prisma.studyTask.findFirst({ where: { id, userId: user.id } });
  if (!existing) return null;

  return prisma.studyTask.update({
    where: { id },
    data: {
      ...input,
      completedAt: input.status === "DONE" ? existing.completedAt ?? new Date() : null,
    },
    include: { goal: true },
  });
}

export async function updateStudyTaskStatus(id: string, status: "TODO" | "IN_PROGRESS" | "DONE" | "DELAYED" | "PAUSED") {
  const user = await getCurrentUser();
  const existing = await prisma.studyTask.findFirst({ where: { id, userId: user.id } });
  if (!existing) return null;

  return prisma.studyTask.update({
    where: { id },
    data: {
      status,
      completedAt: status === "DONE" ? existing.completedAt ?? new Date() : null,
    },
    include: { goal: true },
  });
}

export async function deleteStudyTask(id: string) {
  const user = await getCurrentUser();
  const existing = await prisma.studyTask.findFirst({ where: { id, userId: user.id } });
  if (!existing) return null;
  await prisma.studyTask.delete({ where: { id } });
  return existing;
}
