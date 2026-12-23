import {
  Ban,
  CheckCircle2,
  Clock,
  FileText,
  RotateCcw,
  TicketCheck,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type StatusValue =
  | "PAID"
  | "CONFIRMED"
  | "PUBLISHED"
  | "ACTIVE"
  | "PENDING"
  | "UNPAID"
  | "DRAFT"
  | "CHECKED_IN"
  | "CANCELLED"
  | "BLOCKED"
  | "FAILED"
  | "REFUNDED";

interface StatusConfig {
  label: string;
  className: string;
  Icon: LucideIcon;
}

const statusMap: Record<StatusValue, StatusConfig> = {
  PAID: {
    label: "Paid",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
    Icon: CheckCircle2,
  },
  CONFIRMED: {
    label: "Confirmed",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
    Icon: CheckCircle2,
  },
  PUBLISHED: {
    label: "Published",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
    Icon: CheckCircle2,
  },
  ACTIVE: {
    label: "Active",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
    Icon: CheckCircle2,
  },
  PENDING: {
    label: "Pending",
    className: "bg-amber-50 text-amber-800 border-amber-200",
    Icon: Clock,
  },
  UNPAID: {
    label: "Unpaid",
    className: "bg-amber-50 text-amber-800 border-amber-200",
    Icon: Clock,
  },
  DRAFT: {
    label: "Draft",
    className: "bg-zinc-100 text-zinc-700 border-zinc-200",
    Icon: FileText,
  },
  CHECKED_IN: {
    label: "Checked in",
    className: "bg-blue-50 text-blue-800 border-blue-200",
    Icon: TicketCheck,
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-red-50 text-red-800 border-red-200",
    Icon: XCircle,
  },
  FAILED: {
    label: "Failed",
    className: "bg-red-50 text-red-800 border-red-200",
    Icon: XCircle,
  },
  BLOCKED: {
    label: "Blocked",
    className: "bg-red-50 text-red-800 border-red-200",
    Icon: Ban,
  },
  REFUNDED: {
    label: "Refunded",
    className: "bg-zinc-100 text-zinc-700 border-zinc-200",
    Icon: RotateCcw,
  },
};

export interface StatusBadgeProps {
  status: StatusValue;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps): ReactNode {
  const { label, className: tone, Icon } = statusMap[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium",
        tone,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
