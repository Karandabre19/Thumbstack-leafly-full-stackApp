import { BookOpen, Search, Sparkles, TrendingUp } from "lucide-react";

import { AuthCard } from "@/components/auth/auth-card";
import { AuthLayout } from "@/components/auth/auth-layout";
import type { AuthAsideContent } from "@/components/auth/auth-aside";
import { LoginForm } from "@/components/auth/login-form";
import { ROUTES } from "@/lib/constants";
import { safeNextPath } from "@/lib/utils";

export const metadata = { title: "Sign in" };

const ASIDE: AuthAsideContent = {
  eyebrow: "Welcome back",
  eyebrowIcon: Sparkles,
  title: ["Pick up where", "you left off."],
  subtitle:
    "Your shelves, your tags, your progress — exactly as you left them.",
  features: [
    { icon: BookOpen, label: "Every book in one place" },
    { icon: TrendingUp, label: "Progress at a glance" },
    { icon: Search, label: "Find anything in seconds" },
  ],
  quote: {
    text: "A reader lives a thousand lives before he dies.",
    author: "George R. R. Martin",
  },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <AuthLayout aside={ASIDE}>
      <AuthCard
        title="Welcome back"
        subtitle="Sign in to continue your reading journey."
        switchPrompt="New to Leafly?"
        switchLabel="Create an account"
        switchHref={ROUTES.register}
      >
        <LoginForm redirectTo={safeNextPath(next, ROUTES.dashboard)} />
      </AuthCard>
    </AuthLayout>
  );
}
