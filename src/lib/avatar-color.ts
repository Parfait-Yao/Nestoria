/**
 * Deterministic avatar background assignment: the same user id always maps
 * to the same one of the 8 brand avatar colors (see globals.css --avatar-1..8
 * and tailwind.config.ts colors.avatar).
 */

const AVATAR_COLOR_COUNT = 8;

// Static literal classes so Tailwind's JIT scanner can pick them up
// (a template-string class name would be invisible to the scanner).
const AVATAR_BG_CLASSES = [
  "bg-avatar-1",
  "bg-avatar-2",
  "bg-avatar-3",
  "bg-avatar-4",
  "bg-avatar-5",
  "bg-avatar-6",
  "bg-avatar-7",
  "bg-avatar-8",
] as const;

export const AVATAR_TEXT_CLASS = "text-white";

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getAvatarColorIndex(userId: string): number {
  return hashString(userId) % AVATAR_COLOR_COUNT;
}

export function getAvatarBgClass(userId: string): string {
  return AVATAR_BG_CLASSES[getAvatarColorIndex(userId)];
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
