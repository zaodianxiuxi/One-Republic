import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { StudyRecordInput } from "@/schemas/study.schema";

export async function listStudyRecords(searchParams?: URLSearchParams) {
  const user = await getCurrentUser();
  const keyword = searchParams?.get("keyword")?.trim();
  const categoryId = searchParams?.get("categoryId") || undefined;

  const where: Prisma.StudyRecordWhereInput = {
    userId: user.id,
    ...(categoryId ? { categoryId } : {}),
    ...(keyword
      ? {
          OR: [
            { title: { contains: keyword, mode: "insensitive" } },
            { content: { contains: keyword, mode: "insensitive" } },
            { problems: { contains: keyword, mode: "insensitive" } },
            { takeaways: { contains: keyword, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  return prisma.studyRecord.findMany({
    where,
    include: {
      category: true,
      goal: true,
      task: true,
      tags: { include: { tag: true } },
    },
    orderBy: [{ learnedAt: "desc" }, { createdAt: "desc" }],
  });
}

export async function getStudyRecord(id: string) {
  const user = await getCurrentUser();
  return prisma.studyRecord.findFirst({
    where: { id, userId: user.id },
    include: {
      category: true,
      goal: true,
      task: true,
      tags: { include: { tag: true } },
    },
  });
}

export async function createStudyRecord(input: StudyRecordInput) {
  const user = await getCurrentUser();
  const { tagIds, ...data } = input;

  return prisma.studyRecord.create({
    data: {
      ...data,
      userId: user.id,
      tags: {
        create: tagIds.map((tagId) => ({ tagId })),
      },
    },
    include: { tags: { include: { tag: true } }, category: true, goal: true, task: true },
  });
}

export async function updateStudyRecord(id: string, input: StudyRecordInput) {
  const user = await getCurrentUser();
  const existing = await prisma.studyRecord.findFirst({ where: { id, userId: user.id } });
  if (!existing) return null;

  const { tagIds, ...data } = input;

  return prisma.$transaction(async (tx) => {
    await tx.studyRecordTag.deleteMany({ where: { recordId: id } });
    return tx.studyRecord.update({
      where: { id },
      data: {
        ...data,
        tags: { create: tagIds.map((tagId) => ({ tagId })) },
      },
      include: { tags: { include: { tag: true } }, category: true, goal: true, task: true },
    });
  });
}

export async function deleteStudyRecord(id: string) {
  const user = await getCurrentUser();
  const existing = await prisma.studyRecord.findFirst({ where: { id, userId: user.id } });
  if (!existing) return null;
  await prisma.studyRecord.delete({ where: { id } });
  return existing;
}

export type StudyRecordWithRelations = Awaited<ReturnType<typeof listStudyRecords>>[number];

