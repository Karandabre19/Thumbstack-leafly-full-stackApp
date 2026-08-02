import { cn } from "@/lib/utils";

/**
 * Title block for a page. Layout only — it holds no page logic and fetches
 * nothing; the action slot receives whatever button the screen needs.
 *
 * Lives in the page rather than the shell because each screen's title block
 * differs (Dashboard's heading vs. Book Detail's "Back to Books").
 */
export function PageHeader({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between",
        className,
      )}
    >
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
            {description}
          </p>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
