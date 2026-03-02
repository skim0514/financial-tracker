"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

interface Transaction {
  id: string;
  name: string;
  amount: number;
  date: string;
  category: string | null;
  pending: boolean;
  account: { name: string; mask: string | null };
}

interface TransactionTableProps {
  transactions: Transaction[];
}

export function TransactionTable({ transactions }: TransactionTableProps) {
  if (transactions.length === 0) {
    return (
      <div className="flex items-center justify-center py-12 text-muted-foreground">
        No transactions found.
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>Merchant</TableHead>
          <TableHead>Account</TableHead>
          <TableHead>Category</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {transactions.map((tx) => (
          <TableRow key={tx.id}>
            <TableCell className="text-muted-foreground whitespace-nowrap">
              {format(new Date(tx.date), "MMM d, yyyy")}
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                {tx.name}
                {tx.pending && (
                  <Badge variant="outline" className="text-xs">
                    Pending
                  </Badge>
                )}
              </div>
            </TableCell>
            <TableCell className="text-muted-foreground">
              {tx.account.name}
              {tx.account.mask ? ` ···· ${tx.account.mask}` : ""}
            </TableCell>
            <TableCell>
              {tx.category && (
                <Badge variant="secondary">{tx.category}</Badge>
              )}
            </TableCell>
            <TableCell
              className={`text-right font-medium ${
                tx.amount > 0 ? "text-red-600" : "text-green-600"
              }`}
            >
              {tx.amount > 0 ? "-" : "+"}$
              {Math.abs(tx.amount).toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
