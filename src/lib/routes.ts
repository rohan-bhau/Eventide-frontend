import type { UserRole } from "@/types/api";

export function getDashboardPath(role: UserRole): string {
  switch (role) {
    case "ADMIN":
      return "/dashboard/admin";
    case "ORGANIZER":
      return "/dashboard/organizer";
    case "ATTENDEE":
      return "/dashboard/attendee";
  }
}
