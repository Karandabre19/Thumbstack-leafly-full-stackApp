import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Illustration, message, one action. Screen-specific copy is passed in — this
 * component never knows which surface it is standing in for.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "surface-sheen flex flex-col items-center rounded-2xl border border-dashed border-border bg-white/[0.015] px-6 py-14 text-center",
        className,
      )}
    >
      <span className="flex size-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
        <Icon className="size-6" />
      </span>

      <h3 className="mt-5 text-base font-medium">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-balance text-muted-foreground">
        {description}
      </p>

      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
