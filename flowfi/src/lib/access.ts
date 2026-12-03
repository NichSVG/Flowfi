import { prisma } from "./prisma";
import type { Prisma } from "@/generated/prisma/client";

export type HouseholdRole = "owner" | "admin" | "member";

export interface MembershipContext {
  id: string;
  householdId: string;
  userId: string;
  role: string;
  shareStats: boolean;
}

export function isManager(role: string | null | undefined): boolean {
  return role === "owner" || role === "admin";
}

export async function getMembership(
  userId: string,
  householdId: string
): Promise<MembershipContext | null> {
  const member = await prisma.householdMember.findUnique({
    where: { householdId_userId: { householdId, userId } },
    select: {
      id: true,
      householdId: true,
      userId: true,
      role: true,
      shareStats: true,
    },
  });
  return member;
}

export async function getActiveHousehold(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      activeHouseholdId: true,
      activeHousehold: {
        select: {
          id: true,
          name: true,
          ownerId: true,
          inviteCode: true,
          inviteExpiresAt: true,
          members: {
            select: {
              id: true,
              userId: true,
              role: true,
              shareStats: true,
              joinedAt: true,
              user: { select: { id: true, name: true, image: true } },
            },
          },
        },
      },
    },
  });

  if (!user?.activeHouseholdId || !user.activeHousehold) return null;

  const membership = user.activeHousehold.members.find((m) => m.userId === userId);
  if (!membership) return null;

  return {
    ...user.activeHousehold,
    membership,
  };
}

export async function setActiveHousehold(userId: string, householdId: string | null) {
  if (householdId) {
    const membership = await getMembership(userId, householdId);
    if (!membership) return false;
  }

  await prisma.user.update({
    where: { id: userId },
    data: { activeHouseholdId: householdId },
  });
  return true;
}

export async function logHouseholdActivity(
  householdId: string,
  actorId: string | null,
  type: string,
  message: string,
  data?: Record<string, unknown>
) {
  try {
    await prisma.householdActivity.create({
      data: {
        householdId,
        actorId,
        type,
        message,
        data: data ? (data as unknown as Prisma.InputJsonValue) : undefined,
      },
    });
  } catch (error) {
    console.error("Failed to log household activity:", error);
  }
}

export function generateInviteCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  const bytes = new Uint8Array(10);
  crypto.getRandomValues(bytes);
  for (const byte of bytes) {
    code += alphabet[byte % alphabet.length];
  }
  return code;
}

export function inviteExpiry(days = 7): Date {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}
