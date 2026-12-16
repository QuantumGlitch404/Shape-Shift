import { BrandLockup } from "@/components/layout/BrandLockup"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-center">
        <BrandLockup />
      </div>
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md" data-scroll-reveal>
          {children}
        </div>
      </div>
    </div>
  )
}
