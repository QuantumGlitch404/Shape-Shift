import Link from "next/link";
import { SignUp } from "@clerk/nextjs";
import { clerkAppearance } from "@/lib/clerk-appearance";
import { isDemoMode } from "@/lib/demo-mode";

export default function SignUpPage() {
  if (isDemoMode()) {
    return (
      <p className="text-center text-text-secondary">
        Account creation is disabled in local demo mode.{" "}
        <Link className="text-emerald-400" href="/dashboard">
          Open the demo
        </Link>
      </p>
    );
  }

  return (
    <SignUp appearance={clerkAppearance} />
  );
}
