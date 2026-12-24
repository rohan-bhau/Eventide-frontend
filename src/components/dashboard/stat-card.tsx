import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";

export interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
}

export function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
}: StatCardProps): ReactNode {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-ink-secondary">{label}</p>
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-accent-soft text-accent">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-ink-primary">
          {value}
        </p>
        {subtext ? (
          <p className="mt-1 text-xs text-ink-muted">{subtext}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}
