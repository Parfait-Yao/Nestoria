"use client";

import { motion } from "framer-motion";

/**
 * Next.js re-mounts `template.tsx` on every navigation (unlike layout.tsx),
 * which is what makes a per-page enter animation possible in the App Router.
 * Scoped to (main) only — the (auth) group has its own shared layout that
 * must persist across /connexion <-> /inscription navigations.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
