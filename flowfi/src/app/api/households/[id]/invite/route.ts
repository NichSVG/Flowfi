import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  generateInviteCode,
  getMembership,
  inviteExpiry,
  isManager,
  logHouseholdActivity,
} from "@/lib/access";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const membership = await getMembership(session.user.id, id);
    if (!membership || !isManager(membership.role)) {
      return NextResponse.json({ error: "Only household managers can rotate invites" }, { status: 403 });
    }

    let inviteCode = generateInviteCode();
    for (let attempt = 0; attempt < 5; attempt++) {
      const existing = await prisma.household.findUnique({ where: { inviteCode } });
      if (!existing) break;
      inviteCode = generateInviteCode();
    }

    const expiresAt = inviteExpiry();
    await prisma.household.update({
      where: { id },
      data: { inviteCode, inviteExpiresAt: expiresAt },
    });

    await logHouseholdActivity(id, session.user.id, "invite_rotated", "Invite code was rotated");

    return NextResponse.json({ inviteCode, inviteExpiresAt: expiresAt });
  } catch (error) {
    console.error("Error rotating invite:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
