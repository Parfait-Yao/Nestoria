"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Building2, Heart, Landmark, Menu, Sparkles, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/auth-provider";
import { useFavorites } from "@/components/providers/favorites-provider";
import { GlassPanel } from "@/components/ui/glass-panel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserMenu } from "@/components/layout/user-menu";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const NAV_LINKS = [
  { href: "/listings", label: "Biens" },
  { href: "/assistant", label: "Assistant IA", icon: Sparkles },
  { href: "/agences", label: "Agences", icon: Landmark },
  { href: "/favoris", label: "Favoris" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { ids } = useFavorites();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const isHome = pathname === "/";

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!isHome) return;
    function onScroll() {
      setScrolled(window.scrollY > 24);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  const revealed = scrolled || mobileOpen;

  return (
    <header
      className={cn(
        "z-[70] mx-auto w-full max-w-6xl px-4 transition-all duration-300 ease-out",
        isHome
          ? cn(
              "fixed inset-x-0 top-3",
              revealed ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-6 opacity-0"
            )
          : "sticky top-3"
      )}
    >
      <GlassPanel intensity="strong" className="flex items-center justify-between gap-3 px-4 py-2.5 shadow-soft-lg sm:px-5 sm:py-3">
        <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-primary-foreground shadow-glow">
            <Building2 className="h-4.5 w-4.5" />
          </span>
          <span className="text-[15px]">Nestoria</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                  active ? "text-primary-foreground" : "text-foreground/75 hover:text-foreground"
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-primary shadow-glow"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                ) : null}
                {link.icon ? <link.icon className="h-3.5 w-3.5" /> : null}
                {link.label}
                {link.href === "/favoris" && ids.length > 0 ? (
                  <Badge variant={active ? "outline" : "secondary"} className="ml-0.5 h-4 min-w-4 justify-center rounded-full px-1 text-[10px]">
                    {ids.length}
                  </Badge>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle className="hidden sm:inline-flex" />
          {user ? (
            <UserMenu />
          ) : (
            <Button asChild size="sm" className="hidden shadow-glow sm:inline-flex">
              <Link href="/connexion">Se connecter</Link>
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Ouvrir le menu"
            aria-expanded={mobileOpen}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={mobileOpen ? "close" : "open"}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="flex"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </motion.span>
            </AnimatePresence>
          </Button>
        </div>
      </GlassPanel>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="origin-top md:hidden"
          >
            <GlassPanel intensity="strong" className="mt-2 flex flex-col gap-1 p-2 shadow-soft-lg">
              {NAV_LINKS.map((link) => {
                const active = link.href === "/" ? pathname === "/" : pathname?.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      active ? "bg-primary text-primary-foreground" : "hover:bg-white/40 dark:hover:bg-white/10"
                    )}
                  >
                    <span className="flex items-center gap-1.5">
                      {link.icon ? <link.icon className="h-4 w-4" /> : null}
                      {link.label}
                    </span>
                    {link.href === "/favoris" && ids.length > 0 ? (
                      <Badge variant="secondary" className="h-5 min-w-5 justify-center rounded-full px-1 text-[10px]">
                        {ids.length}
                      </Badge>
                    ) : null}
                  </Link>
                );
              })}
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-sm text-muted-foreground">Mode sombre</span>
                <ThemeToggle />
              </div>
              {!user ? (
                <Button asChild className="mt-1 shadow-glow">
                  <Link href="/connexion">Se connecter</Link>
                </Button>
              ) : (
                <Link href="/favoris" className="flex items-center gap-1.5 px-3 py-2 text-sm text-muted-foreground">
                  <Heart className="h-4 w-4" /> {user.name}
                </Link>
              )}
            </GlassPanel>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
