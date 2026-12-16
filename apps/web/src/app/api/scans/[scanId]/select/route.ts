export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { getTokenUserId } from "@/lib/auth-helper";
import { db } from "@/lib/db";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ scanId: string }> },
) {
  try {
    const { scanId } = await params;

    const authHeader = req.headers.get("Authorization");
    const userId = await getTokenUserId(authHeader);

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const scan = await db.scan.findFirst({
      where: { id: scanId, userId },
      select: { id: true },
    });
    if (!scan) {
      return NextResponse.json(
        { error: "Scan session not found" },
        { status: 404 },
      );
    }

    const { action, payload } = await req.json();
    if (!action || payload === undefined || payload === null) {
      return NextResponse.json(
        { error: "Missing action or payload" },
        { status: 400 },
      );
    }

    if (action === "component_selected") {
      if (typeof payload !== "object" || typeof payload.id !== "string") {
        return NextResponse.json(
          { error: "Invalid component selection" },
          { status: 400 },
        );
      }

      await db.scanSelection.upsert({
        where: {
          scanId_componentId: {
            scanId,
            componentId: payload.id,
          },
        },
        create: {
          scanId,
          componentId: payload.id,
        },
        update: {},
      });
    } else if (action === "component_deselected") {
      if (typeof payload !== "string") {
        return NextResponse.json(
          { error: "Invalid component selection" },
          { status: 400 },
        );
      }

      await db.scanSelection.deleteMany({
        where: {
          scanId,
          componentId: payload,
        },
      });
    } else {
      return NextResponse.json(
        { error: "Unsupported selection action" },
        { status: 400 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Selection update reporting error:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
