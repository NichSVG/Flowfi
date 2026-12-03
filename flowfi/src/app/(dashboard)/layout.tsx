import { ThemeProvider } from "@/components/theme-provider";
import { Sidebar } from "@/components/sidebar";
import { AssistantWidget } from "@/components/assistant-widget";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureAccessGrant, getAccessStatus } from "@/lib/access-grants";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const onboarding = await prisma.userOnboarding.findUnique({
    where: { userId: session.user.id },
  });

  if (!onboarding || !onboarding.completed) {
    redirect("/onboarding");
  }

  await ensureAccessGrant(session.user.id);
  const access = await getAccessStatus(session.user.id);
  if (!access.allowed) {
    redirect("/?billing=required");
  }

  return (
    <ThemeProvider>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          <div className="container mx-auto p-3 pt-14 sm:p-4 sm:pt-14 lg:p-6 lg:pt-6">
            {access.reason === "beta" && access.grant?.endsAt ? (
              <div className="mb-4 rounded-lg border border-primary/20 bg-primary/5 px-4 py-2 text-xs font-medium text-primary">
                Free beta access until{" "}
                {new Date(access.grant.endsAt).toLocaleDateString()}. No card
                required.
              </div>
            ) : null}
            {children}
          </div>
        </main>
        <AssistantWidget />
      </div>
    </ThemeProvider>
  );
}
