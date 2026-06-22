"use server"

import { db } from "@/lib/db"
import { auth } from "@clerk/nextjs/server"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

export async function toggleTransformationAction(formData: FormData) {
  const authObj = await auth()
  const userId = authObj?.userId
  if (!userId) throw new Error("Unauthorized")

  const id = formData.get("id") as string
  const enabledStr = formData.get("enabled") as string
  const enabled = enabledStr === "true"

  if (!id) return

  // Verify ownership before updating
  const existing = await db.transformation.findUnique({ where: { id } })
  if (!existing || existing.userId !== userId) throw new Error("Unauthorized")

  await db.transformation.update({
    where: { id },
    data: { enabled }
  })

  revalidatePath("/dashboard")
  revalidatePath("/transformations")
}

export async function deleteTransformationAction(formData: FormData) {
  const authObj = await auth()
  const userId = authObj?.userId
  if (!userId) throw new Error("Unauthorized")

  const id = formData.get("id") as string
  if (!id) return

  // Verify ownership before deleting
  const existing = await db.transformation.findUnique({ where: { id } })
  if (!existing || existing.userId !== userId) throw new Error("Unauthorized")

  await db.transformation.delete({
    where: { id },
  })

  revalidatePath("/dashboard")
  revalidatePath("/transformations")
  revalidatePath("/analytics")
  redirect("/transformations")
}
