/**
 * Bill lines may only point at the bill company's own products and ledger
 * accounts. Foreign ids never leaked data, but stored them as dangling
 * references; this keeps every line inside its company.
 */

import "server-only";

import { and, eq, inArray } from "drizzle-orm";

import { accountNodes } from "@/chart-of-accounts/db";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { estimateProductScope } from "@/payment/estimate/shared/draft";

export async function billLineRefsInCompany(
  tx: LedgerTransaction,
  companyId: string,
  userId: string,
  lines: readonly {
    productId?: string | null;
    expenseAccountId?: string | null;
  }[],
): Promise<boolean> {
  const productIds = lines.flatMap((line) =>
    line.productId ? [line.productId] : [],
  );
  if (!(await estimateProductScope(tx, companyId, userId, productIds))) {
    return false;
  }
  const accountIds = [
    ...new Set(
      lines.flatMap((line) =>
        line.expenseAccountId ? [line.expenseAccountId] : [],
      ),
    ),
  ];
  if (accountIds.length === 0) {
    return true;
  }
  const accounts = await tx
    .select({ id: accountNodes.id })
    .from(accountNodes)
    .where(
      and(
        inArray(accountNodes.id, accountIds),
        eq(accountNodes.companyId, companyId),
      ),
    );
  return accounts.length === accountIds.length;
}
