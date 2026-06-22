import { db } from "@/lib/db"

export async function validateToken(authHeader: string | null): Promise<boolean> {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return false
  const tokenHash = authHeader.substring(7)
  const token = await db.token.findUnique({
    where: { tokenHash },
  })
  return !!token
}
