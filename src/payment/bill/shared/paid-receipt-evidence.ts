import "server-only";

import { and, eq } from "drizzle-orm";
import type { db } from "next-vibe/database";

import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { accountingOriginals } from "@/finance/document-archive/db";
import type { InvoiceFacts } from "@/finance/supplier-evidence/upload/bank-match";
import { confirmsPaidReceipt } from "@/finance/supplier-evidence/upload/paid-receipt";
import {
  decryptEvidence,
  readPdfText,
} from "@/messenger/system-mailbox/bills/attachments";
import { billMailboxReview } from "@/messenger/system-mailbox/bills/db";

export async function hasPaidReceiptEvidence(
  tx: Pick<typeof db, "select"> | LedgerTransaction,
  bill: { id: string; companyId: string; billNumber: string | null },
  vendorId: string | undefined,
  invoice: InvoiceFacts,
): Promise<boolean> {
  if (!bill.billNumber?.trim()) {
    return false;
  }
  const originals = await tx
    .select({ contents: accountingOriginals.contents })
    .from(accountingOriginals)
    .where(
      and(
        eq(accountingOriginals.companyId, bill.companyId),
        eq(accountingOriginals.billId, bill.id),
        eq(accountingOriginals.mimeType, "application/pdf"),
      ),
    )
    .limit(2);
  const [original] = originals;
  const facts = { ...invoice, reference: bill.billNumber };
  if (original) {
    return (
      originals.length === 1 &&
      confirmsPaidReceipt(await readPdfText(original.contents), facts)
    );
  }
  if (!vendorId) {
    return false;
  }
  const reviews = await tx
    .select({
      namespace: billMailboxReview.namespace,
      uidValidity: billMailboxReview.uidValidity,
      uid: billMailboxReview.uid,
      issue: billMailboxReview.issue,
      evidence: billMailboxReview.evidence,
    })
    .from(billMailboxReview)
    .where(
      and(
        eq(billMailboxReview.companyId, bill.companyId),
        eq(billMailboxReview.vendorId, vendorId),
        eq(billMailboxReview.billId, bill.id),
        eq(billMailboxReview.status, "posted"),
      ),
    )
    .limit(2);
  const [review] = reviews;
  if (
    !review ||
    reviews.length !== 1 ||
    review.issue === "conflictingDocuments" ||
    review.issue === "unsupportedContent"
  ) {
    return false;
  }
  const evidence = decryptEvidence(
    review.evidence,
    JSON.stringify([
      review.namespace,
      review.uidValidity,
      review.uid,
      bill.companyId,
    ]),
  );
  const [attachment] = evidence ?? [];
  return evidence?.length === 1 && attachment?.kind === "pdf"
    ? confirmsPaidReceipt(
        await readPdfText(Buffer.from(attachment.data, "base64")),
        facts,
      )
    : false;
}
