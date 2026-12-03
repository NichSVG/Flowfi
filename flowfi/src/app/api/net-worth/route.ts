import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getNetWorth, getNetWorthHistory } from "@/lib/wallets";

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const months = Math.min(Math.max(Number(searchParams.get("months")) || 12, 1), 60);

    const [summary, history] = await Promise.all([
      getNetWorth(session.user.id),
      getNetWorthHistory(session.user.id, months),
    ]);

    return NextResponse.json({ ...summary, history });
  } catch (error) {
    console.error("Error fetching net worth:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
