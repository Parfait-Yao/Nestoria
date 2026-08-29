import { AuthSplitScreen } from "@/components/auth/auth-split-screen";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <AuthSplitScreen>{children}</AuthSplitScreen>;
}
