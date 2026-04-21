import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "owner@example.com" },
    update: {},
    create: {
      email: "owner@example.com",
      name: "Owner",
      role: "OWNER",
    },
  });

  const categories = [
    { name: "AI", color: "#0f766e", sortOrder: 1 },
    { name: "编程", color: "#2563eb", sortOrder: 2 },
    { name: "产品", color: "#f97316", sortOrder: 3 },
    { name: "英语", color: "#7c3aed", sortOrder: 4 },
  ];

  for (const category of categories) {
    await prisma.studyCategory.upsert({
      where: { userId_name: { userId: user.id, name: category.name } },
      update: category,
      create: { ...category, userId: user.id },
    });
  }

  for (const name of ["MVP", "Next.js", "Prisma", "复盘", "问题排查"]) {
    await prisma.tag.upsert({
      where: { userId_name: { userId: user.id, name } },
      update: {},
      create: { userId: user.id, name },
    });
  }

  const aiCategory = await prisma.studyCategory.findFirst({
    where: { userId: user.id, name: "AI" },
  });

  await prisma.studyGoal.upsert({
    where: { id: "seed-goal-ai-study-system" },
    update: {},
    create: {
      id: "seed-goal-ai-study-system",
      userId: user.id,
      categoryId: aiCategory?.id,
      title: "完成 AI 学习记录系统 MVP",
      description: "先完成学习记录、目标任务、基础仪表盘和数据库闭环。",
      goalType: "STAGE",
      status: "IN_PROGRESS",
      priority: "HIGH",
      progress: 20,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
