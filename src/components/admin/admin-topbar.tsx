import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Bonjour";
  if (hour < 18) return "Bon après-midi";
  return "Bonsoir";
}

export function AdminTopbar({
  name,
  sidebarCollapsed,
  onToggleSidebar,
}: {
  name: string;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}) {
  const firstName = name.split(" ")[0];

  return (
    <header className="flex items-center justify-between gap-3 border-b border-border/70 bg-card/80 px-4 py-4 backdrop-blur-sm sm:px-7">
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="hidden md:inline-flex"
          onClick={onToggleSidebar}
          aria-label={sidebarCollapsed ? "Ouvrir la barre latérale" : "Fermer la barre latérale"}
          title={sidebarCollapsed ? "Ouvrir la barre latérale" : "Fermer la barre latérale"}
        >
          {sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </Button>
        <div>
          <p className="text-sm font-semibold leading-tight">
            {greeting()}, <span className="text-primary">{firstName}</span>
          </p>
          <p className="hidden text-xs text-muted-foreground sm:block">Voici votre espace agence.</p>
        </div>
      </div>

      <ThemeToggle className="rounded-full" />
    </header>
  );
}
