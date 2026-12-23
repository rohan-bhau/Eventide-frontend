"use client";

import type { ReactNode } from "react";
import { RouteGuard } from "@/components/auth/route-guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminDashboardPage(): ReactNode {
  return (
    <RouteGuard allowedRoles={["ADMIN"]}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-primary">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Manage platform users, role permissions, events, and payment records.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Platform overview</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-ink-secondary">
              Admin analytics, user role controls, and payment ledger connect in
              Slice 5.
            </p>
          </CardContent>
        </Card>
      </div>
    </RouteGuard>
  );
}
