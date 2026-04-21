import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export async function getAnalyticsSummary() {
  const user = await getCurrentUser();
  const today = startOfDay(new Date());
  const rangeStart = addDays(today, -29);

  const [records, categories, taskStatusGroups, goalStatusGroups, knowledgeStatusGroups] = await Promise.all([
    prisma.studyRecord.findMany({
      where: { userId: user.id },
      include: { category: true },
      orderBy: { learnedAt: "asc" },
    }),
    prisma.studyCategory.findMany({ where: { userId: user.id }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    prisma.studyTask.groupBy({
      by: ["status"],
      where: { userId: user.id },
      _count: true,
    }),
    prisma.studyGoal.groupBy({
      by: ["status"],
      where: { userId: user.id },
      _count: true,
      _avg: { progress: true },
    }),
    prisma.knowledgeCard.groupBy({
      by: ["reviewStatus"],
      where: { userId: user.id },
      _count: true,
    }),
  ]);

  const recentRecords = records.filter((record) => record.learnedAt >= rangeStart);
  const trend = Array.from({ length: 30 }).map((_, index) => {
    const date = addDays(rangeStart, index);
    const next = addDays(date, 1);
    const dayRecords = recentRecords.filter((record) => record.learnedAt >= date && record.learnedAt < next);
    return {
      date: formatDate(date),
      durationMinutes: dayRecords.reduce((sum, record) => sum + record.durationMinutes, 0),
      recordCount: dayRecords.length,
    };
  });

  const categoryMap = new Map<string, { name: string; color: string; durationMinutes: number; recordCount: number }>();
  for (const category of categories) {
    categoryMap.set(category.id, { name: category.name, color: category.color, durationMinutes: 0, recordCount: 0 });
  }
  const uncategorized = { name: "未分类", color: "#94a3b8", durationMinutes: 0, recordCount: 0 };
  for (const record of records) {
    const bucket = record.categoryId ? categoryMap.get(record.categoryId) : undefined;
    const target = bucket ?? uncategorized;
    target.durationMinutes += record.durationMinutes;
    target.recordCount += 1;
  }
  const categoryDistribution = [...categoryMap.values(), uncategorized]
    .filter((item) => item.durationMinutes > 0 || item.recordCount > 0)
    .sort((a, b) => b.durationMinutes - a.durationMinutes);

  const masteryDistribution = [1, 2, 3, 4, 5].map((level) => {
    const levelRecords = records.filter((record) => record.masteryLevel === level);
    return {
      level,
      label: ["未理解", "初步理解", "能复述", "能实践", "熟练掌握"][level - 1],
      recordCount: levelRecords.length,
      durationMinutes: levelRecords.reduce((sum, record) => sum + record.durationMinutes, 0),
    };
  });

  const methodDistribution = ["READING", "VIDEO", "PRACTICE", "PROJECT", "REVIEW", "EXERCISE", "OTHER"].map((method) => {
    const methodRecords = records.filter((record) => record.learningMethod === method);
    return {
      method,
      label: {
        READING: "阅读",
        VIDEO: "视频",
        PRACTICE: "练习",
        PROJECT: "项目",
        REVIEW: "复盘",
        EXERCISE: "刷题",
        OTHER: "其他",
      }[method] ?? method,
      recordCount: methodRecords.length,
      durationMinutes: methodRecords.reduce((sum, record) => sum + record.durationMinutes, 0),
    };
  }).filter((item) => item.recordCount > 0);

  const totalMinutes = records.reduce((sum, record) => sum + record.durationMinutes, 0);
  const totalRecords = records.length;
  const averageMinutes = totalRecords > 0 ? Math.round(totalMinutes / totalRecords) : 0;
  const activeDays = new Set(records.map((record) => formatDate(record.learnedAt))).size;

  return {
    overview: {
      totalMinutes,
      totalRecords,
      averageMinutes,
      activeDays,
    },
    trend,
    categoryDistribution,
    masteryDistribution,
    methodDistribution,
    taskStatusDistribution: taskStatusGroups.map((item) => ({ status: item.status, count: item._count })),
    goalStatusDistribution: goalStatusGroups.map((item) => ({ status: item.status, count: item._count, averageProgress: Math.round(item._avg.progress ?? 0) })),
    knowledgeStatusDistribution: knowledgeStatusGroups.map((item) => ({ status: item.reviewStatus, count: item._count })),
  };
}

export type AnalyticsSummary = Awaited<ReturnType<typeof getAnalyticsSummary>>;
