export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getTokenUserId } from "@/lib/auth-helper";
import { db } from "@/lib/db";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ scanId: string }> },
) {
  try {
    const { scanId } = await params;

    const authHeader = req.headers.get("Authorization");
    const tokenUserId = await getTokenUserId(authHeader);

    // Allow requests if either authenticated via Clerk (dev mode) or token (extension)
    const authObj = await auth();
    const userId = authObj?.userId;

    if (userId && tokenUserId && userId !== tokenUserId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const requesterUserId = userId ?? tokenUserId;
    if (!requesterUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const scan = await db.scan.findFirst({
      where: { id: scanId, userId: requesterUserId },
      select: { id: true },
    });
    if (!scan) {
      return NextResponse.json(
        { error: "Scan session not found" },
        { status: 404 },
      );
    }

    await db.scan.updateMany({
      where: { id: scanId, userId: requesterUserId },
      data: { status: "CONFIRMED" },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Scan confirm error:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
