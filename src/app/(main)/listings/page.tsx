import * as React from "react";

import { ListingsView } from "@/components/listings/listings-view";
import { PropertyCardSkeleton } from "@/components/property/property-card-skeleton";

function ListingsFallback() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <PropertyCardSkeleton key={i} />
        ))}
      </div>
    </main>
  );
}

export default function ListingsPage() {
  return (
    <React.Suspense fallback={<ListingsFallback />}>
      <ListingsView />
    </React.Suspense>
  );
}
