import { Sidebar } from "@/components/dashboard/sidebar"
import { PageTransition } from "@/components/PageTransition"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-background text-text-primary flex">
      <Sidebar />
      <main className="ml-64 flex-1 p-8 overflow-y-auto">
        <PageTransition>{children}</PageTransition>
      </main>
    </div>
  )
}
