import type { LabelHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type LabelProps = LabelHTMLAttributes<HTMLLabelElement>;

export function Label({ className, ...props }: LabelProps): ReactNode {
  return (
    <label
      className={cn(
        "block text-sm font-medium text-ink-primary",
        className
      )}
      {...props}
    />
  );
}
