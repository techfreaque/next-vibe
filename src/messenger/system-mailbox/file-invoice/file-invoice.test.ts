import { randomUUID } from "node:crypto";

import { afterEach, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";

import { accountNodes } from "@/chart-of-accounts/db";
import { AccountSubtype, AccountType } from "@/chart-of-accounts/enum";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { contactPartners } from "@/contacts/db";
import { bankStatementLines } from "@/finance/bank/db";
import { sha256 } from "@/finance/document-archive/bytes";
import { accountingOriginals } from "@/finance/document-archive/db";
import { MAX_ORIGINAL_BYTES } from "@/finance/document-archive/limits";
import { supplierEvidenceRecords } from "@/finance/supplier-evidence/db";
import { BankMatchKind, UploadOutcome } from "@/finance/supplier-evidence/upload/enum";
import { paymentBills } from "@/payment/db";
import { BillStatus } from "@/payment/enum";

import type { MessengerAccount } from "../../accounts/db";
import type { SystemMailboxEnvValues } from "../config";
import { scopedTranslation } from "../i18n";
import type { InboxMessageAttachmentsResult } from "../imap-ops";
import {
  defaultSystemMailboxDeps,
  SystemMailboxRepository,
} from "../repository";
import {
  normalizePdfAttachmentFilename,
  SystemMailboxFileInvoiceRepository,
} from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

/** Minimal valid one-page PDF with real text lines, xref offsets computed. */
function makePdf(lines: readonly string[]): Buffer {
  const stream = [
    "BT /F1 11 Tf 50 750 Td 14 TL",
    ...lines.map((text) => `(${text}) Tj T*`),
    "ET",
  ].join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let body = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((object, index) => {
    offsets.push(body.length);
    body += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) {
    body += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(body, "latin1");
}

function stubMailbox(
  result: InboxMessageAttachmentsResult | null,
  onRead?: () => void,
): void {
  SystemMailboxRepository.deps = {
    ...defaultSystemMailboxDeps,
    env: (): SystemMailboxEnvValues => ({
      THEA_MAIL_ADDRESS: "ops@example.test",
      THEA_MAIL_HOST: "mail.example.test",
      THEA_MAIL_PASSWORD: "fixture-password",
    }),
    loadRow: (): Promise<MessengerAccount | null> => Promise.resolve(null),
    readMessageAttachments: (
      _config,
      uid,
    ): Promise<InboxMessageAttachmentsResult | null> => {
      onRead?.();
      return Promise.resolve(result && result.uid === uid ? result : null);
    },
  };
}

interface FixtureCompany {
  userId: string;
  companyId: string;
  vendorId: string;
  accountId: string;
  bankLineId: string;
  cleanup: () => Promise<void>;
}

async function createFixtureCompany(): Promise<FixtureCompany> {
  const userId = randomUUID();
  const companyId = randomUUID();
  const vendorId = randomUUID();
  const accountId = randomUUID();
  const bankLineId = randomUUID();
  const slug = `mail-file-inv-${userId.slice(0, 8)}`;

  const cleanup = async (): Promise<void> => {
    const originals = await db
      .select({ id: accountingOriginals.id })
      .from(accountingOriginals)
      .where(eq(accountingOriginals.companyId, companyId))
      .limit(1);
    await db
      .delete(supplierEvidenceRecords)
      .where(eq(supplierEvidenceRecords.companyId, companyId));
    await db
      .delete(bankStatementLines)
      .where(eq(bankStatementLines.companyId, companyId));
    if (originals.length === 0) {
      await db
        .delete(paymentBills)
        .where(eq(paymentBills.companyId, companyId));
      await db
        .delete(contactPartners)
        .where(eq(contactPartners.companyId, companyId));
      await db
        .delete(accountNodes)
        .where(eq(accountNodes.companyId, companyId));
      await db
        .delete(companyMembers)
        .where(eq(companyMembers.companyId, companyId));
      await db.delete(companies).where(eq(companies.id, companyId));
      await db.delete(users).where(eq(users.id, userId));
    } else {
      // Honor append-only accounting_originals immutability rather than bypassing triggers.
      await db
        .delete(companyMembers)
        .where(eq(companyMembers.companyId, companyId));
      await db
        .update(companies)
        .set({ isActive: false })
        .where(eq(companies.id, companyId));
    }
  };

  try {
    await db.insert(users).values({
      id: userId,
      email: `${slug}@example.test`,
      password: "fixture-password-hash",
      privateName: "Fixture Owner",
      publicName: "Fixture Owner",
      locale: defaultLocale,
    });
    await db.insert(companies).values({
      id: companyId,
      name: `Fixture Company ${slug}`,
      type: CompanyType.B2B,
      currency: "EUR",
      country: "DE",
      fiscalYearStart: 1,
      isActive: true,
      ownerUserId: userId,
    });
    await db.insert(companyMembers).values({
      companyId,
      userId,
      role: CompanyMemberRole.OWNER,
      isActive: true,
    });
    await db.insert(contactPartners).values({
      id: vendorId,
      companyId,
      name: "Fixture Directory Co",
      isVendor: true,
      isActive: true,
      country: "US",
      bankCounterpartyNames: ["fixture directory", "paypal *fixturedir"],
    });
    await db.insert(accountNodes).values({
      id: accountId,
      companyId,
      code: "7610",
      name: "Advertising",
      type: AccountType.EXPENSE,
      subtype: AccountSubtype.OPEX,
      isActive: true,
      isPostable: true,
    });
    await db.insert(bankStatementLines).values({
      id: bankLineId,
      companyId,
      accountId,
      transactionId: `tx-${bankLineId}`,
      bookedDate: "2026-12-04",
      amount: "-119.0000",
      currency: "EUR",
      counterparty: "PAYPAL *FIXTUREDIR",
      description: "INV-2026-7788",
    });
  } catch (error) {
    await cleanup();
    throw error;
  }

  return { userId, companyId, vendorId, accountId, bankLineId, cleanup };
}

afterEach(() => {
  SystemMailboxRepository.deps = defaultSystemMailboxDeps;
});

describe("normalizePdfAttachmentFilename", () => {
  it("preserves safe PDF names and sanitizes unsafe or missing ones", () => {
    expect(normalizePdfAttachmentFilename("Invoice_2026-04.pdf")).toBe(
      "Invoice_2026-04.pdf",
    );
    expect(normalizePdfAttachmentFilename("Receipt 2026")).toBe(
      "Receipt 2026.pdf",
    );
    expect(normalizePdfAttachmentFilename("../evil\\path\u0000name.PDF")).toBe(
      ".. evil path name.pdf",
    );
    expect(normalizePdfAttachmentFilename("   ")).toBe("invoice.pdf");
    const longName = `${"a".repeat(200)}.pdf`;
    expect(normalizePdfAttachmentFilename(longName)).toBe(
      `${"a".repeat(140)}.pdf`,
    );
  });
});

describe("SystemMailboxFileInvoiceRepository", () => {
  it("rejects unauthorized callers before touching IMAP", async () => {
    let imapCalls = 0;
    stubMailbox(null, () => {
      imapCalls += 1;
    });
    const result = await SystemMailboxFileInvoiceRepository.fileInvoice(
      {
        messageUid: 5420,
        uidValidity: 1794085779,
        partId: "2",
        companyId: randomUUID(),
        vendorId: randomUUID(),
        dryRun: true,
      },
      {
        userId: randomUUID(),
        platform: "cli",
        locale: defaultLocale,
        logger,
        t,
      },
    );
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }
    expect(imapCalls).toBe(0);
  });

  it("validates missing messages, stale uidValidity, missing partId, non-PDF and oversized attachments", async () => {
    const fixture = await createFixtureCompany();
    try {
      const ctx = {
        userId: fixture.userId,
        platform: "cli",
        locale: defaultLocale,
        logger,
        t,
      };
      const baseInput = {
        messageUid: 5420,
        uidValidity: 1794085779,
        partId: "2",
        companyId: fixture.companyId,
        vendorId: fixture.vendorId,
        debitAccountId: fixture.accountId,
        dryRun: true,
      };

      // Missing message
      stubMailbox(null);
      const missingMsg = await SystemMailboxFileInvoiceRepository.fileInvoice(
        baseInput,
        ctx,
      );
      expect(missingMsg.success).toBe(false);
      if (!missingMsg.success) {
        expect(missingMsg.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
        expect(missingMsg.message).toBe(t("errors.messageNotFound"));
      }

      // Stale UIDVALIDITY
      stubMailbox({
        uid: 5420,
        uidValidity: 999,
        attachments: [],
      });
      const stale = await SystemMailboxFileInvoiceRepository.fileInvoice(
        baseInput,
        ctx,
      );
      expect(stale.success).toBe(false);
      if (!stale.success) {
        expect(stale.errorType).toBe(ErrorResponseTypes.CONFLICT);
        expect(stale.message).toBe(t("errors.staleInbox"));
      }

      // Missing partId, non-PDF PNG, fake PDF bytes, and oversized PDF
      const oversized = Buffer.concat([
        Buffer.from("%PDF-1.4\n", "latin1"),
        Buffer.alloc(MAX_ORIGINAL_BYTES),
      ]);
      stubMailbox({
        uid: 5420,
        uidValidity: 1794085779,
        attachments: [
          {
            partId: "3",
            filename: "paypal.png",
            mimeType: "image/png",
            size: 12,
            content: Buffer.from("89504e470d0a1a0a0000000d", "hex"),
          },
          {
            partId: "4",
            filename: "fake.pdf",
            mimeType: "application/pdf",
            size: 10,
            content: Buffer.from("not a pdf!", "utf8"),
          },
          {
            partId: "5",
            filename: "huge.pdf",
            mimeType: "application/pdf",
            size: oversized.length,
            content: oversized,
          },
        ],
      });

      const missingPart = await SystemMailboxFileInvoiceRepository.fileInvoice(
        { ...baseInput, partId: "2" },
        ctx,
      );
      expect(missingPart.success).toBe(false);
      if (!missingPart.success) {
        expect(missingPart.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
        expect(missingPart.message).toBe(t("errors.attachmentNotFound"));
      }

      const pngPart = await SystemMailboxFileInvoiceRepository.fileInvoice(
        { ...baseInput, partId: "3" },
        ctx,
      );
      expect(pngPart.success).toBe(false);
      if (!pngPart.success) {
        expect(pngPart.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
        expect(pngPart.message).toBe(t("errors.attachmentNotPdf"));
      }

      const fakePdf = await SystemMailboxFileInvoiceRepository.fileInvoice(
        { ...baseInput, partId: "4" },
        ctx,
      );
      expect(fakePdf.success).toBe(false);
      if (!fakePdf.success) {
        expect(fakePdf.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
        expect(fakePdf.message).toBe(t("errors.attachmentNotPdf"));
      }

      const hugePdf = await SystemMailboxFileInvoiceRepository.fileInvoice(
        { ...baseInput, partId: "5" },
        ctx,
      );
      expect(hugePdf.success).toBe(false);
      if (!hugePdf.success) {
        expect(hugePdf.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
        expect(hugePdf.message).toBe(t("errors.attachmentTooLarge"));
      }
    } finally {
      await fixture.cleanup();
    }
  });

  it("previews, files as draft bill with archived PDF, and dedupes by document SHA-256", async () => {
    const fixture = await createFixtureCompany();
    try {
      const pdfBytes = makePdf([
        "Fixture Directory Co",
        "Invoice number: INV-2026-7788",
        "Date: December 4, 2026",
        "Subtotal: EUR 100.00",
        "VAT: EUR 19.00",
        "Total: EUR 119.00",
      ]);
      const expectedSha = sha256(pdfBytes);
      stubMailbox({
        uid: 5420,
        uidValidity: 1794085779,
        attachments: [
          {
            partId: "2",
            filename: "directory-invoice.pdf",
            mimeType: "application/pdf",
            size: pdfBytes.length,
            content: pdfBytes,
          },
        ],
      });

      const ctx = {
        userId: fixture.userId,
        platform: "cli",
        locale: defaultLocale,
        logger,
        t,
      };
      const baseInput = {
        messageUid: 5420,
        uidValidity: 1794085779,
        partId: "2",
        companyId: fixture.companyId,
        vendorId: fixture.vendorId,
        debitAccountId: fixture.accountId,
      };

      // 1. Dry-run preview: parses PDF and finds matching bank line without saving
      const preview = await SystemMailboxFileInvoiceRepository.fileInvoice(
        { ...baseInput, dryRun: true },
        ctx,
      );
      expect(preview.success).toBe(true);
      if (!preview.success) {
        return;
      }
      expect(preview.data.outcome).toBe(UploadOutcome.PREVIEW);
      expect(preview.data.attachmentPartId).toBe("2");
      expect(preview.data.storedFilename).toBe("directory-invoice.pdf");
      expect(preview.data.mimeType).toBe("application/pdf");
      expect(preview.data.size).toBe(pdfBytes.length);
      expect(preview.data.documentSha256).toBe(expectedSha);
      expect(preview.data.extracted).toMatchObject({
        reference: "INV-2026-7788",
        date: "2026-12-04",
        currency: "EUR",
        grossAmount: "119.0000",
        taxAmount: "19.0000",
        debitAccountId: fixture.accountId,
      });
      expect(preview.data.billId).toBeNull();
      expect(preview.data.bankMatches).toHaveLength(1);
      expect(preview.data.bankMatches[0]).toMatchObject({
        lineId: fixture.bankLineId,
        kind: BankMatchKind.EXACT,
      });

      // 2. Save as draft bill + archived original
      const created = await SystemMailboxFileInvoiceRepository.fileInvoice(
        { ...baseInput, dryRun: false },
        ctx,
      );
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      expect(created.data.outcome).toBe(UploadOutcome.CREATED);
      expect(created.data.billId).not.toBeNull();
      expect(created.data.archivedOriginalId).not.toBeNull();
      const firstBillId = created.data.billId ?? "";
      const firstOriginalId = created.data.archivedOriginalId ?? "";

      const [bill] = await db
        .select({ status: paymentBills.status, billNumber: paymentBills.billNumber })
        .from(paymentBills)
        .where(eq(paymentBills.id, firstBillId));
      expect(bill).toEqual({
        status: BillStatus.DRAFT,
        billNumber: "INV-2026-7788",
      });

      const [archived] = await db
        .select({
          sha256: accountingOriginals.sha256,
          filename: accountingOriginals.filename,
        })
        .from(accountingOriginals)
        .where(eq(accountingOriginals.id, firstOriginalId));
      expect(archived).toEqual({
        sha256: expectedSha,
        filename: "directory-invoice.pdf",
      });

      // 3. Re-filing the exact same PDF (even with a different reference override)
      //    dedupes by document SHA-256 and returns EXISTING pointing to the same bill.
      const deduped = await SystemMailboxFileInvoiceRepository.fileInvoice(
        {
          ...baseInput,
          reference: "INV-2026-DIFFERENT-REF",
          dryRun: false,
        },
        ctx,
      );
      expect(deduped.success).toBe(true);
      if (!deduped.success) {
        return;
      }
      expect(deduped.data.outcome).toBe(UploadOutcome.EXISTING);
      expect(deduped.data.billId).toBe(firstBillId);
      expect(deduped.data.archivedOriginalId).toBe(firstOriginalId);

      const allBills = await db
        .select({ id: paymentBills.id })
        .from(paymentBills)
        .where(eq(paymentBills.companyId, fixture.companyId));
      expect(allBills).toHaveLength(1);

      // 4. Voiding the draft bill allows re-filing the PDF under a new reference
      await db
        .update(paymentBills)
        .set({ status: BillStatus.VOIDED })
        .where(eq(paymentBills.id, firstBillId));
      const refiled = await SystemMailboxFileInvoiceRepository.fileInvoice(
        {
          ...baseInput,
          reference: "INV-2026-7788-REFILED",
          dryRun: false,
        },
        ctx,
      );
      expect(refiled.success).toBe(true);
      if (!refiled.success) {
        return;
      }
      expect(refiled.data.outcome).toBe(UploadOutcome.CREATED);
      expect(refiled.data.billId).not.toBe(firstBillId);
      expect(refiled.data.archivedOriginalId).not.toBe(firstOriginalId);
    } finally {
      await fixture.cleanup();
    }
  });
});
