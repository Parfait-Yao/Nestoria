import Link from "next/link";
import { SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function ListingNotFound() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col items-center justify-center px-4 py-24 text-center">
      <SearchX className="h-10 w-10 text-muted-foreground" />
      <h1 className="mt-4 text-xl font-semibold">Ce bien n&apos;existe plus ou a été retiré</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        L&apos;annonce que vous cherchez n&apos;est plus disponible sur Nestoria. Elle a peut-être été louée,
        vendue ou dépubliée par l&apos;agence.
      </p>
      <Button asChild className="mt-6">
        <Link href="/listings">Voir d&apos;autres biens</Link>
      </Button>
    </main>
  );
}
