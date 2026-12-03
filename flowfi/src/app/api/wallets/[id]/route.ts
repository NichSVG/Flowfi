import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseNonNegativeAmount, sanitizeText } from "@/lib/security";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const wallet = await prisma.wallet.findFirst({
      where: { id, userId: session.user.id },
    });
    if (!wallet) {
      return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
    }

    const body = await req.json();
    const data: Record<string, unknown> = {};

    if (body.name !== undefined) {
      const name = sanitizeText(body.name, 80);
      if (!name) {
        return NextResponse.json({ error: "Wallet name is required" }, { status: 400 });
      }
      data.name = name;
    }

    if (body.type !== undefined) {
      data.type = sanitizeText(body.type, 20) || wallet.type;
    }

    if (body.initialBalance !== undefined) {
      const amount = parseNonNegativeAmount(body.initialBalance);
      if (amount === null) {
        return NextResponse.json({ error: "Invalid initial balance" }, { status: 400 });
      }
      data.initialBalance = amount;
    }

    if (body.isLiability !== undefined) data.isLiability = body.isLiability === true;
    if (body.isArchived !== undefined) data.isArchived = body.isArchived === true;
    if (body.color !== undefined) data.color = sanitizeText(body.color, 20);
    if (body.icon !== undefined) data.icon = sanitizeText(body.icon, 40);
    if (body.sortOrder !== undefined && Number.isFinite(Number(body.sortOrder))) {
      data.sortOrder = Number(body.sortOrder);
    }
    if (body.currency !== undefined) {
      const currency = sanitizeText(body.currency, 3)?.toUpperCase();
      if (currency) data.currency = currency;
    }

    const updated = await prisma.wallet.update({ where: { id }, data });
    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating wallet:", error);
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
    const wallet = await prisma.wallet.findFirst({
      where: { id, userId: session.user.id },
    });
    if (!wallet) {
      return NextResponse.json({ error: "Wallet not found" }, { status: 404 });
    }

    const [transactionCount, transferCount] = await Promise.all([
      prisma.transaction.count({ where: { walletId: id } }),
      prisma.transfer.count({
        where: { OR: [{ fromWalletId: id }, { toWalletId: id }] },
      }),
    ]);

    if (transactionCount > 0 || transferCount > 0) {
      return NextResponse.json(
        {
          error:
            "This wallet has transactions or transfers. Archive it instead of deleting.",
        },
        { status: 409 }
      );
    }

    await prisma.wallet.delete({ where: { id } });
    return NextResponse.json({ message: "Wallet deleted" });
  } catch (error) {
    console.error("Error deleting wallet:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
