import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(req: Request, { params }: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const transfer = await prisma.transfer.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!transfer) {
      return NextResponse.json({ error: "Transfer not found" }, { status: 404 });
    }

    await prisma.transfer.delete({ where: { id } });
    return NextResponse.json({ message: "Transfer deleted" });
  } catch (error) {
    console.error("Error deleting transfer:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
