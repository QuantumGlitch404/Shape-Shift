export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { getTokenUserId } from "@/lib/auth-helper";

// GET scan by ID
export async function GET(
  req: Request,
  { params }: { params: Promise<{ scanId: string }> },
) {
  try {
    const { scanId } = await params;

    // Check user auth
    const authObj = await auth();
    const userId = authObj?.userId;

    // Also allow bearer token validation
    const authHeader = req.headers.get("Authorization");
    const tokenUserId = await getTokenUserId(authHeader);

    if (userId && tokenUserId && userId !== tokenUserId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const requesterUserId = userId ?? tokenUserId;
    if (!requesterUserId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const scan = await db.scan.findFirst({
      where: { id: scanId, userId: requesterUserId },
      include: { selections: { select: { componentId: true } } },
    });

    if (!scan) {
      return NextResponse.json(
        { error: "Scan session not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      ...scan,
      components: JSON.parse(scan.components),
      selectedIds: scan.selections.map((selection) => selection.componentId),
    });
  } catch (err) {
    console.error("Scan fetch error:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}

// POST: Save component scan results (from extension content script)
export async function POST(
  req: Request,
  { params }: { params: Promise<{ scanId: string }> },
) {
  try {
    const { scanId } = await params;

    const authHeader = req.headers.get("Authorization");
    const userId = await getTokenUserId(authHeader);

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized extension" },
        { status: 401 },
      );
    }

    const existingScan = await db.scan.findFirst({
      where: { id: scanId, userId },
      select: { id: true },
    });
    if (!existingScan) {
      return NextResponse.json(
        { error: "Scan session not found" },
        { status: 404 },
      );
    }

    const { components } = await req.json();
    if (!components) {
      return NextResponse.json(
        { error: "Missing components data" },
        { status: 400 },
      );
    }

    // Update DB
    const scan = await db.scan.update({
      where: { id: scanId },
      data: {
        status: "COMPLETED",
        components: JSON.stringify(components),
      },
    });

    return NextResponse.json({ success: true, scanId: scan.id });
  } catch (err) {
    console.error("Scan results upload error:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
