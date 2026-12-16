import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", asChild = false, children, ...props }, ref) => {
    const classes = cn(
      "inline-flex items-center justify-center rounded-md font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none",
      {
        "bg-emerald-500 text-background hover:bg-emerald-400": variant === "primary",
        "bg-surface-hover text-text-primary hover:bg-surface-border": variant === "secondary",
        "border border-surface-border bg-transparent hover:bg-surface-hover text-text-primary": variant === "outline",
        "bg-transparent hover:bg-surface-hover text-text-primary": variant === "ghost",
        "bg-red-500/10 text-red-500 hover:bg-red-500/20": variant === "danger",
        "h-8 px-3 text-xs": size === "sm",
        "h-10 px-4 py-2 text-sm": size === "md",
        "h-12 px-8 text-base": size === "lg",
        "h-10 w-10": size === "icon",
      },
      className
    )

    if (asChild && React.isValidElement<{ className?: string; ref?: React.Ref<HTMLButtonElement> }>(children)) {
      return React.cloneElement(children, {
        className: cn(classes, children.props.className),
        ref,
      })
    }

    return (
      <button ref={ref} className={classes} {...props}>
        {children}
      </button>
    )
  }
)
Button.displayName = "Button"

export { Button }
