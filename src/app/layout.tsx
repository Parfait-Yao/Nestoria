import type { Metadata } from "next";
import { Manrope } from "next/font/google";

import "./globals.css";
import { cn } from "@/lib/utils";
import { themeInitScript } from "@/components/theme-provider";
import { AppProviders } from "@/components/providers/app-providers";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Nestoria",
  description: "Plateforme de gestion immobilière multi-agences pour la Côte d'Ivoire.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" data-palette="indigo" className={cn("font-sans", manrope.variable)} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
