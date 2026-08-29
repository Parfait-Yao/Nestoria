"use client";

import dynamic from "next/dynamic";

import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import type { PropertyLocationPickerClientProps } from "@/components/admin/property-location-picker-client";

const PropertyLocationPickerClient = dynamic(() => import("@/components/admin/property-location-picker-client"), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full rounded-2xl" />,
});

export function PropertyLocationPicker({ className, ...props }: PropertyLocationPickerClientProps) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-border/70", className)}>
      <PropertyLocationPickerClient {...props} className="h-full w-full" />
    </div>
  );
}
