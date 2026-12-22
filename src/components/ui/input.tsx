import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

export function Input({ className, ...props }: InputProps): ReactNode {
  return (
    <input
      className={cn(
        "flex h-10 w-full rounded-md border border-border-default bg-surface px-3 py-2 text-sm text-ink-primary",
        "placeholder:text-ink-muted transition-colors",
        "hover:border-border-strong",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:border-accent",
        "aria-[invalid=true]:border-red-600 aria-[invalid=true]:focus-visible:ring-red-600",
        "disabled:cursor-not-allowed disabled:bg-subtle disabled:opacity-60",
        className
      )}
      {...props}
    />
  );
}
