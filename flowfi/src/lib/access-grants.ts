import { prisma } from "./prisma";

export function isBillingEnabled(): boolean {
  return process.env.BILLING_ENABLED === "true";
}

export function trialDays(): number {
  return Math.max(Number(process.env.TRIAL_DAYS) || 14, 1);
}

export function grandfatherBeta(): boolean {
  return process.env.GRANDFATHER_BETA !== "false";
}

export function betaEndsAt(): Date | null {
  const raw = process.env.BETA_ENDS_AT;
  if (!raw) return null;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date;
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export async function ensureAccessGrant(userId: string) {
  const now = new Date();

  const active = await prisma.accessGrant.findFirst({
    where: {
      userId,
      status: "active",
      OR: [{ endsAt: null }, { endsAt: { gt: now } }],
    },
    orderBy: { createdAt: "desc" },
  });

  if (active) return active;

  if (!isBillingEnabled()) {
    return prisma.accessGrant.create({
      data: {
        userId,
        type: "beta",
        status: "active",
        source: "registration",
        endsAt: betaEndsAt(),
      },
    });
  }

  // Only brand-new users get a trial. Do not extend or recreate an expired one.
  const anyGrant = await prisma.accessGrant.findFirst({
    where: { userId },
    select: { id: true },
  });
  if (anyGrant) return null;

  return prisma.accessGrant.create({
    data: {
      userId,
      type: "trial",
      status: "active",
      source: "registration",
      startsAt: now,
      endsAt: addDays(now, trialDays()),
    },
  });
}

export async function getAccessStatus(userId: string) {
  const now = new Date();

  if (!isBillingEnabled()) {
    const beta = await prisma.accessGrant.findFirst({
      where: {
        userId,
        status: "active",
        OR: [{ endsAt: null }, { endsAt: { gt: now } }],
      },
      orderBy: { createdAt: "desc" },
    });
    return { allowed: true, reason: "beta" as const, grant: beta };
  }

  if (grandfatherBeta()) {
    const legacy = await prisma.accessGrant.findFirst({
      where: { userId, type: "beta" },
      orderBy: { createdAt: "desc" },
    });
    if (legacy) {
      return { allowed: true, reason: "grandfathered" as const, grant: legacy };
    }
  }

  const active = await prisma.accessGrant.findFirst({
    where: {
      userId,
      status: "active",
      OR: [{ endsAt: null }, { endsAt: { gt: now } }],
    },
    orderBy: { createdAt: "desc" },
  });

  return active
    ? { allowed: true, reason: active.type, grant: active }
    : { allowed: false, reason: "none", grant: null };
}
