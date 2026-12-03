import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { ensureAccessGrant, getAccessStatus, isBillingEnabled, trialDays } from "@/lib/access-grants";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await ensureAccessGrant(session.user.id);
    const access = await getAccessStatus(session.user.id);

    return NextResponse.json({
      billingEnabled: isBillingEnabled(),
      trialDays: trialDays(),
      access: {
        allowed: access.allowed,
        reason: access.reason,
      },
      grant: access.grant
        ? {
            type: access.grant.type,
            status: access.grant.status,
            startsAt: access.grant.startsAt,
            endsAt: access.grant.endsAt,
          }
        : null,
    });
  } catch (error) {
    console.error("Error fetching access status:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
