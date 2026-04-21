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

export async function getDashboardSummary() {
  const user = await getCurrentUser();
  const now = new Date();
  const todayStart = startOfDay(now);
  const tomorrowStart = addDays(todayStart, 1);
  const weekStart = addDays(todayStart, -6);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [today, week, month, total, activeGoals, openTasks, recentRecords] = await Promise.all([
    prisma.studyRecord.aggregate({ where: { userId: user.id, learnedAt: { gte: todayStart, lt: tomorrowStart } }, _sum: { durationMinutes: true }, _count: true }),
    prisma.studyRecord.aggregate({ where: { userId: user.id, learnedAt: { gte: weekStart } }, _sum: { durationMinutes: true }, _count: true }),
    prisma.studyRecord.aggregate({ where: { userId: user.id, learnedAt: { gte: monthStart } }, _sum: { durationMinutes: true }, _count: true }),
    prisma.studyRecord.aggregate({ where: { userId: user.id }, _sum: { durationMinutes: true }, _count: true }),
    prisma.studyGoal.count({ where: { userId: user.id, status: "IN_PROGRESS" } }),
    prisma.studyTask.count({ where: { userId: user.id, status: { in: ["TODO", "IN_PROGRESS"] } } }),
    prisma.studyRecord.findMany({ where: { userId: user.id }, include: { category: true }, orderBy: { learnedAt: "desc" }, take: 5 }),
  ]);

  const trend = await Promise.all(
    Array.from({ length: 7 }).map(async (_, index) => {
      const date = addDays(weekStart, index);
      const next = addDays(date, 1);
      const aggregate = await prisma.studyRecord.aggregate({
        where: { userId: user.id, learnedAt: { gte: date, lt: next } },
        _sum: { durationMinutes: true },
        _count: true,
      });
      return {
        date: date.toISOString().slice(0, 10),
        durationMinutes: aggregate._sum.durationMinutes ?? 0,
        recordCount: aggregate._count,
      };
    })
  );

  return {
    todayMinutes: today._sum.durationMinutes ?? 0,
    weekMinutes: week._sum.durationMinutes ?? 0,
    monthMinutes: month._sum.durationMinutes ?? 0,
    totalMinutes: total._sum.durationMinutes ?? 0,
    totalRecords: total._count,
    activeGoals,
    openTasks,
    recentRecords,
    trend,
  };
}
