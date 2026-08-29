"use client";

import dynamic from "next/dynamic";

import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import type { PropertyMapClientProps } from "@/components/property/property-map-client";

const PropertyMapClient = dynamic(() => import("@/components/property/property-map-client"), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full rounded-2xl" />,
});

export function PropertyMap({ className, ...props }: PropertyMapClientProps) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border", className)}>
      <PropertyMapClient {...props} className="h-full w-full" />
    </div>
  );
}
