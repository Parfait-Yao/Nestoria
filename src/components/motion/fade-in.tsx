"use client";

import * as React from "react";
import { motion } from "framer-motion";

type FadeInProps = React.ComponentProps<typeof motion.div> & {
  delay?: number;
  y?: number;
};

/** Fade + slide-up entrance, used for property cards, sections, and lists. */
export function FadeIn({ delay = 0, y = 16, children, ...props }: FadeInProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-40px" }}
      variants={{
        hidden: { opacity: 0, y },
        visible: { opacity: 1, y: 0 },
      }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

/** Wrap a list of children to stagger their FadeIn animation. */
export function StaggerGroup({
  children,
  stagger = 0.08,
  className,
}: {
  children: React.ReactNode;
  stagger?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-40px" }}
      transition={{ staggerChildren: stagger }}
    >
      {children}
    </motion.div>
  );
}
