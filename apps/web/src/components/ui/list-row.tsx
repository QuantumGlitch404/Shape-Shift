import * as React from "react"
import { cn } from "@/lib/utils"

export interface ListRowProps extends React.HTMLAttributes<HTMLDivElement> {
  isActive?: boolean;
}

const ListRow = React.forwardRef<HTMLDivElement, ListRowProps>(
  ({ className, isActive, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "group relative flex items-center gap-4 border-b border-surface-border px-4 py-3 transition-colors hover:bg-surface",
          className
        )}
        {...props}
      >
        {/* Active stripe indicator (from the spec: style.active-stripe) */}
        {isActive && (
          <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-emerald-500 rounded-r-full" />
        )}
        {children}
      </div>
    )
  }
)
ListRow.displayName = "ListRow"

export { ListRow }
