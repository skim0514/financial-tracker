"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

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

interface AccountCardProps {
  account: Account;
}

const accountTypeColors: Record<string, string> = {
  depository: "bg-green-100 text-green-800",
  credit: "bg-red-100 text-red-800",
  investment: "bg-blue-100 text-blue-800",
  loan: "bg-orange-100 text-orange-800",
};

export function AccountCard({ account }: AccountCardProps) {
  const isLiability = account.type === "credit" || account.type === "loan";

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-base">{account.name}</CardTitle>
            {account.item.institutionName && (
              <p className="text-sm text-muted-foreground">
                {account.item.institutionName}
              </p>
            )}
          </div>
          <Badge
            className={
              accountTypeColors[account.type] ?? "bg-gray-100 text-gray-800"
            }
            variant="outline"
          >
            {account.subtype ?? account.type}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold">
            <span className={isLiability ? "text-red-600" : ""}>
              {isLiability ? "-" : ""}$
              {Math.abs(account.balance).toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </span>
          {account.mask && (
            <span className="text-sm text-muted-foreground">
              ···· {account.mask}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
