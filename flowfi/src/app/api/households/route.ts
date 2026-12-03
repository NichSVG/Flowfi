import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  generateInviteCode,
  inviteExpiry,
  logHouseholdActivity,
} from "@/lib/access";
import { sanitizeText } from "@/lib/security";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { activeHouseholdId: true },
    });

    const memberships = await prisma.householdMember.findMany({
      where: { userId: session.user.id },
      include: {
        household: {
          select: {
            id: true,
            name: true,
            ownerId: true,
            inviteCode: true,
            inviteExpiresAt: true,
            _count: { select: { members: true } },
          },
        },
      },
      orderBy: { joinedAt: "asc" },
    });

    const households = memberships.map((membership) => ({
      id: membership.id,
      role: membership.role,
      shareStats: membership.shareStats,
      joinedAt: membership.joinedAt,
      household: {
        id: membership.household.id,
        name: membership.household.name,
        ownerId: membership.household.ownerId,
        memberCount: membership.household._count.members,
        inviteCode:
          membership.role === "owner" || membership.role === "admin"
            ? membership.household.inviteCode
            : null,
        inviteExpiresAt: membership.household.inviteExpiresAt,
      },
    }));

    const activeHousehold =
      households.find((entry) => entry.household.id === user?.activeHouseholdId) ||
      null;

    return NextResponse.json({
      households,
      activeHousehold: activeHousehold
        ? { ...activeHousehold.household, role: activeHousehold.role }
        : null,
    });
  } catch (error) {
    console.error("Error fetching households:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const name = sanitizeText(body.name, 80);
    if (!name) {
      return NextResponse.json({ error: "Household name is required" }, { status: 400 });
    }

    let inviteCode = generateInviteCode();
    for (let attempt = 0; attempt < 5; attempt++) {
      const existing = await prisma.household.findUnique({ where: { inviteCode } });
      if (!existing) break;
      inviteCode = generateInviteCode();
    }

    const household = await prisma.household.create({
      data: {
        name,
        ownerId: session.user.id,
        inviteCode,
        inviteExpiresAt: inviteExpiry(),
        members: {
          create: { userId: session.user.id, role: "owner" },
        },
      },
      include: {
        members: true,
        _count: { select: { members: true } },
      },
    });

    await prisma.user.update({
      where: { id: session.user.id },
      data: { activeHouseholdId: household.id },
    });

    await logHouseholdActivity(
      household.id,
      session.user.id,
      "household_created",
      `${name} was created`
    );

    return NextResponse.json(
      {
        household: {
          id: household.id,
          name: household.name,
          ownerId: household.ownerId,
          inviteCode: household.inviteCode,
          inviteExpiresAt: household.inviteExpiresAt,
          memberCount: household._count.members,
        },
        role: "owner",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating household:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
