import { db } from "@/lib/db"

export async function getTokenUserId(authHeader: string | null): Promise<string | null> {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null
  const tokenHash = authHeader.substring(7)
  const token = await db.token.findUnique({
    where: { tokenHash },
    select: { userId: true },
  })
  return token?.userId ?? null
}

export async function validateToken(authHeader: string | null): Promise<boolean> {
  return (await getTokenUserId(authHeader)) !== null
}
