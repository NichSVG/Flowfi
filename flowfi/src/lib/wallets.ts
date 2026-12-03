import { prisma } from "./prisma";
import { roundMoney, toNumber } from "./money";

export interface WalletBalance {
  id: string;
  name: string;
  type: string;
  currency: string;
  isLiability: boolean;
  isArchived: boolean;
  color: string | null;
  icon: string | null;
  initialBalance: number;
  income: number;
  expenses: number;
  transfersIn: number;
  transfersOut: number;
  balance: number;
}

export async function ensureDefaultWallet(userId: string) {
  const existing = await prisma.wallet.findFirst({
    where: { userId, isArchived: false },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  if (existing) {
    await prisma.transaction.updateMany({
      where: { userId, walletId: null },
      data: { walletId: existing.id },
    });
    return existing;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { currency: true },
  });

  const wallet = await prisma.wallet.create({
    data: {
      userId,
      name: "Main Wallet",
      type: "bank",
      currency: user?.currency || "IDR",
      initialBalance: 0,
      sortOrder: 0,
    },
  });

  await prisma.transaction.updateMany({
    where: { userId, walletId: null },
    data: { walletId: wallet.id },
  });

  return wallet;
}

export async function getWalletBalances(userId: string): Promise<WalletBalance[]> {
  await ensureDefaultWallet(userId);

  const wallets = await prisma.wallet.findMany({
    where: { userId },
    orderBy: [{ isArchived: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
  });

  const [transactionGroups, outgoingGroups, incomingGroups] = await Promise.all([
    prisma.transaction.groupBy({
      by: ["walletId", "type"],
      where: { userId, walletId: { not: null } },
      _sum: { amount: true },
    }),
    prisma.transfer.groupBy({
      by: ["fromWalletId"],
      where: { userId },
      _sum: { amount: true },
    }),
    prisma.transfer.groupBy({
      by: ["toWalletId"],
      where: { userId },
      _sum: { amount: true },
    }),
  ]);

  return wallets.map((wallet) => {
    const income = transactionGroups.find(
      (group) => group.walletId === wallet.id && group.type === "income"
    );
    const expenses = transactionGroups.find(
      (group) => group.walletId === wallet.id && group.type === "expense"
    );
    const outgoing = outgoingGroups.find((group) => group.fromWalletId === wallet.id);
    const incoming = incomingGroups.find((group) => group.toWalletId === wallet.id);

    const incomeAmount = toNumber(income?._sum.amount);
    const expenseAmount = toNumber(expenses?._sum.amount);
    const transferOut = toNumber(outgoing?._sum.amount);
    const transferIn = toNumber(incoming?._sum.amount);
    const initial = toNumber(wallet.initialBalance);

    const balance = wallet.isLiability
      ? roundMoney(initial + expenseAmount - incomeAmount + transferOut - transferIn)
      : roundMoney(initial + incomeAmount - expenseAmount + transferIn - transferOut);

    return {
      id: wallet.id,
      name: wallet.name,
      type: wallet.type,
      currency: wallet.currency,
      isLiability: wallet.isLiability,
      isArchived: wallet.isArchived,
      color: wallet.color,
      icon: wallet.icon,
      initialBalance: initial,
      income: incomeAmount,
      expenses: expenseAmount,
      transfersIn: transferIn,
      transfersOut: transferOut,
      balance,
    };
  });
}

export function summarizeBalances(balances: WalletBalance[]) {
  let assets = 0;
  let liabilities = 0;

  for (const wallet of balances) {
    if (wallet.isArchived) continue;
    if (wallet.isLiability) {
      liabilities += Math.max(wallet.balance, 0);
    } else {
      assets += wallet.balance;
    }
  }

  return {
    assets: roundMoney(assets),
    liabilities: roundMoney(liabilities),
    netWorth: roundMoney(assets - liabilities),
  };
}

export async function getNetWorth(userId: string) {
  const balances = await getWalletBalances(userId);
  return {
    ...summarizeBalances(balances),
    wallets: balances,
  };
}

export async function getNetWorthHistory(userId: string, months = 12) {
  await ensureDefaultWallet(userId);

  const wallets = await prisma.wallet.findMany({
    where: { userId, isArchived: false },
    select: { id: true, initialBalance: true, isLiability: true },
  });

  let initialNetWorth = 0;
  for (const wallet of wallets) {
    const value = toNumber(wallet.initialBalance);
    initialNetWorth += wallet.isLiability ? -value : value;
  }

  const activeWalletIds = wallets.map((wallet) => wallet.id);
  const transactions = await prisma.transaction.findMany({
    where: {
      userId,
      walletId: { in: activeWalletIds },
    },
    select: { amount: true, type: true, date: true },
    orderBy: { date: "asc" },
  });

  const now = new Date();
  const series: Array<{
    month: string;
    netWorth: number;
    change: number;
  }> = [];

  const count = Math.max(1, Math.min(months, 60));
  for (let i = count - 1; i >= 0; i--) {
    const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59, 999);

    let netWorth = initialNetWorth;
    for (const transaction of transactions) {
      if (new Date(transaction.date) > monthEnd) break;
      const amount = toNumber(transaction.amount);
      netWorth += transaction.type === "income" ? amount : -amount;
    }

    const previous = series.length > 0 ? series[series.length - 1].netWorth : initialNetWorth;
    series.push({
      month: monthStart.toLocaleString("default", { month: "short", year: "numeric" }),
      netWorth: roundMoney(netWorth),
      change: roundMoney(netWorth - previous),
    });
  }

  return series;
}
