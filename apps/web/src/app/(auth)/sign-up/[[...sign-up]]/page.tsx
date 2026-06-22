import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <SignUp
      appearance={{
        elements: {
          card: "bg-surface border border-surface-border shadow-none",
          headerTitle: "text-text-primary",
          headerSubtitle: "text-text-secondary",
          socialButtonsBlockButton: "bg-surface-hover border border-surface-border text-text-primary hover:bg-surface-border",
          socialButtonsBlockButtonText: "text-text-primary font-medium",
          dividerLine: "bg-surface-border",
          dividerText: "text-text-secondary",
          formFieldLabel: "text-text-primary",
          formFieldInput: "bg-background border border-surface-border text-text-primary focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500",
          formButtonPrimary: "bg-emerald-500 text-background hover:bg-emerald-400 font-medium",
          footerActionText: "text-text-secondary",
          footerActionLink: "text-emerald-500 hover:text-emerald-400",
        },
      }}
    />
  );
}
