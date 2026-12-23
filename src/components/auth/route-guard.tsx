"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, type ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getDashboardPath } from "@/lib/routes";
import { useAppSelector } from "@/store/hooks";
import type { UserRole } from "@/types/api";

export interface RouteGuardProps {
  allowedRoles?: UserRole[];
  children: ReactNode;
}

function RouteGuardSkeleton(): ReactNode {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <Skeleton className="h-8 w-56" />
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

function RouteGuardInner({
  allowedRoles,
  children,
}: RouteGuardProps): ReactNode {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user, isInitialized } = useAppSelector((state) => state.auth);

  const isRoleAllowed =
    !allowedRoles || (user !== null && allowedRoles.includes(user.role));

  useEffect(() => {
    if (!isInitialized) return;

    if (!user) {
      const query = searchParams.toString();
      const intendedPath = query ? `${pathname}?${query}` : pathname;
      router.replace(`/login?redirect=${encodeURIComponent(intendedPath)}`);
      return;
    }

    if (!isRoleAllowed) {
      router.replace(getDashboardPath(user.role));
    }
  }, [isInitialized, user, isRoleAllowed, pathname, searchParams, router]);

  if (!isInitialized || !user || !isRoleAllowed) {
    return <RouteGuardSkeleton />;
  }

  return <>{children}</>;
}

export function RouteGuard(props: RouteGuardProps): ReactNode {
  return (
    <Suspense fallback={<RouteGuardSkeleton />}>
      <RouteGuardInner {...props} />
    </Suspense>
  );
}
