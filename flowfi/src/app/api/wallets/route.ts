import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  ensureDefaultWallet,
  getWalletBalances,
  summarizeBalances,
} from "@/lib/wallets";
import { parseNonNegativeAmount, sanitizeText } from "@/lib/security";

const WALLET_TYPES = new Set([
  "cash",
  "bank",
  "ewallet",
  "credit",
  "investment",
  "other",
]);

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await ensureDefaultWallet(session.user.id);
    const wallets = await getWalletBalances(session.user.id);

    return NextResponse.json({
      wallets,
      summary: summarizeBalances(wallets),
    });
  } catch (error) {
    console.error("Error fetching wallets:", error);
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
    const name = sanitizeText(body.name, 80);
    if (!name) {
      return NextResponse.json({ error: "Wallet name is required" }, { status: 400 });
    }

    const type = WALLET_TYPES.has(body.type) ? body.type : "bank";
    const initialBalance = parseNonNegativeAmount(body.initialBalance ?? 0);
    if (initialBalance === null) {
      return NextResponse.json({ error: "Invalid initial balance" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { currency: true },
    });

    const wallet = await prisma.wallet.create({
      data: {
        userId: session.user.id,
        name,
        type,
        currency: sanitizeText(body.currency, 3)?.toUpperCase() || user?.currency || "IDR",
        initialBalance,
        isLiability: body.isLiability === true || type === "credit",
        color: sanitizeText(body.color, 20),
        icon: sanitizeText(body.icon, 40),
        sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 0,
      },
    });

    return NextResponse.json(wallet, { status: 201 });
  } catch (error) {
    console.error("Error creating wallet:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
