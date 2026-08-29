import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/db";
import type { Role } from "@/lib/rbac";
import { readPendingCookie, clearPendingCookie } from "@/lib/super-admin/pending-2fa";
import { verifyTotpCode } from "@/lib/super-admin/totp";

export const { handlers, auth, signIn, signOut } = NextAuth({
  // Self-hosted (no CDN/proxy rewriting the Host header) — see
  // https://errors.authjs.dev#untrustedhost. If this is ever deployed
  // behind a reverse proxy, set AUTH_URL instead of relying on this.
  trustHost: true,
  session: { strategy: "jwt" },
  pages: { signIn: "/admin/connexion" },
  providers: [
    Credentials({
      id: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "")
          .trim()
          .toLowerCase();
        const password = String(credentials?.password ?? "");
        if (!email || !password) return null;

        // Login looks up a user by email across all agencies — this is the
        // one legitimate use of the raw client instead of
        // getScopedPrismaClient, since there is no tenant to scope by yet.
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.active) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          kind: "tenant",
          tenantId: user.tenantId,
          role: user.role as Role,
        };
      },
    }),
    Credentials({
      // Second, unrelated identity plane — see src/lib/super-admin/*. The
      // password step already ran (src/app/super-admin/connexion/actions.ts)
      // and set the pending cookie; this only verifies the TOTP code and
      // never runs standalone.
      id: "super-admin",
      credentials: {
        email: { label: "Email", type: "email" },
        code: { label: "Code", type: "text" },
      },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "")
          .trim()
          .toLowerCase();
        const code = String(credentials?.code ?? "");
        if (!email || !code) return null;

        const pending = await readPendingCookie();
        if (!pending) return null;

        const superAdmin = await prisma.superAdminUser.findUnique({ where: { id: pending.superAdminId } });
        if (!superAdmin || !superAdmin.active || superAdmin.email !== email) return null;

        // Dev-only bypass — never active for `next build`/`next start` (NODE_ENV=production).
        const devBypass = process.env.NODE_ENV !== "production";
        if (!devBypass) {
          if (!superAdmin.totpEnabled || !superAdmin.totpSecret) return null;
          if (!verifyTotpCode(superAdmin.totpSecret, code)) return null;
        }

        await clearPendingCookie();
        await prisma.superAdminUser.update({ where: { id: superAdmin.id }, data: { lastLoginAt: new Date() } });

        return {
          id: superAdmin.id,
          name: superAdmin.name,
          email: superAdmin.email,
          kind: "super_admin",
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.uid = user.id as string;
        token.kind = (user as { kind: "tenant" | "super_admin" }).kind;
        token.tenantId = (user as { tenantId?: string }).tenantId;
        token.role = (user as { role?: Role }).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.uid as string;
        session.user.kind = token.kind as "tenant" | "super_admin";
        session.user.tenantId = token.tenantId as string | undefined;
        session.user.role = token.role as Role | undefined;
      }
      return session;
    },
  },
});
