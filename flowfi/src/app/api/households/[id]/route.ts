import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getMembership, isManager, logHouseholdActivity } from "@/lib/access";
import { sanitizeText } from "@/lib/security";
import { roundMoney, toNumber } from "@/lib/money";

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

    const household = await prisma.household.findUnique({
      where: { id },
      include: {
        members: {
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
                    healthScore: true,
                  },
                },
              },
            },
          },
          orderBy: { joinedAt: "asc" },
        },
        activities: {
          orderBy: { createdAt: "desc" },
          take: 20,
        },
        budgets: {
          include: { category: { select: { id: true, name: true, color: true } } },
          orderBy: { createdAt: "desc" },
        },
        goals: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!household) {
      return NextResponse.json({ error: "Household not found" }, { status: 404 });
    }

    const memberIds = household.members.map((member) => member.userId);
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const [categories, sharedTransactions, sharedHistory] = await Promise.all([
      prisma.category.findMany({
        where: { OR: [{ userId: { in: memberIds } }, { isDefault: true }] },
        select: { id: true, parentId: true },
      }),
      prisma.transaction.findMany({
        where: {
          householdId: id,
          visibility: "household",
          date: { gte: startOfMonth, lte: endOfMonth },
        },
        include: {
          category: { select: { name: true, color: true } },
          user: { select: { id: true, name: true } },
          paidBy: { select: { id: true, name: true } },
        },
        orderBy: { date: "desc" },
      }),
      prisma.transaction.findMany({
        where: { householdId: id, visibility: "household" },
        select: { amount: true, type: true, date: true },
      }),
    ]);

    const budgetSummaries = await Promise.all(
      household.budgets.map(async (budget) => {
        const childIds = categories
          .filter((category) => category.parentId === budget.categoryId)
          .map((category) => category.id);
        const spent = sharedTransactions
          .filter(
            (transaction) =>
              transaction.categoryId === budget.categoryId ||
              childIds.includes(transaction.categoryId)
          )
          .reduce((total, transaction) => total + toNumber(transaction.amount), 0);

        return {
          id: budget.id,
          amount: toNumber(budget.amount),
          period: budget.period,
          category: budget.category,
          spent: roundMoney(spent),
        };
      })
    );

    const sharedIncome = sharedTransactions
      .filter((transaction) => transaction.type === "income")
      .reduce((total, transaction) => total + toNumber(transaction.amount), 0);
    const sharedExpenses = sharedTransactions
      .filter((transaction) => transaction.type === "expense")
      .reduce((total, transaction) => total + toNumber(transaction.amount), 0);

    const monthKeys = new Set<string>();
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthKeys.add(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`);
    }

    const trend = Array.from(monthKeys).map((key) => {
      const [year, month] = key.split("-").map(Number);
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 0, 23, 59, 59, 999);
      let income = 0;
      let expenses = 0;
      for (const transaction of sharedHistory) {
        const date = new Date(transaction.date);
        if (date < start || date > end) continue;
        if (transaction.type === "income") income += toNumber(transaction.amount);
        else expenses += toNumber(transaction.amount);
      }
      return { month: key, income: roundMoney(income), expenses: roundMoney(expenses) };
    });

    return NextResponse.json({
      household: {
        id: household.id,
        name: household.name,
        ownerId: household.ownerId,
        inviteCode: isManager(membership.role) ? household.inviteCode : null,
        inviteExpiresAt: household.inviteExpiresAt,
        createdAt: household.createdAt,
      },
      role: membership.role,
      shareStats: membership.shareStats,
      currentUserId: session.user.id,
      members: household.members.map((member) => ({
        id: member.id,
        userId: member.userId,
        role: member.role,
        shareStats: member.shareStats,
        joinedAt: member.joinedAt,
        user: member.user,
      })),
      budgets: budgetSummaries,
      goals: household.goals.map((goal) => ({
        id: goal.id,
        name: goal.name,
        targetAmount: toNumber(goal.targetAmount),
        currentAmount: toNumber(goal.currentAmount),
        deadline: goal.deadline,
        color: goal.color,
        status: goal.status,
      })),
      transactions: sharedTransactions.slice(0, 20).map((transaction) => ({
        id: transaction.id,
        amount: toNumber(transaction.amount),
        type: transaction.type,
        description: transaction.description,
        date: transaction.date,
        category: transaction.category,
        user: transaction.user,
        paidBy: transaction.paidBy,
      })),
      summary: {
        memberCount: household.members.length,
        sharedIncome: roundMoney(sharedIncome),
        sharedExpenses: roundMoney(sharedExpenses),
        sharedNet: roundMoney(sharedIncome - sharedExpenses),
      },
      trend,
      activities: household.activities,
    });
  } catch (error) {
    console.error("Error fetching household:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const membership = await getMembership(session.user.id, id);
    if (!membership || !isManager(membership.role)) {
      return NextResponse.json({ error: "Only household managers can edit this" }, { status: 403 });
    }

    const body = await req.json();
    const name = sanitizeText(body.name, 80);
    if (!name) {
      return NextResponse.json({ error: "Household name is required" }, { status: 400 });
    }

    const updated = await prisma.household.update({
      where: { id },
      data: { name },
    });

    await logHouseholdActivity(id, session.user.id, "household_renamed", `Renamed to ${name}`);

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating household:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const membership = await getMembership(session.user.id, id);
    if (!membership || membership.role !== "owner") {
      return NextResponse.json({ error: "Only the owner can delete a household" }, { status: 403 });
    }

    await prisma.household.delete({ where: { id } });
    return NextResponse.json({ message: "Household deleted" });
  } catch (error) {
    console.error("Error deleting household:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
