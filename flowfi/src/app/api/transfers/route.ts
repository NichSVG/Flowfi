import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseDate, parsePositiveAmount, sanitizeText } from "@/lib/security";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const transfers = await prisma.transfer.findMany({
      where: { userId: session.user.id },
      include: {
        fromWallet: { select: { id: true, name: true } },
        toWallet: { select: { id: true, name: true } },
      },
      orderBy: { date: "desc" },
      take: 100,
    });

    return NextResponse.json({ transfers });
  } catch (error) {
    console.error("Error fetching transfers:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const amount = parsePositiveAmount(body.amount);
    if (amount === null) {
      return NextResponse.json({ error: "A valid positive amount is required" }, { status: 400 });
    }

    if (typeof body.fromWalletId !== "string" || typeof body.toWalletId !== "string") {
      return NextResponse.json({ error: "Both wallets are required" }, { status: 400 });
    }

    if (body.fromWalletId === body.toWalletId) {
      return NextResponse.json({ error: "Choose two different wallets" }, { status: 400 });
    }

    const wallets = await prisma.wallet.findMany({
      where: {
        id: { in: [body.fromWalletId, body.toWalletId] },
        userId: session.user.id,
      },
      select: { id: true },
    });

    if (wallets.length !== 2) {
      return NextResponse.json({ error: "Invalid wallet" }, { status: 400 });
    }

    const transfer = await prisma.transfer.create({
      data: {
        userId: session.user.id,
        fromWalletId: body.fromWalletId,
        toWalletId: body.toWalletId,
        amount,
        date: parseDate(body.date) ?? new Date(),
        notes: sanitizeText(body.notes, 500),
      },
      include: {
        fromWallet: { select: { id: true, name: true } },
        toWallet: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json(transfer, { status: 201 });
  } catch (error) {
    console.error("Error creating transfer:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
