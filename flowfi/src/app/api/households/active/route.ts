import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { setActiveHousehold } from "@/lib/access";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const householdId =
      typeof body.householdId === "string" && body.householdId
        ? body.householdId
        : null;

    const ok = await setActiveHousehold(session.user.id, householdId);
    if (!ok) {
      return NextResponse.json({ error: "You are not a member of this household" }, { status: 403 });
    }

    return NextResponse.json({ activeHouseholdId: householdId });
  } catch (error) {
    console.error("Error setting active household:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
