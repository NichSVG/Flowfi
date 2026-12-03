import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isValidTransactionType, parseDate, parsePositiveAmount, sanitizeText } from "@/lib/security";
import { getMembership } from "@/lib/access";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(req: Request, { params }: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const transaction = await prisma.transaction.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
      include: {
        category: true,
        wallet: { select: { id: true, name: true, color: true } },
      },
    });

    if (!transaction) {
      return NextResponse.json(
        { error: "Transaction not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(transaction);
  } catch (error) {
    console.error("Error fetching transaction:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request, { params }: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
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

    const transaction = await prisma.transaction.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!transaction) {
      return NextResponse.json(
        { error: "Transaction not found" },
        { status: 404 }
      );
    }

    const data: Record<string, unknown> = {};

    if (amount !== undefined) {
      const parsedAmount = parsePositiveAmount(amount);
      if (parsedAmount === null) {
        return NextResponse.json(
          { error: "A valid positive amount is required" },
          { status: 400 }
        );
      }
      data.amount = parsedAmount;
    }

    if (type !== undefined) {
      if (!isValidTransactionType(type)) {
        return NextResponse.json(
          { error: "Type must be either 'income' or 'expense'" },
          { status: 400 }
        );
      }
      data.type = type;
    }

    if (categoryId !== undefined) {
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
      data.categoryId = categoryId;
    }

    if (description !== undefined) data.description = sanitizeText(description, 500);
    if (notes !== undefined) data.notes = sanitizeText(notes, 1000);
    if (paymentMethod !== undefined) data.paymentMethod = sanitizeText(paymentMethod, 100);

    if (walletId !== undefined) {
      if (walletId === null || walletId === "") {
        data.walletId = null;
      } else {
        const wallet = await prisma.wallet.findFirst({
          where: { id: walletId, userId: session.user.id },
          select: { id: true },
        });
        if (!wallet) {
          return NextResponse.json({ error: "Invalid wallet" }, { status: 400 });
        }
        data.walletId = wallet.id;
      }
    }

    if (householdId !== undefined) {
      if (householdId === null || householdId === "") {
        data.householdId = null;
        data.paidByUserId = null;
        data.visibility = "private";
      } else {
        const membership = await getMembership(session.user.id, householdId);
        if (!membership) {
          return NextResponse.json({ error: "Invalid household" }, { status: 403 });
        }
        data.householdId = householdId;
        data.visibility = visibility === "private" ? "private" : "household";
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
          data.paidByUserId = paidByUserId;
        } else {
          data.paidByUserId = session.user.id;
        }
      }
    }

    if (date !== undefined) {
      const parsedDate = parseDate(date);
      if (parsedDate === null) {
        return NextResponse.json({ error: "Invalid date" }, { status: 400 });
      }
      data.date = parsedDate;
    }

    const updatedTransaction = await prisma.transaction.update({
      where: { id },
      data,
      include: {
        category: true,
        wallet: { select: { id: true, name: true, color: true } },
      },
    });

    return NextResponse.json(updatedTransaction);
  } catch (error) {
    console.error("Error updating transaction:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request, { params }: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const transaction = await prisma.transaction.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!transaction) {
      return NextResponse.json(
        { error: "Transaction not found" },
        { status: 404 }
      );
    }

    await prisma.transaction.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Transaction deleted" });
  } catch (error) {
    console.error("Error deleting transaction:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
