import { prisma } from "@/lib/prisma";
import { getActiveHousehold } from "@/lib/access";
import { getSpendingAnalysis, calculateHealthScore } from "@/lib/gamification";
import { getNetWorth } from "@/lib/wallets";
import { roundMoney, toNumber } from "@/lib/money";

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export async function buildFinancialContext(userId: string): Promise<string> {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, currency: true },
  });

  const [
    income,
    expenses,
    categoryGroups,
    budgets,
    goals,
    recentTransactions,
    netWorth,
    analysis,
    healthScore,
    household,
    categories,
  ] = await Promise.all([
    prisma.transaction.aggregate({
      where: { userId, type: "income", date: { gte: startOfMonth, lte: endOfMonth } },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: { userId, type: "expense", date: { gte: startOfMonth, lte: endOfMonth } },
      _sum: { amount: true },
    }),
    prisma.transaction.groupBy({
      by: ["categoryId"],
      where: { userId, type: "expense", date: { gte: startOfMonth, lte: endOfMonth } },
      _sum: { amount: true },
      orderBy: { _sum: { amount: "desc" } },
      take: 8,
    }),
    prisma.budget.findMany({
      where: { userId },
      include: { category: { select: { id: true, name: true, parentId: true } } },
      take: 20,
    }),
    prisma.goal.findMany({
      where: { userId },
      select: {
        name: true,
        targetAmount: true,
        currentAmount: true,
        deadline: true,
        status: true,
      },
      take: 10,
    }),
    prisma.transaction.findMany({
      where: { userId },
      select: {
        amount: true,
        type: true,
        description: true,
        date: true,
        category: { select: { name: true } },
        wallet: { select: { name: true } },
      },
      orderBy: { date: "desc" },
      take: 15,
    }),
    getNetWorth(userId),
    getSpendingAnalysis(userId),
    calculateHealthScore(userId),
    getActiveHousehold(userId),
    prisma.category.findMany({
      where: { OR: [{ userId }, { isDefault: true }] },
      select: { id: true, name: true, parentId: true },
    }),
  ]);

  const categoryName = (id: string) =>
    categories.find((category) => category.id === id)?.name || "Uncategorized";

  const monthlyIncome = toNumber(income._sum.amount);
  const monthlyExpenses = toNumber(expenses._sum.amount);
  const savingsRate =
    monthlyIncome > 0 ? roundMoney(((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100) : 0;

  const trend: Array<{ month: string; income: number; expenses: number }> = [];
  for (let i = 5; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59, 999);
    const [monthIncome, monthExpense] = await Promise.all([
      prisma.transaction.aggregate({
        where: { userId, type: "income", date: { gte: start, lte: end } },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: { userId, type: "expense", date: { gte: start, lte: end } },
        _sum: { amount: true },
      }),
    ]);
    trend.push({
      month: monthKey(start),
      income: toNumber(monthIncome._sum.amount),
      expenses: toNumber(monthExpense._sum.amount),
    });
  }

  const categorySpending = categoryGroups.map((group) => ({
    category: categoryName(group.categoryId),
    amount: toNumber(group._sum.amount),
  }));

  const spentByCategory = new Map<string, number>();
  for (const group of categoryGroups) {
    spentByCategory.set(group.categoryId, toNumber(group._sum.amount));
  }

  const budgetSummary = budgets.map((budget) => {
    const childIds = categories
      .filter((category) => category.parentId === budget.categoryId)
      .map((category) => category.id);
    const spent = [budget.categoryId, ...childIds].reduce(
      (total, id) => total + (spentByCategory.get(id) || 0),
      0
    );
    return {
      category: budget.category?.name || "Unknown",
      limit: toNumber(budget.amount),
      spent: roundMoney(spent),
      period: budget.period,
      shared: Boolean(budget.householdId),
    };
  });

  const goalSummary = goals.map((goal) => ({
    name: goal.name,
    target: toNumber(goal.targetAmount),
    current: toNumber(goal.currentAmount),
    deadline: goal.deadline ? new Date(goal.deadline).toISOString().slice(0, 10) : null,
    status: goal.status,
    shared: false,
  }));

  const context: Record<string, unknown> = {
    today: now.toISOString().slice(0, 10),
    currency: user?.currency || "IDR",
    userName: user?.name || null,
    personal: {
      monthlyIncome,
      monthlyExpenses,
      monthlySavings: roundMoney(monthlyIncome - monthlyExpenses),
      savingsRatePercent: savingsRate,
      healthScore,
      netWorth: {
        assets: netWorth.assets,
        liabilities: netWorth.liabilities,
        netWorth: netWorth.netWorth,
      },
      wallets: netWorth.wallets
        .filter((wallet) => !wallet.isArchived)
        .map((wallet) => ({
          name: wallet.name,
          type: wallet.type,
          balance: wallet.balance,
          isLiability: wallet.isLiability,
        })),
      spendingChangePercent: analysis.changePercent,
      topCategory: analysis.topCategory,
      topCategoryAmount: analysis.topCategoryAmount,
      categorySpending,
      sixMonthTrend: trend,
      budgets: budgetSummary,
      goals: goalSummary,
      recentTransactions: recentTransactions.map((transaction) => ({
        date: new Date(transaction.date).toISOString().slice(0, 10),
        type: transaction.type,
        amount: toNumber(transaction.amount),
        description: (transaction.description || "").slice(0, 80),
        category: transaction.category?.name || null,
        wallet: transaction.wallet?.name || null,
      })),
    },
    household: null,
  };

  if (household) {
    const memberIds = household.members.map((member) => member.userId);
    const [sharedBudgets, sharedGoals, sharedTransactions] = await Promise.all([
      prisma.budget.count({ where: { householdId: household.id } }),
      prisma.goal.count({ where: { householdId: household.id } }),
      prisma.transaction.findMany({
        where: {
          householdId: household.id,
          visibility: "household",
          date: { gte: startOfMonth, lte: endOfMonth },
        },
        select: { amount: true, type: true, date: true, category: { select: { name: true } } },
        orderBy: { date: "desc" },
        take: 50,
      }),
    ]);

    const sharedIncome = sharedTransactions
      .filter((transaction) => transaction.type === "income")
      .reduce((total, transaction) => total + toNumber(transaction.amount), 0);
    const sharedExpenses = sharedTransactions
      .filter((transaction) => transaction.type === "expense")
      .reduce((total, transaction) => total + toNumber(transaction.amount), 0);

    context.household = {
      name: household.name,
      role: household.membership.role,
      members: household.members.map((member) => ({
        name: member.user.name || "Member",
        role: member.role,
        shareStats: member.shareStats,
      })),
      memberCount: memberIds.length,
      sharedBudgets,
      sharedGoals,
      sharedIncomeThisMonth: roundMoney(sharedIncome),
      sharedExpensesThisMonth: roundMoney(sharedExpenses),
    };
  }

  return JSON.stringify(context);
}
