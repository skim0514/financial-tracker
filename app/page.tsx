import { prisma } from "@/lib/prisma";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SpendingChart } from "@/components/SpendingChart";
import { TransactionTable } from "@/components/TransactionTable";
import { startOfMonth, endOfMonth } from "date-fns";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const revalidate = 0;

async function getDashboardData() {
  const [accounts, recentTransactions] = await Promise.all([
    prisma.account.findMany(),
    prisma.transaction.findMany({
      include: { account: { select: { name: true, mask: true } } },
      orderBy: { date: "desc" },
      take: 10,
    }),
  ]);

  let totalAssets = 0;
  let totalLiabilities = 0;
  for (const account of accounts) {
    if (account.type === "credit" || account.type === "loan") {
      totalLiabilities += account.balance;
    } else {
      totalAssets += account.balance;
    }
  }

  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const monthlyTransactions = await prisma.transaction.findMany({
    where: {
      date: { gte: monthStart, lte: monthEnd },
      amount: { gt: 0 },
      pending: false,
    },
  });

  const categoryTotals: Record<string, number> = {};
  for (const tx of monthlyTransactions) {
    const cat = tx.category ?? "Uncategorized";
    categoryTotals[cat] = (categoryTotals[cat] ?? 0) + tx.amount;
  }

  const spendingData = Object.entries(categoryTotals)
    .map(([category, amount]) => ({
      category,
      amount: Math.round(amount * 100) / 100,
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 8);

  const lastSnapshot = await prisma.netWorthSnapshot.findFirst({
    orderBy: { date: "desc" },
    skip: 1,
  });

  return {
    totalAssets,
    totalLiabilities,
    netWorth: totalAssets - totalLiabilities,
    recentTransactions,
    spendingData,
    lastNetWorth: lastSnapshot?.netWorth ?? null,
    hasAccounts: accounts.length > 0,
  };
}

export default async function DashboardPage() {
  const data = await getDashboardData();

  const netWorthChange =
    data.lastNetWorth !== null ? data.netWorth - data.lastNetWorth : null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {!data.hasAccounts && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 gap-3">
            <p className="text-muted-foreground text-center">
              No accounts connected yet. Link your first bank account to get
              started.
            </p>
            <Link href="/accounts">
              <Button>Connect Account</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {data.hasAccounts && (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Net Worth</CardDescription>
                <CardTitle className="text-3xl">
                  $
                  {data.netWorth.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {netWorthChange !== null && (
                  <p
                    className={`text-sm ${
                      netWorthChange >= 0 ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {netWorthChange >= 0 ? "+" : ""}$
                    {netWorthChange.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{" "}
                    since last sync
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Assets</CardDescription>
                <CardTitle className="text-3xl text-green-600">
                  $
                  {data.totalAssets.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Checking, savings &amp; investments
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Liabilities</CardDescription>
                <CardTitle className="text-3xl text-red-600">
                  $
                  {data.totalLiabilities.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Credit cards &amp; loans
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Spending This Month</CardTitle>
                <CardDescription>By category</CardDescription>
              </CardHeader>
              <CardContent>
                <SpendingChart data={data.spendingData} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Recent Transactions</CardTitle>
                    <CardDescription>Last 10 transactions</CardDescription>
                  </div>
                  <Link href="/transactions">
                    <Button variant="ghost" size="sm">
                      View all
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <TransactionTable
                  transactions={data.recentTransactions.map((tx) => ({
                    ...tx,
                    date: tx.date.toISOString(),
                  }))}
                />
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
