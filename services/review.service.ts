import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ReviewInput } from "@/schemas/study.schema";

export async function listReviews(searchParams?: URLSearchParams) {
  const user = await getCurrentUser();
  const type = searchParams?.get("type") || undefined;
  const keyword = searchParams?.get("keyword")?.trim();

  const where: Prisma.AiSummaryWhereInput = {
    userId: user.id,
    ...(type ? { type: type as Prisma.EnumAiSummaryTypeFilter["equals"] } : {}),
    ...(keyword
      ? {
          OR: [
            { title: { contains: keyword, mode: "insensitive" } },
            { content: { contains: keyword, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  return prisma.aiSummary.findMany({
    where,
    orderBy: [{ periodStart: "desc" }, { createdAt: "desc" }],
  });
}

export async function createReview(input: ReviewInput) {
  const user = await getCurrentUser();
  return prisma.aiSummary.create({
    data: {
      ...input,
      userId: user.id,
      sourceType: input.sourceType || "MANUAL_REVIEW",
      model: "manual",
      promptVersion: "manual-v1",
    },
  });
}

export async function updateReview(id: string, input: ReviewInput) {
  const user = await getCurrentUser();
  const existing = await prisma.aiSummary.findFirst({ where: { id, userId: user.id } });
  if (!existing) return null;

  return prisma.aiSummary.update({
    where: { id },
    data: {
      ...input,
      sourceType: input.sourceType || "MANUAL_REVIEW",
    },
  });
}

export async function deleteReview(id: string) {
  const user = await getCurrentUser();
  const existing = await prisma.aiSummary.findFirst({ where: { id, userId: user.id } });
  if (!existing) return null;
  await prisma.aiSummary.delete({ where: { id } });
  return existing;
}
