"use client";

import * as React from "react";

/**
 * Radix Dialog/Select portals render into document.body, escaping the
 * data-palette="terracotta" attribute on the admin shell's wrapper div —
 * CSS custom properties only inherit through the real DOM tree, and a
 * portal is a sibling of that div, not a descendant. Mirroring the
 * attribute onto body while an admin page is mounted makes portaled content
 * (dialogs, select dropdowns) inherit the same palette; reverted on
 * unmount so the rest of the site keeps its own palette.
 */
export function PaletteScope() {
  React.useEffect(() => {
    const previous = document.body.getAttribute("data-palette");
    document.body.setAttribute("data-palette", "terracotta");
    return () => {
      if (previous) document.body.setAttribute("data-palette", previous);
      else document.body.removeAttribute("data-palette");
    };
  }, []);

  return null;
}
