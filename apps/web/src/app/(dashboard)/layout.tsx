import { Sidebar } from "@/components/dashboard/sidebar"

export const dynamic = "force-dynamic"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-background text-text-primary flex">
      <Sidebar />
      <main data-route-scroll className="ml-64 flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
