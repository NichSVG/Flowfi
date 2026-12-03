import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getMembership } from "@/lib/access";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: Request, { params }: RouteContext) {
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

    const currentUserId = session.user.id;
    const members = await prisma.householdMember.findMany({
      where: { householdId: id, shareStats: true },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
            userStats: {
              select: {
                xp: true,
                level: true,
                currentStreak: true,
                longestStreak: true,
                healthScore: true,
                totalTransactions: true,
              },
            },
          },
        },
      },
    });

    const leaderboard = members
      .map((member) => {
        const stats = member.user.userStats;
        return {
          userId: member.userId,
          name: member.user.name || "Member",
          xp: stats?.xp || 0,
          level: stats?.level || 1,
          currentStreak: stats?.currentStreak || 0,
          longestStreak: stats?.longestStreak || 0,
          healthScore: stats?.healthScore || 0,
          totalTransactions: stats?.totalTransactions || 0,
          isCurrentUser: member.userId === currentUserId,
        };
      })
      .sort((a, b) => b.xp - a.xp);

    return NextResponse.json({
      leaderboard,
      optedIn: membership.shareStats,
    });
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
