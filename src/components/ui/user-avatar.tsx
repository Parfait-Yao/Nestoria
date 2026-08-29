import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { getAvatarBgClass, getInitials, AVATAR_TEXT_CLASS } from "@/lib/avatar-color"

const avatarSizeVariants = cva("", {
  variants: {
    size: {
      sm: "h-8 w-8 text-xs",
      default: "h-10 w-10 text-sm",
      lg: "h-14 w-14 text-base",
    },
  },
  defaultVariants: {
    size: "default",
  },
})

export interface UserAvatarProps extends VariantProps<typeof avatarSizeVariants> {
  userId: string;
  name: string;
  imageUrl?: string;
  className?: string;
}

/**
 * Avatar for tenants/agents/locataires: deterministic background color from
 * the user id (see src/lib/avatar-color.ts) so a given person always renders
 * with the same color across the app.
 */
export function UserAvatar({ userId, name, imageUrl, size, className }: UserAvatarProps) {
  return (
    <Avatar className={cn(avatarSizeVariants({ size }), className)}>
      {imageUrl ? <AvatarImage src={imageUrl} alt={name} /> : null}
      <AvatarFallback className={cn(getAvatarBgClass(userId), AVATAR_TEXT_CLASS, "font-medium")}>
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  )
}
