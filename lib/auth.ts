import { prisma } from "@/lib/prisma";

const DEFAULT_USER_EMAIL = "owner@example.com";

export async function getCurrentUser() {
  return prisma.user.upsert({
    where: { email: DEFAULT_USER_EMAIL },
    update: {},
    create: {
      email: DEFAULT_USER_EMAIL,
      name: "Owner",
      role: "OWNER",
    },
  });
}
