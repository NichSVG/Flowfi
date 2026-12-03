import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getMembership, logHouseholdActivity } from "@/lib/access";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const membership = await getMembership(session.user.id, id);
    if (!membership) {
      return NextResponse.json({ error: "Household not found" }, { status: 404 });
    }
    if (membership.role === "owner") {
      return NextResponse.json(
        { error: "Transfer ownership or delete the household before leaving" },
        { status: 400 }
      );
    }

    await prisma.$transaction([
      prisma.householdMember.delete({ where: { id: membership.id } }),
      prisma.user.update({
        where: { id: session.user.id },
        data: { activeHouseholdId: null },
      }),
    ]);

    await logHouseholdActivity(id, session.user.id, "member_left", "A member left the household");

    return NextResponse.json({ message: "You left the household" });
  } catch (error) {
    console.error("Error leaving household:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
