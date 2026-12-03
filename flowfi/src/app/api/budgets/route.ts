import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addXp, checkAchievements, XP_REWARDS, ensureUserStats } from "@/lib/gamification";
import { parsePositiveAmount, parseDate } from "@/lib/security";
import { getMembership } from "@/lib/access";

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { searchParams } = new URL(req.url);
    const monthParam = searchParams.get("month");

    // Get all available months with transactions
    const transactions = await prisma.transaction.findMany({
      where: { userId },
      select: { date: true },
      orderBy: { date: "asc" },
    });

    const availableMonths = new Set<string>();
    transactions.forEach((t) => {
      const d = new Date(t.date);
      availableMonths.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
    });

    const monthsList = Array.from(availableMonths).sort();

    // Determine target month
    let targetDate: Date;
    if (monthParam && availableMonths.has(monthParam)) {
      const [year, month] = monthParam.split("-").map(Number);
      targetDate = new Date(year, month - 1, 1);
    } else if (monthsList.length > 0) {
      const [year, month] = monthsList[monthsList.length - 1].split("-").map(Number);
      targetDate = new Date(year, month - 1, 1);
    } else {
      targetDate = new Date();
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { activeHouseholdId: true },
    });
    const activeHouseholdId = user?.activeHouseholdId || null;

    const budgets = await prisma.budget.findMany({
      where: {
        OR: [
          { userId },
          ...(activeHouseholdId ? [{ householdId: activeHouseholdId }] : []),
        ],
      },
      include: { category: true },
      orderBy: { createdAt: "desc" },
    });

    let categoryOwnerIds = [userId];
    if (activeHouseholdId) {
      const members = await prisma.householdMember.findMany({
        where: { householdId: activeHouseholdId },
        select: { userId: true },
      });
      categoryOwnerIds = members.map((member) => member.userId);
    }

    // Get all categories to build parent-child relationships
    const allCategories = await prisma.category.findMany({
      where: {
        OR: [
          { userId: { in: categoryOwnerIds } },
          { isDefault: true },
        ],
      },
    });

    // Calculate spent amounts for each budget based on the appropriate period
    const budgetsWithSpent = await Promise.all(
      budgets.map(async (budget) => {
        let periodStart: Date;
        let periodEnd: Date;

        const startDate = new Date(budget.startDate);

        if (budget.period === "weekly") {
          const daysDiff = Math.floor((targetDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
          const weeksDiff = Math.floor(daysDiff / 7);
          periodStart = new Date(startDate);
          periodStart.setDate(periodStart.getDate() + weeksDiff * 7);
          periodEnd = new Date(periodStart);
          periodEnd.setDate(periodEnd.getDate() + 6);
        } else if (budget.period === "yearly") {
          periodStart = new Date(targetDate.getFullYear(), startDate.getMonth(), startDate.getDate());
          if (periodStart > targetDate) {
            periodStart.setFullYear(periodStart.getFullYear() - 1);
          }
          periodEnd = new Date(periodStart);
          periodEnd.setFullYear(periodEnd.getFullYear() + 1);
          periodEnd.setDate(periodEnd.getDate() - 1);
        } else {
          // Monthly
          periodStart = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);
          periodEnd = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0);
        }

        // Get the budget category and its subcategories
        const budgetCategoryId = budget.categoryId;
        const subcategoryIds = allCategories
          .filter(c => c.parentId === budgetCategoryId)
          .map(c => c.id);
        const allCategoryIds = [budgetCategoryId, ...subcategoryIds];

        // Query transactions for the budget category AND all its subcategories.
        // Shared budgets aggregate the whole household; personal budgets stay personal.
        const result = await prisma.transaction.aggregate({
          where: {
            ...(budget.householdId
              ? {
                  householdId: budget.householdId,
                  visibility: "household",
                }
              : { userId }),
            categoryId: { in: allCategoryIds },
            type: "expense",
            date: {
              gte: periodStart,
              lte: periodEnd,
            },
          },
          _sum: { amount: true },
        });

        return {
          ...budget,
          spent: Number(result._sum.amount) || 0,
          currentPeriodStart: periodStart.toISOString(),
          currentPeriodEnd: periodEnd.toISOString(),
        };
      })
    );

    const currentMonthKey = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, "0")}`;
    const currentMonthIndex = monthsList.indexOf(currentMonthKey);

    return NextResponse.json({
      budgets: budgetsWithSpent,
      currentMonth: targetDate.toLocaleString("default", { month: "long", year: "numeric" }),
      currentMonthKey,
      availableMonths: monthsList,
      hasPrevMonth: currentMonthIndex > 0,
      hasNextMonth: currentMonthIndex < monthsList.length - 1,
    });
  } catch (error) {
    console.error("Error fetching budgets:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await req.json();
    const { amount, period, categoryId, startDate, householdId } = body;

    const parsedAmount = parsePositiveAmount(amount);
    if (parsedAmount === null) {
      return NextResponse.json(
        { error: "A valid positive amount is required" },
        { status: 400 }
      );
    }

    if (typeof categoryId !== "string" || !categoryId) {
      return NextResponse.json(
        { error: "Category is required" },
        { status: 400 }
      );
    }

    let resolvedHouseholdId: string | null = null;
    if (typeof householdId === "string" && householdId) {
      const membership = await getMembership(userId, householdId);
      if (!membership) {
        return NextResponse.json({ error: "Invalid household" }, { status: 403 });
      }
      resolvedHouseholdId = householdId;
    }

    let categoryOwnerIds = [userId];
    if (resolvedHouseholdId) {
      const members = await prisma.householdMember.findMany({
        where: { householdId: resolvedHouseholdId },
        select: { userId: true },
      });
      categoryOwnerIds = members.map((member) => member.userId);
    }

    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        OR: [
          { userId: { in: categoryOwnerIds } },
          { isDefault: true, userId: null },
        ],
      },
      select: { id: true },
    });

    if (!category) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    }

    const budget = await prisma.budget.create({
      data: {
        amount: parsedAmount,
        period: period || "monthly",
        startDate: parseDate(startDate) ?? new Date(),
        userId,
        categoryId,
        householdId: resolvedHouseholdId,
      },
      include: { category: true },
    });

    // Gamification: award XP
    try {
      await ensureUserStats(userId);
      await addXp(userId, XP_REWARDS.ADD_BUDGET, "budget:added");
      await checkAchievements(userId);
    } catch (e) {
      console.error("Gamification error (non-blocking):", e);
    }

    return NextResponse.json(budget, { status: 201 });
  } catch (error) {
    console.error("Error creating budget:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
