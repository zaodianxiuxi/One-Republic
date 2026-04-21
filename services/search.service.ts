import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const DEFAULT_LIMIT = 10;

export async function globalSearch(searchParams?: URLSearchParams) {
  const user = await getCurrentUser();
  const query = searchParams?.get("q")?.trim() ?? "";
  const type = searchParams?.get("type") ?? "all";
  const take = Number(searchParams?.get("limit") ?? DEFAULT_LIMIT);

  if (!query) {
    return {
      query,
      type,
      records: [],
      goals: [],
      tasks: [],
      reviews: [],
      knowledgeCards: [],
      total: 0,
    };
  }

  const shouldSearch = (target: string) => type === "all" || type === target;

  const [records, goals, tasks, reviews, knowledgeCards] = await Promise.all([
    shouldSearch("records")
      ? prisma.studyRecord.findMany({
          where: {
            userId: user.id,
            OR: [
              { title: { contains: query, mode: "insensitive" } },
              { content: { contains: query, mode: "insensitive" } },
              { problems: { contains: query, mode: "insensitive" } },
              { solutions: { contains: query, mode: "insensitive" } },
              { takeaways: { contains: query, mode: "insensitive" } },
              { nextPlan: { contains: query, mode: "insensitive" } },
            ],
          },
          include: { category: true, tags: { include: { tag: true } } },
          orderBy: [{ learnedAt: "desc" }, { createdAt: "desc" }],
          take,
        })
      : [],
    shouldSearch("goals")
      ? prisma.studyGoal.findMany({
          where: {
            userId: user.id,
            OR: [
              { title: { contains: query, mode: "insensitive" } },
              { description: { contains: query, mode: "insensitive" } },
            ],
          },
          include: { category: true, _count: { select: { tasks: true, records: true } } },
          orderBy: [{ updatedAt: "desc" }],
          take,
        })
      : [],
    shouldSearch("tasks")
      ? prisma.studyTask.findMany({
          where: {
            userId: user.id,
            OR: [
              { title: { contains: query, mode: "insensitive" } },
              { description: { contains: query, mode: "insensitive" } },
            ],
          },
          include: { goal: true },
          orderBy: [{ updatedAt: "desc" }],
          take,
        })
      : [],
    shouldSearch("reviews")
      ? prisma.aiSummary.findMany({
          where: {
            userId: user.id,
            OR: [
              { title: { contains: query, mode: "insensitive" } },
              { content: { contains: query, mode: "insensitive" } },
            ],
          },
          orderBy: [{ updatedAt: "desc" }],
          take,
        })
      : [],
    shouldSearch("knowledge")
      ? prisma.knowledgeCard.findMany({
          where: {
            userId: user.id,
            OR: [
              { title: { contains: query, mode: "insensitive" } },
              { summary: { contains: query, mode: "insensitive" } },
              { content: { contains: query, mode: "insensitive" } },
              { example: { contains: query, mode: "insensitive" } },
              { useCase: { contains: query, mode: "insensitive" } },
            ],
          },
          include: { category: true, sourceRecord: true, tags: { include: { tag: true } } },
          orderBy: [{ updatedAt: "desc" }],
          take,
        })
      : [],
  ]);

  return {
    query,
    type,
    records,
    goals,
    tasks,
    reviews,
    knowledgeCards,
    total: records.length + goals.length + tasks.length + reviews.length + knowledgeCards.length,
  };
}

export type GlobalSearchResult = Awaited<ReturnType<typeof globalSearch>>;
