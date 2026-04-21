import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { StudyCategoryInput, TagInput } from "@/schemas/study.schema";

export async function listCategories() {
  const user = await getCurrentUser();
  return prisma.studyCategory.findMany({
    where: { userId: user.id },
    include: { _count: { select: { records: true, goals: true, knowledgeCards: true } } },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
}

export async function createCategory(input: StudyCategoryInput) {
  const user = await getCurrentUser();
  return prisma.studyCategory.create({ data: { ...input, userId: user.id } });
}

export async function updateCategory(id: string, input: StudyCategoryInput) {
  const user = await getCurrentUser();
  const existing = await prisma.studyCategory.findFirst({ where: { id, userId: user.id } });
  if (!existing) return null;
  return prisma.studyCategory.update({ where: { id }, data: input });
}

export async function deleteCategory(id: string) {
  const user = await getCurrentUser();
  const existing = await prisma.studyCategory.findFirst({ where: { id, userId: user.id } });
  if (!existing) return null;
  await prisma.studyCategory.delete({ where: { id } });
  return existing;
}

export async function listTags() {
  const user = await getCurrentUser();
  return prisma.tag.findMany({
    where: { userId: user.id },
    include: { _count: { select: { recordTags: true, cardTags: true } } },
    orderBy: { name: "asc" },
  });
}

export async function createTag(input: TagInput) {
  const user = await getCurrentUser();
  return prisma.tag.create({ data: { ...input, userId: user.id } });
}

export async function updateTag(id: string, input: TagInput) {
  const user = await getCurrentUser();
  const existing = await prisma.tag.findFirst({ where: { id, userId: user.id } });
  if (!existing) return null;
  return prisma.tag.update({ where: { id }, data: input });
}

export async function deleteTag(id: string) {
  const user = await getCurrentUser();
  const existing = await prisma.tag.findFirst({ where: { id, userId: user.id } });
  if (!existing) return null;
  await prisma.tag.delete({ where: { id } });
  return existing;
}

export async function listTasks() {
  const user = await getCurrentUser();
  return prisma.studyTask.findMany({
    where: { userId: user.id },
    include: { goal: true },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });
}

