/** Reads the documents and the contacts of a handover. */

import "server-only";

import { and, eq, inArray, isNull } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { EndpointLogger } from "next-vibe/logger/types";

import { contactPartners } from "@/contacts/db";
import { recordAttachments } from "@/documents/db";
import { AttachmentRecordType } from "@/documents/enum";
import { accountingOriginals } from "@/finance/document-archive/db";

import type { LedgerTransaction } from "../shared/ledger-write";
import type { Collected, CollectedEntry } from "./collect";
import { isPackageFile, type PackageFile } from "./documents";
import type { HandoverPartner } from "./handover";

type Reader = Pick<LedgerTransaction, "select">;

/** Name, address and bank account of each customer and supplier. */
export async function partnerDetails(
  tx: Reader,
  partners: Collected["partners"],
): Promise<HandoverPartner[]> {
  const ids = [...new Set(partners.map(({ partnerId }) => partnerId))];
  return ids.length === 0
    ? []
    : await tx
        .select({
          id: contactPartners.id,
          kind: contactPartners.kind,
          name: contactPartners.name,
          firstName: contactPartners.firstName,
          lastName: contactPartners.lastName,
          code: contactPartners.code,
          vatNumber: contactPartners.vatNumber,
          street: contactPartners.addressLine1,
          addition: contactPartners.addressLine2,
          postalCode: contactPartners.postalCode,
          city: contactPartners.city,
          country: contactPartners.country,
          phone: contactPartners.phone,
          email: contactPartners.email,
          iban: contactPartners.iban,
          bic: contactPartners.bic,
        })
        .from(contactPartners)
        .where(inArray(contactPartners.id, ids));
}

const ATTACHED_TO = {
  invoice: AttachmentRecordType.INVOICE,
  bill: AttachmentRecordType.BILL,
  expenseReport: AttachmentRecordType.EXPENSE_REPORT,
  vendorCredit: AttachmentRecordType.VENDOR_CREDIT,
  entry: AttachmentRecordType.JOURNAL_ENTRY,
} as const;

/** Received originals and attached files of the entries, without their contents. */
export async function storedFiles(
  tx: Reader,
  companyId: string,
  entries: readonly CollectedEntry[],
): Promise<
  {
    id: string;
    source: "original" | "attachment";
    fileId: string;
    filename: string;
    length: number;
  }[]
> {
  const documents = new Map(
    entries.map(({ record }) => [record.id, record.kind]),
  );
  const ids = [...documents.keys()];
  if (ids.length === 0) {
    return [];
  }
  const originals = await tx
    .select({
      id: accountingOriginals.billId,
      fileId: accountingOriginals.id,
      filename: accountingOriginals.filename,
      length: accountingOriginals.length,
      sha256: accountingOriginals.sha256,
    })
    .from(accountingOriginals)
    .where(
      and(
        eq(accountingOriginals.companyId, companyId),
        inArray(accountingOriginals.billId, ids),
      ),
    )
    .orderBy(accountingOriginals.sequence);
  const attachments = await tx
    .select({
      id: recordAttachments.recordId,
      type: recordAttachments.recordType,
      fileId: recordAttachments.id,
      filename: recordAttachments.filename,
      length: recordAttachments.length,
      sha256: recordAttachments.sha256,
    })
    .from(recordAttachments)
    .where(
      and(
        eq(recordAttachments.companyId, companyId),
        inArray(recordAttachments.recordId, ids),
        isNull(recordAttachments.deletedAt),
      ),
    )
    .orderBy(recordAttachments.createdAt);
  const seen = new Set<string>();
  return [
    ...originals.map((row) => ({ ...row, source: "original" as const })),
    ...attachments
      .filter(({ id, type }) => {
        const kind = documents.get(id);
        return kind && ATTACHED_TO[kind] === type;
      })
      .map((row) => ({ ...row, source: "attachment" as const })),
  ].filter(({ id, sha256, filename }) => {
    const key = `${id}:${sha256}`;
    if (seen.has(key) || !isPackageFile(filename)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

export async function readFiles(
  tx: Reader,
  files: Awaited<ReturnType<typeof storedFiles>>,
): Promise<PackageFile[]> {
  const result: PackageFile[] = [];
  for (const { id, source, fileId, filename } of files) {
    const [row] =
      source === "original"
        ? await tx
            .select({ bytes: accountingOriginals.contents })
            .from(accountingOriginals)
            .where(eq(accountingOriginals.id, fileId))
        : await tx
            .select({ bytes: recordAttachments.contents })
            .from(recordAttachments)
            .where(eq(recordAttachments.id, fileId));
    if (row) {
      result.push({ id, filename, bytes: row.bytes });
    }
  }
  return result;
}

/** The company's own invoices as the PDF its customers get. */
export async function invoiceFile(
  invoiceId: string,
  userId: string,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<PackageFile | null> {
  const { DocumentDeliveryService } =
    await import("@/payment/document-delivery/service");
  const pdf = await DocumentDeliveryService.generateInvoicePdf(
    invoiceId,
    userId,
    locale,
    logger,
  );
  return pdf.success
    ? {
        id: invoiceId,
        filename: pdf.data.filename,
        bytes: Buffer.from(pdf.data.pdfBytes),
      }
    : null;
}
