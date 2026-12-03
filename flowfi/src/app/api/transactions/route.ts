import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addXp, updateStreak, checkAchievements, checkDailyChallenges, XP_REWARDS, ensureUserStats } from "@/lib/gamification";
import { isValidTransactionType, parseDate, parsePositiveAmount, sanitizeText } from "@/lib/security";
import { ensureDefaultWallet } from "@/lib/wallets";
import { getMembership } from "@/lib/access";

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const rawLimit = searchParams.get("limit");
    const limit = rawLimit ? parseInt(rawLimit) : 0;
    const category = searchParams.get("category");
    const type = searchParams.get("type");
    const search = searchParams.get("search");
    const walletId = searchParams.get("walletId");
    const scope = searchParams.get("scope");

    const where: any = { userId: session.user.id };
    if (category && category !== "All") where.category = { name: category };
    if (type && type !== "all") where.type = type;
    if (walletId) where.walletId = walletId;
    if (scope === "household") {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { activeHouseholdId: true },
      });
      where.householdId = user?.activeHouseholdId || "__none__";
    }
    if (search) {
      where.OR = [
        { description: { contains: search, mode: "insensitive" } },
        { notes: { contains: search, mode: "insensitive" } },
      ];
    }

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: {
          category: true,
          wallet: { select: { id: true, name: true, color: true } },
        },
        orderBy: { date: "desc" },
        ...(limit > 0 ? { skip: (page - 1) * limit, take: limit } : {}),
      }),
      prisma.transaction.count({ where }),
    ]);

    return NextResponse.json({
      transactions,
      pagination: {
        page,
        limit: limit || total,
        total,
        totalPages: limit > 0 ? Math.ceil(total / limit) : 1,
      },
    });
  } catch (error) {
    console.error("Error fetching transactions:", error);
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

    const body = await req.json();
    const {
      amount,
      type,
      description,
      notes,
      date,
      paymentMethod,
      categoryId,
      walletId,
      householdId,
      visibility,
      paidByUserId,
    } = body;

    const parsedAmount = parsePositiveAmount(amount);
    if (parsedAmount === null) {
      return NextResponse.json(
        { error: "A valid positive amount is required" },
        { status: 400 }
      );
    }

    if (!isValidTransactionType(type)) {
      return NextResponse.json(
        { error: "Type must be either 'income' or 'expense'" },
        { status: 400 }
      );
    }

    if (typeof categoryId !== "string" || !categoryId) {
      return NextResponse.json(
        { error: "Category is required" },
        { status: 400 }
      );
    }

    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        OR: [{ userId: session.user.id }, { isDefault: true, userId: null }],
      },
      select: { id: true },
    });

    if (!category) {
      return NextResponse.json(
        { error: "Invalid category" },
        { status: 400 }
      );
    }

    const parsedDate = parseDate(date);

    let resolvedWalletId: string | null = null;
    if (typeof walletId === "string" && walletId) {
      const wallet = await prisma.wallet.findFirst({
        where: { id: walletId, userId: session.user.id },
        select: { id: true },
      });
      if (!wallet) {
        return NextResponse.json({ error: "Invalid wallet" }, { status: 400 });
      }
      resolvedWalletId = wallet.id;
    } else {
      const wallet = await ensureDefaultWallet(session.user.id);
      resolvedWalletId = wallet.id;
    }

    let resolvedHouseholdId: string | null = null;
    let resolvedPaidBy: string | null = null;
    if (typeof householdId === "string" && householdId) {
      const membership = await getMembership(session.user.id, householdId);
      if (!membership) {
        return NextResponse.json({ error: "Invalid household" }, { status: 403 });
      }
      resolvedHouseholdId = householdId;
      if (typeof paidByUserId === "string" && paidByUserId) {
        const payer = await prisma.householdMember.findUnique({
          where: {
            householdId_userId: { householdId, userId: paidByUserId },
          },
          select: { userId: true },
        });
        if (!payer) {
          return NextResponse.json(
            { error: "The selected payer is not a household member" },
            { status: 400 }
          );
        }
        resolvedPaidBy = paidByUserId;
      } else {
        resolvedPaidBy = session.user.id;
      }
    }

    const transaction = await prisma.transaction.create({
      data: {
        amount: parsedAmount,
        type,
        description: sanitizeText(description, 500),
        notes: sanitizeText(notes, 1000),
        date: parsedDate ?? new Date(),
        paymentMethod: sanitizeText(paymentMethod, 100),
        userId: session.user.id,
        categoryId,
        walletId: resolvedWalletId,
        householdId: resolvedHouseholdId,
        visibility: resolvedHouseholdId
          ? visibility === "private"
            ? "private"
            : "household"
          : "private",
        paidByUserId: resolvedPaidBy,
      },
      include: {
        category: true,
        wallet: { select: { id: true, name: true, color: true } },
      },
    });

    // Gamification: award XP and update streak
    try {
      await ensureUserStats(session.user.id);
      const xpAmount = type === "income" ? XP_REWARDS.ADD_INCOME : XP_REWARDS.ADD_TRANSACTION;
      await addXp(session.user.id, xpAmount, `transaction:${type}`);
      await prisma.userStats.update({
        where: { userId: session.user.id },
        data: { totalTransactions: { increment: 1 } },
      });
      await updateStreak(session.user.id);
      await checkAchievements(session.user.id);
      await checkDailyChallenges(session.user.id);
    } catch (e) {
      console.error("Gamification error (non-blocking):", e);
    }

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    console.error("Error creating transaction:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
