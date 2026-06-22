import * as React from "react"
import { cn } from "@/lib/utils"
import { X } from "lucide-react"

export interface ChipProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  onRemove?: () => void;
  isActive?: boolean;
}

const Chip = React.forwardRef<HTMLDivElement, ChipProps>(
  ({ className, label, onRemove, isActive, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors border",
          isActive
            ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
            : "bg-surface border-surface-border text-text-primary hover:border-text-tertiary hover:bg-surface-hover",
          className
        )}
        {...props}
      >
        {label}
        {onRemove && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className={cn(
              "rounded-full p-0.5 hover:bg-black/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500",
              isActive ? "text-emerald-500" : "text-text-secondary hover:text-text-primary"
            )}
          >
            <X className="h-3 w-3" strokeWidth={2} />
          </button>
        )}
      </div>
    )
  }
)
Chip.displayName = "Chip"

export { Chip }
