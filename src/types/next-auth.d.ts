import type { Role } from "@/lib/rbac";

type SessionKind = "tenant" | "super_admin";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      kind: SessionKind;
      tenantId?: string;
      role?: Role;
      name?: string | null;
      email?: string | null;
    };
  }

  interface User {
    kind: SessionKind;
    tenantId?: string;
    role?: Role;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    uid: string;
    kind: SessionKind;
    tenantId?: string;
    role?: Role;
  }
}
