import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { NextFetchEvent, NextRequest } from "next/server";
import { isDemoMode } from "@/lib/demo-mode";

const isPublicRoute = createRouteMatcher([
  "/",
  "/pricing",
  "/gallery",
  "/docs",
  "/about",
  "/contact",
  "/privacy",
  "/api",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/webhook/stripe",
  "/api/(.*)",
]);

const authenticatedProxy = clerkMiddleware(async (auth, request) => {
  if (!isPublicRoute(request)) {
    await auth.protect();
  }
});

export default function proxy(request: NextRequest, event: NextFetchEvent) {
  if (isDemoMode()) {
    return NextResponse.next();
  }

  return authenticatedProxy(request, event);
}

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
