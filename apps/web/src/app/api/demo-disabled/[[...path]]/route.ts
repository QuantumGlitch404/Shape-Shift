import { NextResponse } from "next/server";

function unavailable() {
  return NextResponse.json(
    { error: "API features require a configured PostgreSQL database." },
    { status: 503 },
  );
}

export const GET = unavailable;
export const HEAD = unavailable;
export const POST = unavailable;
export const PUT = unavailable;
export const PATCH = unavailable;
export const DELETE = unavailable;
export const OPTIONS = unavailable;
