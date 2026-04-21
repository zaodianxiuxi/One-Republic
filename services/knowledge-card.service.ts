import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { KnowledgeCardInput } from "@/schemas/study.schema";

export async function listKnowledgeCards(searchParams?: URLSearchParams) {
  const user = await getCurrentUser();
  const keyword = searchParams?.get("keyword")?.trim();
  const categoryId = searchParams?.get("categoryId") || undefined;
  const tagId = searchParams?.get("tagId") || undefined;
  const sourceRecordId = searchParams?.get("sourceRecordId") || undefined;

  const where: Prisma.KnowledgeCardWhereInput = {
    userId: user.id,
    ...(categoryId ? { categoryId } : {}),
    ...(sourceRecordId ? { sourceRecordId } : {}),
    ...(tagId ? { tags: { some: { tagId } } } : {}),
    ...(keyword
      ? {
          OR: [
            { title: { contains: keyword, mode: "insensitive" } },
            { summary: { contains: keyword, mode: "insensitive" } },
            { content: { contains: keyword, mode: "insensitive" } },
            { example: { contains: keyword, mode: "insensitive" } },
            { useCase: { contains: keyword, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  return prisma.knowledgeCard.findMany({
    where,
    include: {
      category: true,
      sourceRecord: true,
      tags: { include: { tag: true } },
    },
    orderBy: [{ updatedAt: "desc" }],
  });
}

export async function getKnowledgeCard(id: string) {
  const user = await getCurrentUser();
  return prisma.knowledgeCard.findFirst({
    where: { id, userId: user.id },
    include: {
      category: true,
      sourceRecord: true,
      tags: { include: { tag: true } },
    },
  });
}

export async function createKnowledgeCard(input: KnowledgeCardInput) {
  const user = await getCurrentUser();
  const { tagIds, ...data } = input;

  return prisma.knowledgeCard.create({
    data: {
      ...data,
      userId: user.id,
      tags: { create: tagIds.map((tagId) => ({ tagId })) },
    },
    include: { category: true, sourceRecord: true, tags: { include: { tag: true } } },
  });
}

export async function updateKnowledgeCard(id: string, input: KnowledgeCardInput) {
  const user = await getCurrentUser();
  const existing = await prisma.knowledgeCard.findFirst({ where: { id, userId: user.id } });
  if (!existing) return null;

  const { tagIds, ...data } = input;

  return prisma.$transaction(async (tx) => {
    await tx.knowledgeCardTag.deleteMany({ where: { cardId: id } });
    return tx.knowledgeCard.update({
      where: { id },
      data: {
        ...data,
        tags: { create: tagIds.map((tagId) => ({ tagId })) },
      },
      include: { category: true, sourceRecord: true, tags: { include: { tag: true } } },
    });
  });
}

export async function deleteKnowledgeCard(id: string) {
  const user = await getCurrentUser();
  const existing = await prisma.knowledgeCard.findFirst({ where: { id, userId: user.id } });
  if (!existing) return null;
  await prisma.knowledgeCard.delete({ where: { id } });
  return existing;
}
