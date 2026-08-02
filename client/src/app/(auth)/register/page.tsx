import { BookOpen, Sparkles, Tags, TrendingUp } from "lucide-react";

import { AuthCard } from "@/components/auth/auth-card";
import { AuthLayout } from "@/components/auth/auth-layout";
import type { AuthAsideContent } from "@/components/auth/auth-aside";
import { RegisterForm } from "@/components/auth/register-form";
import { ROUTES } from "@/lib/constants";

export const metadata = { title: "Create your account" };

const ASIDE: AuthAsideContent = {
  eyebrow: "Begin your reading journey",
  eyebrowIcon: BookOpen,
  title: ["Create your", "personal library"],
  subtitle:
    "Organize your books, track your progress, and build lasting reading habits.",
  features: [
    { icon: TrendingUp, label: "Track your reading progress" },
    { icon: Tags, label: "Organize with tags & collections" },
    { icon: Sparkles, label: "Beautiful & distraction free" },
  ],
  quote: {
    text: "A room without books is like a body without a soul.",
    author: "Cicero",
  },
};

export default function RegisterPage() {
  return (
    <AuthLayout aside={ASIDE}>
      <AuthCard
        title="Create your account"
        subtitle="Join thousands of readers today."
        switchPrompt="Already have an account?"
        switchLabel="Sign in"
        switchHref={ROUTES.login}
      >
        <RegisterForm />
      </AuthCard>
    </AuthLayout>
  );
}
