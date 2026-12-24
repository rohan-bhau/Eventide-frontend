"use client";

import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent, type ReactNode } from "react";
import {
  EventCard,
  EventCardSkeleton,
} from "@/components/events/event-card";
import { PublicShell } from "@/components/layout/public-shell";
import { EmptyState, ErrorState } from "@/components/shared/state-views";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/apiError";
import { EVENT_CATEGORIES } from "@/schemas/event.schema";
import {
  useGetEventsQuery,
  type ListEventsParams,
} from "@/store/api/eventsApi";
import { EVENT_CATEGORY_LABELS, type EventCategory } from "@/types/event";

function BrowseEventsContent(): ReactNode {
  const router = useRouter();
  const searchParams = useSearchParams();

  const q = searchParams.get("q") ?? "";
  const category = (searchParams.get("category") ?? "") as EventCategory | "";
  const city = searchParams.get("city") ?? "";
  const minPriceDollars = searchParams.get("minPrice") ?? "";
  const maxPriceDollars = searchParams.get("maxPrice") ?? "";
  const availableOnly = searchParams.get("availableOnly") === "true";
  const sort = (searchParams.get("sort") ?? "date_asc") as NonNullable<
    ListEventsParams["sort"]
  >;
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);

  const [searchInput, setSearchInput] = useState(q);
  const [cityInput, setCityInput] = useState(city);
  const [minInput, setMinInput] = useState(minPriceDollars);
  const [maxInput, setMaxInput] = useState(maxPriceDollars);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const queryArgs: ListEventsParams = {
    q: q || undefined,
    category: category || undefined,
    city: city || undefined,
    minPrice:
      minPriceDollars !== "" && Number.isFinite(Number(minPriceDollars))
        ? Math.round(Number(minPriceDollars) * 100)
        : undefined,
    maxPrice:
      maxPriceDollars !== "" && Number.isFinite(Number(maxPriceDollars))
        ? Math.round(Number(maxPriceDollars) * 100)
        : undefined,
    availableOnly: availableOnly || undefined,
    sort,
    page,
    limit: 9,
  };

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetEventsQuery(queryArgs);

  const events = data?.data.events ?? [];
  const meta = data?.meta;

  function updateQuery(updates: Record<string, string | null>): void {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (!value) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    }
    if (!("page" in updates)) {
      next.delete("page");
    }
    const qs = next.toString();
    router.push(qs ? `/events?${qs}` : "/events");
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    updateQuery({ q: searchInput.trim() || null });
  }

  function handleApplySideFilters(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    updateQuery({
      city: cityInput.trim() || null,
      minPrice: minInput.trim() || null,
      maxPrice: maxInput.trim() || null,
    });
    setMobileFiltersOpen(false);
  }

  function handleResetFilters(): void {
    setSearchInput("");
    setCityInput("");
    setMinInput("");
    setMaxInput("");
    setMobileFiltersOpen(false);
    router.push("/events");
  }

  const hasActiveFilters = Boolean(
    q || category || city || minPriceDollars || maxPriceDollars || availableOnly
  );

  const filterForm = (
    <form onSubmit={handleApplySideFilters} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="filter-category">Category</Label>
        <select
          id="filter-category"
          value={category}
          onChange={(e) => updateQuery({ category: e.target.value || null })}
          className="h-10 w-full rounded-md border border-border-default bg-surface px-3 text-sm text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <option value="">All categories</option>
          {EVENT_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {EVENT_CATEGORY_LABELS[item]}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="filter-city">City</Label>
        <Input
          id="filter-city"
          value={cityInput}
          onChange={(e) => setCityInput(e.target.value)}
          placeholder="e.g. Dhaka"
        />
      </div>

      <div className="space-y-1.5">
        <span className="block text-sm font-medium text-ink-primary">
          Price range (USD)
        </span>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label htmlFor="filter-min-price" className="sr-only">
              Minimum price
            </Label>
            <Input
              id="filter-min-price"
              type="number"
              min="0"
              placeholder="Min"
              value={minInput}
              onChange={(e) => setMinInput(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="filter-max-price" className="sr-only">
              Maximum price
            </Label>
            <Input
              id="filter-max-price"
              type="number"
              min="0"
              placeholder="Max"
              value={maxInput}
              onChange={(e) => setMaxInput(e.target.value)}
            />
          </div>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-ink-primary cursor-pointer">
        <input
          type="checkbox"
          checked={availableOnly}
          onChange={(e) =>
            updateQuery({ availableOnly: e.target.checked ? "true" : null })
          }
          className="h-4 w-4 rounded border-border-strong accent-accent"
        />
        <span>Available seats only</span>
      </label>

      <div className="flex flex-col gap-2 pt-1">
        <Button type="submit" size="sm" className="w-full">
          Apply filters
        </Button>
        {hasActiveFilters ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleResetFilters}
            className="w-full"
          >
            Reset filters
          </Button>
        ) : null}
      </div>
    </form>
  );

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
            Browse Events
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Search, filter, and sort published events across all categories.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <label htmlFor="browse-search" className="sr-only">
                Search events
              </label>
              <Input
                id="browse-search"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search title, venue, or city..."
                className="pl-9"
              />
            </div>
            <Button type="submit" variant="outline">
              Search
            </Button>
          </form>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Filters
            </Button>

            <label htmlFor="browse-sort" className="sr-only">
              Sort events
            </label>
            <select
              id="browse-sort"
              value={sort}
              onChange={(e) => updateQuery({ sort: e.target.value })}
              className="h-10 rounded-md border border-border-default bg-surface px-3 text-sm text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <option value="date_asc">Soonest first</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">Recently added</option>
            </select>
          </div>
        </div>

        {mobileFiltersOpen ? (
          <div className="mt-4 rounded-lg border border-border-default bg-surface p-4 lg:hidden">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-ink-primary">
                Filters
              </span>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-md p-1 text-ink-secondary hover:bg-subtle cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {filterForm}
          </div>
        ) : null}

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="rounded-lg border border-border-default bg-surface p-5">
              <h2 className="mb-4 text-sm font-semibold text-ink-primary">
                Filters
              </h2>
              {filterForm}
            </div>
          </aside>

          <div className="lg:col-span-9">
            {meta ? (
              <p className="mb-4 text-xs font-medium text-ink-secondary">
                {meta.total === 0
                  ? "0 events found"
                  : `Showing ${events.length} of ${meta.total} events${isFetching ? " (updating...)" : ""}`}
              </p>
            ) : null}

            {isLoading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <EventCardSkeleton key={index} />
                ))}
              </div>
            ) : isError ? (
              <ErrorState
                message={getApiErrorMessage(error, "Could not fetch events.")}
                onRetry={() => void refetch()}
              />
            ) : events.length === 0 ? (
              <EmptyState
                title="No matching events"
                description="Try adjusting your search keywords, category, or price range."
                actionLabel={hasActiveFilters ? "Reset filters" : undefined}
                onAction={hasActiveFilters ? handleResetFilters : undefined}
              />
            ) : (
              <>
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {events.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>

                {meta && meta.totalPages > 1 ? (
                  <nav
                    aria-label="Pagination"
                    className="mt-8 flex items-center justify-between border-t border-border-default pt-4"
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => updateQuery({ page: String(page - 1) })}
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      Previous
                    </Button>
                    <span className="font-mono text-xs tabular-nums text-ink-secondary">
                      Page {meta.page} of {meta.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= meta.totalPages}
                      onClick={() => updateQuery({ page: String(page + 1) })}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </nav>
                ) : null}
              </>
            )}
          </div>
        </div>
      </div>
    </PublicShell>
  );
}

export default function BrowseEventsPage(): ReactNode {
  return (
    <Suspense fallback={null}>
      <BrowseEventsContent />
    </Suspense>
  );
}
