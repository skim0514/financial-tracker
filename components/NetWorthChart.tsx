"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { format } from "date-fns";

interface Snapshot {
  id: string;
  date: string;
  netWorth: number;
  totalAssets: number;
  totalLiabilities: number;
}

interface NetWorthChartProps {
  snapshots: Snapshot[];
}

const formatCurrency = (value: number) =>
  `$${Math.abs(value).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

export function NetWorthChart({ snapshots }: NetWorthChartProps) {
  const data = snapshots.map((s) => ({
    date: format(new Date(s.date), "MMM d"),
    "Net Worth": Math.round(s.netWorth),
    Assets: Math.round(s.totalAssets),
    Liabilities: Math.round(s.totalLiabilities),
  }));

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        No data yet. Connect an account and sync to see your net worth over time.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={350}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis tickFormatter={formatCurrency} />
        <Tooltip formatter={(value) => formatCurrency(Number(value))} />
        <Legend />
        <Line
          type="monotone"
          dataKey="Net Worth"
          stroke="#6366f1"
          strokeWidth={2}
          dot={false}
        />
        <Line
          type="monotone"
          dataKey="Assets"
          stroke="#22c55e"
          strokeWidth={2}
          dot={false}
        />
        <Line
          type="monotone"
          dataKey="Liabilities"
          stroke="#ef4444"
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
