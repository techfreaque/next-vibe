import "server-only";

import { and, eq } from "drizzle-orm";

import type { ProfileCountry } from "@/tax/compliance/profiles";

import { accountNodes } from "../db";
import { TEMPLATE_NODES } from "../templates/nodes";
import type { LedgerTransaction } from "./ledger-write";

/**
 * The company's account with a code of its country's chart. A chart that was
 * set up before the template had the account gets it now. Null when neither
 * the company nor the template knows the code. The caller holds the company lock.
 */
export async function ensureTemplateAccount(
  tx: LedgerTransaction,
  companyId: string,
  template: ProfileCountry,
  code: string,
): Promise<string | null> {
  const findByCode = async (wanted: string): Promise<string | null> => {
    const [account] = await tx
      .select({ id: accountNodes.id })
      .from(accountNodes)
      .where(
        and(
          eq(accountNodes.companyId, companyId),
          eq(accountNodes.code, wanted),
        ),
      )
      .limit(1);
    return account?.id ?? null;
  };
  const existing = await findByCode(code);
  if (existing) {
    return existing;
  }
  const node = TEMPLATE_NODES[template].find((entry) => entry.code === code);
  if (!node) {
    return null;
  }
  const [created] = await tx
    .insert(accountNodes)
    .values({
      companyId,
      code: node.code,
      name: node.name,
      type: node.type,
      subtype: node.subtype,
      parentId: node.parentCode ? await findByCode(node.parentCode) : null,
      isPostable: node.isPostable,
      isActive: true,
      isSystem: true,
      sortOrder: node.sortOrder,
    })
    .returning({ id: accountNodes.id });
  return created?.id ?? null;
}
