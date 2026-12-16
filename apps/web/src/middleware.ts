import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextFetchEvent, NextRequest, NextResponse } from "next/server";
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

const authenticatedMiddleware = clerkMiddleware(async (auth, request) => {
  if (!isPublicRoute(request)) {
    await auth.protect();
  }
});

const demoProtectedPaths = [
  "/dashboard",
  "/transformations",
  "/site-rules",
  "/analytics",
  "/settings",
  "/sign-in",
  "/sign-up",
];

export default function middleware(
  request: NextRequest,
  event: NextFetchEvent,
) {
  if (!isDemoMode()) {
    return authenticatedMiddleware(request, event);
  }

  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "API features require a configured PostgreSQL database." },
      { status: 503 },
    );
  }

  if (
    pathname !== "/demo" &&
    demoProtectedPaths.some(
      (path) => pathname === path || pathname.startsWith(`${path}/`),
    )
  ) {
    return NextResponse.rewrite(new URL(`/demo${pathname}`, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
