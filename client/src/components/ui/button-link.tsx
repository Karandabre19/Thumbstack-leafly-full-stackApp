import Link from "next/link";
import type { VariantProps } from "class-variance-authority";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * A link that looks like a button.
 *
 * Not `<Button render={<Link/>}>`. Base UI's Button is a button: composing it
 * with an anchor either trips its `nativeButton` warning, or — with
 * `nativeButton={false}` — stamps `role="button"` and `tabindex="0"` onto the
 * anchor. That silences the warning by making things worse: a screen reader
 * then announces "button" for something that navigates, and the element drops
 * out of the links rotor.
 *
 * Sharing `buttonVariants` gives identical styling with correct semantics —
 * a real `<a href>` that reads as a link.
 */
export function ButtonLink({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof Link> & VariantProps<typeof buttonVariants>) {
  return (
    <Link
      data-slot="button-link"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}
