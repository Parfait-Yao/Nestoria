"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { useAuth } from "@/components/providers/auth-provider";
import { SignupForm } from "@/components/auth/signup-form";

function InscriptionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  React.useEffect(() => {
    if (!user) return;
    const next = searchParams.get("next");
    router.replace(next && next.startsWith("/") ? next : "/");
  }, [user, router, searchParams]);

  return <SignupForm />;
}

export default function InscriptionPage() {
  return (
    <React.Suspense fallback={null}>
      <InscriptionContent />
    </React.Suspense>
  );
}
