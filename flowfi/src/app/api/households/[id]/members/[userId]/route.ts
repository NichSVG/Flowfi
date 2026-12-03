import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getMembership, isManager, logHouseholdActivity } from "@/lib/access";

type RouteContext = { params: Promise<{ id: string; userId: string }> };

export async function PATCH(req: Request, { params }: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, userId } = await params;
    const membership = await getMembership(session.user.id, id);
    if (!membership) {
      return NextResponse.json({ error: "Household not found" }, { status: 404 });
    }

    const target = await prisma.householdMember.findUnique({
      where: { householdId_userId: { householdId: id, userId } },
    });
    if (!target) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

    const body = await req.json();
    const data: Record<string, unknown> = {};

    if (body.shareStats !== undefined) {
      if (session.user.id !== userId && !isManager(membership.role)) {
        return NextResponse.json({ error: "Not allowed" }, { status: 403 });
      }
      data.shareStats = body.shareStats === true;
    }

    if (body.role !== undefined) {
      if (!isManager(membership.role)) {
        return NextResponse.json({ error: "Only managers can change roles" }, { status: 403 });
      }
      if (target.role === "owner") {
        return NextResponse.json({ error: "The owner role cannot be changed" }, { status: 400 });
      }
      const role = body.role === "admin" ? "admin" : "member";
      data.role = role;
    }

    const updated = await prisma.householdMember.update({
      where: { id: target.id },
      data,
    });

    return NextResponse.json({ member: updated });
  } catch (error) {
    console.error("Error updating member:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, userId } = await params;
    const membership = await getMembership(session.user.id, id);
    if (!membership || !isManager(membership.role)) {
      return NextResponse.json({ error: "Only household managers can remove members" }, { status: 403 });
    }

    const target = await prisma.householdMember.findUnique({
      where: { householdId_userId: { householdId: id, userId } },
    });
    if (!target) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }
    if (target.role === "owner") {
      return NextResponse.json({ error: "The owner cannot be removed" }, { status: 400 });
    }

    await prisma.$transaction([
      prisma.householdMember.delete({ where: { id: target.id } }),
      prisma.user.updateMany({
        where: { id: userId, activeHouseholdId: id },
        data: { activeHouseholdId: null },
      }),
    ]);

    await logHouseholdActivity(id, session.user.id, "member_removed", "A member was removed");

    return NextResponse.json({ message: "Member removed" });
  } catch (error) {
    console.error("Error removing member:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
