import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const glassPanelVariants = cva(
  "rounded-2xl border backdrop-blur-xl transition-colors",
  {
    variants: {
      intensity: {
        subtle: "border-white/15 bg-white/40 dark:border-white/10 dark:bg-white/[0.04]",
        default: "border-white/25 bg-white/60 shadow-glass dark:border-white/10 dark:bg-white/[0.06]",
        strong: "border-white/30 bg-white/75 shadow-glass dark:border-white/15 dark:bg-white/[0.09]",
      },
    },
    defaultVariants: {
      intensity: "default",
    },
  }
)

export interface GlassPanelProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof glassPanelVariants> {}

const GlassPanel = React.forwardRef<HTMLDivElement, GlassPanelProps>(
  ({ className, intensity, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(glassPanelVariants({ intensity }), className)}
      {...props}
    />
  )
)
GlassPanel.displayName = "GlassPanel"

export { GlassPanel, glassPanelVariants }
