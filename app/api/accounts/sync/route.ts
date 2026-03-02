import { NextResponse } from "next/server";
import { plaidClient } from "@/lib/plaid";
import { prisma } from "@/lib/prisma";
import { subDays } from "date-fns";

export async function POST() {
  try {
    const items = await prisma.plaidItem.findMany({
      include: { accounts: true },
    });

    for (const item of items) {
      // Sync balances
      const accountsResponse = await plaidClient.accountsGet({
        access_token: item.accessToken,
      });

      for (const account of accountsResponse.data.accounts) {
        await prisma.account.update({
          where: { plaidId: account.account_id },
          data: {
            balance: account.balances.current ?? 0,
            updatedAt: new Date(),
          },
        });
      }

      // Sync transactions (last 30 days)
      const endDate = new Date().toISOString().split("T")[0];
      const startDate = subDays(new Date(), 30).toISOString().split("T")[0];

      const txResponse = await plaidClient.transactionsGet({
        access_token: item.accessToken,
        start_date: startDate,
        end_date: endDate,
      });

      for (const tx of txResponse.data.transactions) {
        const account = await prisma.account.findUnique({
          where: { plaidId: tx.account_id },
        });
        if (!account) continue;

        await prisma.transaction.upsert({
          where: { plaidId: tx.transaction_id },
          update: {
            pending: tx.pending,
            amount: tx.amount,
          },
          create: {
            plaidId: tx.transaction_id,
            name: tx.name,
            amount: tx.amount,
            date: new Date(tx.date),
            category: tx.category?.[0] ?? null,
            categoryId: tx.category_id ?? null,
            pending: tx.pending,
            accountId: account.id,
          },
        });
      }
    }

    // Take net worth snapshot after sync
    const accounts = await prisma.account.findMany();
    let totalAssets = 0;
    let totalLiabilities = 0;

    for (const account of accounts) {
      if (account.type === "credit" || account.type === "loan") {
        totalLiabilities += account.balance;
      } else {
        totalAssets += account.balance;
      }
    }

    await prisma.netWorthSnapshot.create({
      data: {
        netWorth: totalAssets - totalLiabilities,
        totalAssets,
        totalLiabilities,
      },
    });

    return NextResponse.json({ success: true, syncedItems: items.length });
  } catch (error) {
    console.error("Error syncing accounts:", error);
    return NextResponse.json(
      { error: "Failed to sync accounts" },
      { status: 500 }
    );
  }
}
