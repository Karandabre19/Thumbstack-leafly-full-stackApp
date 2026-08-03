import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";

import { DashboardView } from "./dashboard-view";

export const metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6 lg:gap-8">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      }
    >
      <DashboardView />
    </Suspense>
  );
}
