import { NextRequest, NextResponse } from "next/server";
import { plaidClient } from "@/lib/plaid";
import { prisma } from "@/lib/prisma";
import { subDays } from "date-fns";

export async function POST(request: NextRequest) {
  try {
    const { public_token, institution_name } = await request.json();

    // Exchange public token for access token
    const exchangeResponse = await plaidClient.itemPublicTokenExchange({
      public_token,
    });

    const accessToken = exchangeResponse.data.access_token;
    const itemId = exchangeResponse.data.item_id;

    // Save PlaidItem to DB
    const plaidItem = await prisma.plaidItem.create({
      data: {
        accessToken,
        itemId,
        institutionName: institution_name ?? null,
      },
    });

    // Fetch accounts
    const accountsResponse = await plaidClient.accountsGet({
      access_token: accessToken,
    });

    for (const account of accountsResponse.data.accounts) {
      await prisma.account.upsert({
        where: { plaidId: account.account_id },
        update: {
          balance: account.balances.current ?? 0,
          updatedAt: new Date(),
        },
        create: {
          plaidId: account.account_id,
          name: account.name,
          officialName: account.official_name ?? null,
          type: account.type,
          subtype: account.subtype ?? null,
          balance: account.balances.current ?? 0,
          currency: account.balances.iso_currency_code ?? "USD",
          mask: account.mask ?? null,
          itemId: plaidItem.id,
        },
      });
    }

    // Fetch 30 days of transactions
    const endDate = new Date().toISOString().split("T")[0];
    const startDate = subDays(new Date(), 30).toISOString().split("T")[0];

    const txResponse = await plaidClient.transactionsGet({
      access_token: accessToken,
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
        update: {},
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

    // Take net worth snapshot
    await takeNetWorthSnapshot();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error exchanging token:", error);
    return NextResponse.json(
      { error: "Failed to link account" },
      { status: 500 }
    );
  }
}

async function takeNetWorthSnapshot() {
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
}
