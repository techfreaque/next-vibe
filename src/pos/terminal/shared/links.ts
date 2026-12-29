import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { accountNodes } from "@/chart-of-accounts/db";
import { AccountSubtype } from "@/chart-of-accounts/enum";
import { warehouses } from "@/inventory/db";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** The warehouse a till may sell from: active and of the same company. */
export async function findTillWarehouse(
  tx: Transaction,
  companyId: string,
  warehouseId: string,
): Promise<{ name: string } | undefined> {
  const [warehouse] = await tx
    .select({ name: warehouses.name })
    .from(warehouses)
    .where(
      and(
        eq(warehouses.id, warehouseId),
        eq(warehouses.companyId, companyId),
        eq(warehouses.isActive, true),
      ),
    )
    .for("share");
  return warehouse;
}

/** A drawer account is a postable cash or bank account of the same company. */
export async function isTillCashAccount(
  tx: Transaction,
  companyId: string,
  accountId: string,
): Promise<boolean> {
  const [account] = await tx
    .select({ id: accountNodes.id })
    .from(accountNodes)
    .where(
      and(
        eq(accountNodes.id, accountId),
        eq(accountNodes.companyId, companyId),
        eq(accountNodes.isPostable, true),
        eq(accountNodes.isActive, true),
        inArray(accountNodes.subtype, [
          AccountSubtype.CASH,
          AccountSubtype.BANK,
        ]),
      ),
    )
    .limit(1);
  return account !== undefined;
}
