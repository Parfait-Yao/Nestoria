import * as React from "react"

import { cn } from "@/lib/utils"

export interface MeshGradientProps extends React.HTMLAttributes<HTMLDivElement> {
  animated?: boolean;
}

/**
 * Soft mesh-gradient backdrop for hero sections. Colors come from the
 * active palette's --gradient-1/2/3 tokens (globals.css), so it follows
 * the indigo/terracotta variant and light/dark mode automatically.
 */
const MeshGradient = React.forwardRef<HTMLDivElement, MeshGradientProps>(
  ({ className, animated = true, ...props }, ref) => (
    <div ref={ref} aria-hidden className={cn("absolute inset-0 overflow-hidden", className)} {...props}>
      <div className={cn("absolute -inset-[10%] bg-mesh blur-3xl", animated && "animate-float")} />
      <div
        className={cn(
          "absolute -inset-[10%] bg-mesh opacity-60 blur-3xl",
          animated && "animate-float-delayed"
        )}
      />
    </div>
  )
)
MeshGradient.displayName = "MeshGradient"

export { MeshGradient }
