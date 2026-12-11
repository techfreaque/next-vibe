import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import { db } from "next-vibe/database";

import { contactPartners } from "@/contacts/db";
import { purchasingVendorMailBindings } from "@/purchasing/db";

import { type MailboxBinding, readEnvMailboxBindings } from "./env";

/**
 * Mail bindings live on the vendor record. The THEA_MAIL_BILLS_BINDINGS env
 * JSON is a deprecated fallback, used only for companies that have no binding
 * rows at all (active or not), so a deactivated row never revives an env entry.
 */
export async function loadMailboxBindings(
  companyIds?: readonly string[],
): Promise<MailboxBinding[]> {
  if (companyIds && companyIds.length === 0) {
    return [];
  }
  const rows = await db
    .select({ binding: purchasingVendorMailBindings })
    .from(purchasingVendorMailBindings)
    .innerJoin(
      contactPartners,
      and(
        eq(contactPartners.id, purchasingVendorMailBindings.vendorId),
        eq(contactPartners.companyId, purchasingVendorMailBindings.companyId),
      ),
    )
    .where(
      companyIds
        ? inArray(purchasingVendorMailBindings.companyId, [...companyIds])
        : undefined,
    );
  const companiesWithRows = new Set(
    rows.map(({ binding }) => binding.companyId),
  );
  const fromTable = rows
    .filter(({ binding }) => binding.isActive)
    .map(({ binding }) => toMailboxBinding(binding));
  const fromEnv = readEnvMailboxBindings().filter(
    (binding) =>
      !companiesWithRows.has(binding.companyId) &&
      (!companyIds || companyIds.includes(binding.companyId)),
  );
  return [...fromTable, ...fromEnv];
}

export function toMailboxBinding(
  row: typeof purchasingVendorMailBindings.$inferSelect,
): MailboxBinding {
  return {
    sender: row.sender.toLowerCase(),
    recipient: row.recipient?.toLowerCase() ?? undefined,
    companyId: row.companyId,
    vendorId: row.vendorId,
    debitAccountId: row.debitAccountId,
    nativeCurrency: row.nativeCurrency ?? undefined,
    autoDraft: row.autoDraft,
    providerSender: row.providerSender?.toLowerCase() ?? undefined,
    providerSubjectPrefix: row.providerSubjectPrefix ?? undefined,
    costDocument: row.costDocument ?? undefined,
    allowAiReview: row.allowAiReview,
  };
}
