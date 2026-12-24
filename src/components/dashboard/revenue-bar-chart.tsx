"use client";

import type { ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface RevenueBarPoint {
  label: string;
  revenueDollars: number;
}

export interface RevenueBarChartProps {
  title: string;
  subtitle: string;
  data: RevenueBarPoint[];
  emptyMessage?: string;
}

export function RevenueBarChart({
  title,
  subtitle,
  data,
  emptyMessage = "No paid bookings recorded yet.",
}: RevenueBarChartProps): ReactNode {
  const hasRevenue = data.some((point) => point.revenueDollars > 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <p className="text-xs text-ink-secondary">{subtitle}</p>
      </CardHeader>
      <CardContent>
        {data.length === 0 || !hasRevenue ? (
          <div className="flex h-56 items-center justify-center rounded-md border border-dashed border-border-default bg-page text-sm text-ink-muted">
            {emptyMessage}
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 8, right: 12, left: 0, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e4e4e7"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#52525b", fontSize: 12 }}
                  axisLine={{ stroke: "#e4e4e7" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#52525b", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value: number) => `$${value}`}
                />
                <Tooltip
                  formatter={(value) => [
                    `$${Number(value ?? 0).toFixed(2)}`,
                    "Revenue",
                  ]}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #e4e4e7",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="revenueDollars"
                  fill="#0f766e"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={44}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
