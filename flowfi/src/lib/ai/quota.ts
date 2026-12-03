import { prisma } from "@/lib/prisma";

export function dailyLimit(): number {
  return Math.max(Number(process.env.AI_DAILY_REQUEST_LIMIT) || 30, 1);
}

function today(): Date {
  const date = new Date();
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
}

export async function consumeQuota(userId: string): Promise<{
  ok: boolean;
  used: number;
  limit: number;
}> {
  const limit = dailyLimit();
  const date = today();

  const usage = await prisma.aiUsage.upsert({
    where: { userId_date: { userId, date } },
    create: { userId, date, requests: 1, tokens: 0 },
    update: { requests: { increment: 1 } },
  });

  return {
    ok: usage.requests <= limit,
    used: usage.requests,
    limit,
  };
}

export async function recordTokens(userId: string, tokens: number) {
  if (!tokens) return;
  try {
    await prisma.aiUsage.update({
      where: { userId_date: { userId, date: today() } },
      data: { tokens: { increment: tokens } },
    });
  } catch {
    // Usage row is best-effort only.
  }
}
