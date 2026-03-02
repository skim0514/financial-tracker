"use client";

import { useEffect, useState, useCallback } from "react";
import { AccountCard } from "@/components/AccountCard";
import { PlaidLinkButton } from "@/components/PlaidLink";
import { Button } from "@/components/ui/button";

interface Account {
  id: string;
  name: string;
  officialName: string | null;
  type: string;
  subtype: string | null;
  balance: number;
  currency: string;
  mask: string | null;
  item: { institutionName: string | null };
}

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const fetchAccounts = useCallback(async () => {
    const res = await fetch("/api/accounts");
    const data = await res.json();
    setAccounts(Array.isArray(data) ? data : []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await fetch("/api/accounts/sync", { method: "POST" });
      await fetchAccounts();
    } finally {
      setSyncing(false);
    }
  };

  // Group accounts by institution
  const byInstitution: Record<string, Account[]> = {};
  for (const account of accounts) {
    const inst = account.item.institutionName ?? "Unknown Institution";
    if (!byInstitution[inst]) byInstitution[inst] = [];
    byInstitution[inst].push(account);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Accounts</h1>
        <div className="flex gap-2">
          {accounts.length > 0 && (
            <Button variant="outline" onClick={handleSync} disabled={syncing}>
              {syncing ? "Syncing..." : "Sync All"}
            </Button>
          )}
          <PlaidLinkButton onSuccess={fetchAccounts} />
        </div>
      </div>

      {loading && (
        <p className="text-muted-foreground">Loading accounts...</p>
      )}

      {!loading && accounts.length === 0 && (
        <div className="border border-dashed rounded-lg p-12 flex flex-col items-center gap-3">
          <p className="text-muted-foreground text-center">
            No accounts connected yet.
          </p>
          <p className="text-sm text-muted-foreground text-center">
            Click &quot;Connect Account&quot; to link your bank via Plaid.
            <br />
            In sandbox mode, use: <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">user_good</code> /{" "}
            <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">pass_good</code>
          </p>
        </div>
      )}

      {Object.entries(byInstitution).map(([institution, instAccounts]) => (
        <div key={institution} className="space-y-3">
          <h2 className="text-lg font-semibold">{institution}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {instAccounts.map((account) => (
              <AccountCard key={account.id} account={account} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
