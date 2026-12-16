import type { Metadata } from "next";
import localFont from "next/font/local";
import { ClerkProvider } from "@clerk/nextjs";
import { MotionConfig } from "framer-motion";
import { clerkAppearance } from "@/lib/clerk-appearance";
import { ScrollMotion } from "@/components/ScrollMotion";
import { PageTransition } from "@/components/PageTransition";
import { isDemoMode } from "@/lib/demo-mode";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Shape Shift — Your web, your rules",
  description: "A browser extension and dashboard for making personal changes to the sites you use.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const content = (
    <MotionConfig reducedMotion="user">
      <ScrollMotion />
      <PageTransition>{children}</PageTransition>
    </MotionConfig>
  );

  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}>
        {isDemoMode() ? (
          content
        ) : (
          <ClerkProvider
            appearance={clerkAppearance}
            localization={{
              signIn: { start: { title: "Sign in to Shape Shift" } },
              signUp: { start: { title: "Create your Shape Shift account" } },
            }}
          >
            {content}
          </ClerkProvider>
        )}
      </body>
    </html>
  );
}
