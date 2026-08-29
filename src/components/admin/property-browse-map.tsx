"use client";

import dynamic from "next/dynamic";

import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import type { PropertyBrowseMapClientProps } from "@/components/admin/property-browse-map-client";

const PropertyBrowseMapClient = dynamic(() => import("@/components/admin/property-browse-map-client"), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full rounded-2xl" />,
});

export function PropertyBrowseMap({ className, ...props }: PropertyBrowseMapClientProps) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-border/70 shadow-soft", className)}>
      <PropertyBrowseMapClient {...props} className="h-full w-full" />
    </div>
  );
}
