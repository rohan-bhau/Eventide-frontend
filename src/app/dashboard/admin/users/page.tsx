"use client";

import { Ban, CheckCircle2, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { RouteGuard } from "@/components/auth/route-guard";
import { EmptyState, ErrorState } from "@/components/shared/state-views";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/apiError";
import {
  useGetAdminUsersQuery,
  useUpdateUserBlockMutation,
  useUpdateUserRoleMutation,
  type AdminUserItem,
} from "@/store/api/adminApi";
import { useAppSelector } from "@/store/hooks";
import type { UserRole } from "@/types/api";

function AdminUsersContent(): ReactNode {
  const currentUser = useAppSelector((state) => state.auth.user);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "">("");
  const [page, setPage] = useState(1);
  const [blockTarget, setBlockTarget] = useState<AdminUserItem | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useGetAdminUsersQuery({
    q: searchQuery || undefined,
    role: roleFilter || undefined,
    page,
  });

  const [updateRole, { isLoading: isUpdatingRole }] =
    useUpdateUserRoleMutation();
  const [updateBlock, { isLoading: isUpdatingBlock }] =
    useUpdateUserBlockMutation();

  const users = data?.data.users ?? [];
  const meta = data?.meta;

  function handleSearch(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setSearchQuery(searchInput.trim());
    setPage(1);
  }

  async function handleRoleChange(userId: string, role: UserRole): Promise<void> {
    setActionError(null);
    try {
      await updateRole({ id: userId, role }).unwrap();
    } catch (err) {
      setActionError(getApiErrorMessage(err, "Could not update user role."));
    }
  }

  async function handleConfirmBlock(): Promise<void> {
    if (!blockTarget) return;
    setActionError(null);
    try {
      await updateBlock({
        id: blockTarget.id,
        isBlocked: !blockTarget.isBlocked,
      }).unwrap();
      setBlockTarget(null);
    } catch (err) {
      setActionError(getApiErrorMessage(err, "Could not update user status."));
      setBlockTarget(null);
    }
  }

  return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-primary">
            Users Management
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            View all registered accounts, assign roles, or block abusive users.
          </p>
        </div>

        {actionError ? (
          <div
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {actionError}
          </div>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row">
          <form onSubmit={handleSearch} className="flex flex-1 gap-2">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <label htmlFor="admin-user-search" className="sr-only">
                Search users
              </label>
              <Input
                id="admin-user-search"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by name or email..."
                className="pl-9"
              />
            </div>
            <Button type="submit" variant="outline">
              Search
            </Button>
          </form>

          <label htmlFor="admin-role-filter" className="sr-only">
            Filter by role
          </label>
          <select
            id="admin-role-filter"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value as UserRole | "");
              setPage(1);
            }}
            className="h-10 rounded-md border border-border-default bg-surface px-3 text-sm text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:w-44"
          >
            <option value="">All roles</option>
            <option value="ATTENDEE">Attendee</option>
            <option value="ORGANIZER">Organizer</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            message={getApiErrorMessage(error, "Could not load users.")}
            onRetry={() => void refetch()}
          />
        ) : users.length === 0 ? (
          <EmptyState
            title="No users found"
            description="Try clearing your search or role filter."
          />
        ) : (
          <>
            <div className="overflow-x-auto rounded-lg border border-border-default bg-surface">
              <table className="w-full min-w-[740px] text-left text-sm">
                <thead className="border-b border-border-default bg-subtle text-xs font-medium text-ink-secondary">
                  <tr>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Activity</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {users.map((user) => {
                    const isSelf = currentUser?.id === user.id;
                    return (
                      <tr key={user.id} className="hover:bg-page/60">
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-ink-primary">
                            {user.name}{" "}
                            {isSelf ? (
                              <span className="text-xs text-ink-muted">(You)</span>
                            ) : null}
                          </p>
                          <p className="text-xs text-ink-secondary">
                            {user.email}
                          </p>
                        </td>

                        <td className="px-4 py-3.5">
                          <select
                            aria-label={`Change role for ${user.name}`}
                            disabled={isSelf || isUpdatingRole}
                            value={user.role}
                            onChange={(e) =>
                              void handleRoleChange(
                                user.id,
                                e.target.value as UserRole
                              )
                            }
                            className="h-8 rounded-md border border-border-default bg-surface px-2.5 text-xs font-medium text-ink-primary disabled:opacity-50"
                          >
                            <option value="ATTENDEE">ATTENDEE</option>
                            <option value="ORGANIZER">ORGANIZER</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5 text-xs text-ink-secondary">
                          {user._count.organizedEvents} events ·{" "}
                          {user._count.bookings} bookings
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5">
                          <StatusBadge
                            status={user.isBlocked ? "BLOCKED" : "ACTIVE"}
                          />
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5 text-right">
                          <Button
                            variant={user.isBlocked ? "outline" : "ghost"}
                            size="sm"
                            disabled={isSelf || isUpdatingBlock}
                            onClick={() => setBlockTarget(user)}
                            className={
                              user.isBlocked
                                ? undefined
                                : "text-red-700 hover:bg-red-50 hover:text-red-800"
                            }
                          >
                            {user.isBlocked ? (
                              <>
                                <CheckCircle2
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                Unblock
                              </>
                            ) : (
                              <>
                                <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                                Block
                              </>
                            )}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {meta && meta.totalPages > 1 ? (
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Previous
                </Button>
                <span className="font-mono text-xs text-ink-secondary">
                  Page {meta.page} of {meta.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            ) : null}
          </>
        )}

        <ConfirmDialog
          open={blockTarget !== null}
          title={
            blockTarget?.isBlocked ? "Unblock this user?" : "Block this user?"
          }
          description={
            blockTarget?.isBlocked
              ? `${blockTarget.name} will be able to sign in and use Eventide again.`
              : `${blockTarget?.name ?? ""} will immediately lose access to all private routes and APIs.`
          }
          confirmLabel={blockTarget?.isBlocked ? "Unblock User" : "Block User"}
          isDestructive={!blockTarget?.isBlocked}
          isPending={isUpdatingBlock}
          onCancel={() => setBlockTarget(null)}
          onConfirm={() => void handleConfirmBlock()}
        />
      </div>
  );
}

export default function AdminUsersPage(): ReactNode {
  return (
    <RouteGuard allowedRoles={["ADMIN"]}>
      <AdminUsersContent />
    </RouteGuard>
  );
}
