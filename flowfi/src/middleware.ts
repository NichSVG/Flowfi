import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

// Reject state-changing requests whose Origin does not match the request host.
// This mitigates cross-site request forgery for all custom API routes.
export function middleware(req: NextRequest) {
  if (!UNSAFE_METHODS.has(req.method)) {
    return NextResponse.next();
  }

  const origin = req.headers.get("origin");
  if (!origin) {
    // Same-origin requests from non-browser clients may omit Origin; allow.
    return NextResponse.next();
  }

  const host = req.headers.get("host");
  try {
    const originHost = new URL(origin).host;
    if (!host || originHost !== host) {
      return new NextResponse(
        JSON.stringify({ error: "Cross-origin request blocked" }),
        { status: 403, headers: { "Content-Type": "application/json" } }
      );
    }
  } catch {
    return new NextResponse(
      JSON.stringify({ error: "Invalid origin" }),
      { status: 403, headers: { "Content-Type": "application/json" } }
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/api/:path*",
};
