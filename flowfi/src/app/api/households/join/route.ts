import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logHouseholdActivity } from "@/lib/access";
import { getClientIp, rateLimit, rateLimitResponse, sanitizeText } from "@/lib/security";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const limited = rateLimit(
      `household-join:${session.user.id}:${getClientIp(req)}`,
      10,
      10 * 60 * 1000
    );
    if (!limited.ok) return rateLimitResponse(limited.retryAfter);

    const body = await req.json();
    const code = sanitizeText(body.code, 20)?.toUpperCase();
    if (!code) {
      return NextResponse.json({ error: "Invite code is required" }, { status: 400 });
    }

    const household = await prisma.household.findUnique({
      where: { inviteCode: code },
      select: {
        id: true,
        name: true,
        inviteExpiresAt: true,
      },
    });

    if (!household) {
      return NextResponse.json({ error: "Invalid invite code" }, { status: 404 });
    }

    if (household.inviteExpiresAt && household.inviteExpiresAt < new Date()) {
      return NextResponse.json(
        { error: "This invite code has expired. Ask an admin to rotate it." },
        { status: 400 }
      );
    }

    const existing = await prisma.householdMember.findUnique({
      where: {
        householdId_userId: {
          householdId: household.id,
          userId: session.user.id,
        },
      },
    });

    if (existing) {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { activeHouseholdId: household.id },
      });
      return NextResponse.json({
        message: "You are already a member of this household",
        householdId: household.id,
      });
    }

    await prisma.householdMember.create({
      data: {
        householdId: household.id,
        userId: session.user.id,
        role: "member",
      },
    });

    await prisma.user.update({
      where: { id: session.user.id },
      data: { activeHouseholdId: household.id },
    });

    await logHouseholdActivity(
      household.id,
      session.user.id,
      "member_joined",
      "A new member joined the household"
    );

    return NextResponse.json({
      message: `Joined ${household.name}`,
      householdId: household.id,
    });
  } catch (error) {
    console.error("Error joining household:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
