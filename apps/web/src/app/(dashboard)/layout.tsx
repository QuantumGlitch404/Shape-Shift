import { Sidebar } from "@/components/dashboard/sidebar";
import { auth } from "@clerk/nextjs/server";
import { isDemoMode } from "@/lib/demo-mode";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isDemoMode()) {
    const { userId } = await auth();
    if (!userId) redirect("/sign-in");
  }

  return (
    <div className="min-h-screen bg-background text-text-primary flex">
      <Sidebar />
      <main data-route-scroll className="ml-64 flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
