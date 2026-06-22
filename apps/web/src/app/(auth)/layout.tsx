import Link from "next/link"

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-center">
        <Link href="/" className="font-bold text-xl tracking-tighter text-emerald-500">
          SHAPESHIFT
        </Link>
      </div>
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {children}
        </div>
      </div>
    </div>
  )
}
