import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex flex-col pt-[73px]"> {/* padding-top for fixed navbar */}
      <Navbar />
      <main data-route-scroll className="flex-1 flex flex-col">
        {children}
      </main>
      <Footer />
    </div>
  )
}
