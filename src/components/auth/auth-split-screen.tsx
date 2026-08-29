"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Building2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { AUTH_PHOTO } from "@/lib/data/photos";

const TAGLINES: Record<string, { tagline: string; taglineDetail: string }> = {
  "/connexion": {
    tagline: "Trouvez votre nid douillet",
    taglineDetail: "Planifiez une visite en quelques clics, où que vous soyez en Côte d'Ivoire.",
  },
  "/inscription": {
    tagline: "Rejoignez Nestoria",
    taglineDetail: "Créez votre compte et accédez aux meilleures offres de toutes les agences vérifiées.",
  },
};

export function AuthSplitScreen({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { tagline, taglineDetail } = TAGLINES[pathname ?? ""] ?? TAGLINES["/connexion"];

  return (
    <main className="flex min-h-screen">
      <div className="relative hidden w-[46%] flex-none overflow-hidden lg:block">
        <Image src={AUTH_PHOTO} alt="Villa moderne avec piscine" fill priority sizes="46vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/30" />

        <Link
          href="/"
          className="absolute left-6 top-6 flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-2 text-sm font-bold tracking-tight text-foreground shadow-soft backdrop-blur"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-primary to-secondary text-primary-foreground">
            <Building2 className="h-3.5 w-3.5" />
          </span>
          Nestoria
        </Link>

        <div className="absolute bottom-10 left-8 right-8 text-white">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tagline}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <h2 className="text-3xl font-bold tracking-tight">{tagline}</h2>
              <p className="mt-2 max-w-xs text-sm text-white/80">{taglineDetail}</p>
            </motion.div>
          </AnimatePresence>
          <div className="mt-6 flex items-center gap-1.5">
            <span className={cn("h-1.5 rounded-full bg-white transition-all", pathname === "/inscription" ? "w-1.5" : "w-6")} />
            <span className={cn("h-1.5 rounded-full bg-white transition-all", pathname === "/inscription" ? "w-6" : "w-1.5 bg-white/40")} />
            <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col bg-background">
        <div className="flex items-center justify-between px-6 py-5 sm:px-10">
          <Link href="/" className="flex items-center gap-2 font-bold tracking-tight lg:hidden">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-secondary text-primary-foreground">
              <Building2 className="h-4 w-4" />
            </span>
            Nestoria
          </Link>
          <Link
            href="/"
            className="ml-auto flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Retour à l&apos;accueil
          </Link>
        </div>

        <div className="flex flex-1 items-start justify-center px-6 pb-16 pt-4 sm:px-10 sm:pt-10">
          <motion.div layout className="w-full max-w-sm">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
