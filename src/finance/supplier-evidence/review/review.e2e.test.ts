import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { UserRole } from "next-vibe/identity/roles/enum";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";
import { z } from "zod";

import { journalEntries } from "@/chart-of-accounts/db";
import {
  authAtlas,
  getAtlasFixture,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { accountingOriginals } from "@/finance/document-archive/db";
import { buildUblInvoice } from "@/finance/e-invoice/ubl";
import { paymentBillLines, paymentBills } from "@/payment/db";
import { BillStatus } from "@/payment/enum";
import { VatTreatment } from "@/tax/compliance/enum";

import resolveDefinition from "./[reviewId]/resolve/definition";
import { supplierDocumentReviewItems } from "./db";
import { ReviewStatus } from "./enum";
import { scopedTranslation } from "./i18n";
import intakeDefinition from "./intake/definition";
import listDefinition from "./list/definition";
import { contactPartners } from "@/contacts/db";

describe("Inbound UBL e-invoice & uncertain document review inbox on Atlas", () => {
  const e2e = useE2E("finance/supplier-document-review");

  e2e.it(
    "lets an ordinary customer with ACCOUNTANT role ingest UBL XML, inspect confidence/uncertainty badges, and approve to a DRAFT AP bill with 0 GL entries",
    async (fixtures) => {
      const { baseUrl, page, cleanup, uniqueEmail } = fixtures;

      const owner = await resolveTestAdminUser();

      const accountant = await createTestUser(
        uniqueEmail("ubl-review-accountant"),
      );
      if (!accountant.success) {
        expect.fail(accountant.message);
      }
      cleanup(() => deleteTestUser(accountant.data.user.id));

      expect(accountant.data.user.roles).toContain(UserRole.CUSTOMER);
      expect(accountant.data.user.roles).not.toContain(UserRole.ADMIN);

      const companyId = randomUUID();
      await db.insert(companies).values({
        id: companyId,
        type: CompanyType.B2B,
        currency: "EUR",
        name: "Disposable UBL Review Company",
        ownerUserId: owner.id,
        vatNumber: "SK2021999999",
        country: "SK",
      });

      const vendorId = randomUUID();
      cleanup(async () => {
        // Honor append-only accounting_originals immutability: remove non-archive
        // rows and deactivate the disposable company rather than bypassing triggers.
        await db
          .delete(supplierDocumentReviewItems)
          .where(eq(supplierDocumentReviewItems.companyId, companyId));
        await db
          .delete(companyMembers)
          .where(eq(companyMembers.companyId, companyId));
        await db
          .delete(contactPartners)
          .where(eq(contactPartners.id, vendorId));
        await db
          .update(companies)
          .set({ isActive: false })
          .where(eq(companies.id, companyId));
      });

      await db.insert(companyMembers).values({
        companyId,
        userId: accountant.data.user.id,
        role: CompanyMemberRole.ACCOUNTANT,
        isActive: true,
      });

      await db.insert(contactPartners).values({
        isVendor: true,
        id: vendorId,
        companyId,
        name: "Danube Infrastructure s.r.o.",
        vatNumber: "SK2020777888",
        country: "SK",
      });

      const headers = await authAtlas(fixtures, accountant.data.user);
      const { t } = scopedTranslation.scopedT(E2E_LOCALE);

      const ublXml = buildUblInvoice({
        documentType: "INVOICE",
        number: "E2E-UBL-2026-88",
        issueDate: "2026-11-25",
        dueDate: "2026-12-09",
        supplyDate: "2026-11-24",
        currency: "EUR",
        treatment: VatTreatment.DOMESTIC,
        vatPayer: true,
        notes: ["E2E synthetic Peppol invoice"],
        exemptionReason: null,
        buyerReference: "PO-E2E-88",
        originalInvoice: null,
        iban: "SK3112000000198742637541",
        bic: "SUBASKBX",
        seller: {
          name: "Danube Infrastructure s.r.o.",
          addressLine1: "Mlynské nivy 12",
          addressLine2: null,
          city: "Bratislava",
          postalCode: "821 09",
          country: "SK",
          registrationNumber: "44556677",
          taxId: "2020777888",
          vatNumber: "SK2020777888",
          email: "billing@danube-infra.example",
        },
        buyer: {
          name: "Disposable UBL Review Company",
          addressLine1: "Obchodná 5",
          addressLine2: null,
          city: "Košice",
          postalCode: "040 01",
          country: "SK",
          registrationNumber: "31322832",
          taxId: "2021999999",
          vatNumber: "SK2021999999",
          email: "ap@buyer.example",
        },
        lines: [
          {
            description: "Kubernetes cluster",
            quantity: 1,
            unitPrice: 200,
            taxRate: 0.23,
            taxAmount: 46,
            lineTotal: 246,
          },
          {
            description: "Object storage",
            quantity: 2,
            unitPrice: 25,
            taxRate: 0.23,
            taxAmount: 11.5,
            lineTotal: 61.5,
          },
        ],
      });

      // 1. Open UBL Intake page in real browser as the ordinary CUSTOMER ACCOUNTANT
      await page.setViewportSize({ width: 1440, height: 900 });
      await fixtures.open(intakeDefinition.POST, {
        query: { companyId },
        ready: async (p) => {
          await p
            .getByRole("button", { name: t("intake.uploadXml"), exact: true })
            .waitFor();
        },
      });

      // Upload UBL XML file through the real file chooser
      const chooserPromise = page.waitForEvent("filechooser");
      await page
        .getByRole("button", { name: t("intake.uploadXml"), exact: true })
        .click();
      await (
        await chooserPromise
      ).setFiles({
        name: "e2e-ubl-88.xml",
        mimeType: "application/xml",
        buffer: Buffer.from(ublXml, "utf8"),
      });

      await page
        .getByRole("button", { name: t("intake.submit"), exact: true })
        .click();

      await page
        .getByText(t("intake.success.title"), { exact: true })
        .first()
        .waitFor();

      // Verify queued item via GET list API
      const listResponse = await getAtlasFixture(
        `${baseUrl}/api/${E2E_LOCALE}/finance/supplier-evidence/review/list`,
        { companyId },
        headers,
      );
      expect(listResponse.ok).toBe(true);
      const parsedList = z
        .object({
          success: z.literal(true),
          data: listDefinition.GET.responseSchema,
        })
        .parse(await listResponse.json()).data;

      expect(parsedList.items).toHaveLength(1);
      const queued = parsedList.items[0];
      expect(queued).toBeDefined();
      if (!queued) {
        return;
      }
      expect(queued.status).toBe(ReviewStatus.PENDING_REVIEW);
      expect(queued.matchedVendorId).toBe(vendorId);
      expect(queued.documentNumber).toBe("E2E-UBL-2026-88");

      // 2. Open Review Inbox and inspect confidence/status badges
      await fixtures.open(listDefinition.GET, {
        query: { companyId },
        ready: async (p) => {
          await p
            .getByText("Danube Infrastructure s.r.o.", { exact: true })
            .first()
            .waitFor();
        },
      });
      await page
        .getByText(t("PENDING_REVIEW"), { exact: true })
        .filter({ visible: true })
        .first()
        .waitFor();

      // 3. Open Resolve screen, inspect per-field confidence + provenance, and approve to DRAFT bill
      await fixtures.open(resolveDefinition.POST, {
        query: { reviewId: queued.id, companyId },
        ready: async (p) => {
          await p
            .getByRole("button", {
              name: t("resolve.approveButton"),
              exact: true,
            })
            .waitFor();
        },
      });

      await page
        .getByText(t("resolve.fieldConfidenceSection"), { exact: true })
        .waitFor();
      await page
        .getByText(t("provenance.vendor_directory_match"), { exact: true })
        .first()
        .waitFor();

      await page
        .getByRole("button", { name: t("resolve.approveButton"), exact: true })
        .click();

      await page
        .getByText(t("resolve.draftCreatedBanner"), { exact: true })
        .first()
        .waitFor();

      // 4. Verify DB state: 1 DRAFT AP bill, 2 lines, 1 archived XML, 0 GL journal entries!
      const createdBills = await db
        .select()
        .from(paymentBills)
        .where(eq(paymentBills.companyId, companyId));
      expect(createdBills).toHaveLength(1);
      const createdBill = createdBills[0];
      expect(createdBill).toMatchObject({
        status: BillStatus.DRAFT,
        supplierName: "Danube Infrastructure s.r.o.",
        billNumber: "E2E-UBL-2026-88",
        currency: "EUR",
        subtotal: 250,
        taxAmount: 57.5,
        total: 307.5,
        journalEntryId: null,
      });

      if (!createdBill) {
        return;
      }

      const billLines = await db
        .select()
        .from(paymentBillLines)
        .where(eq(paymentBillLines.billId, createdBill.id));
      expect(billLines).toHaveLength(2);

      const archived = await db
        .select()
        .from(accountingOriginals)
        .where(eq(accountingOriginals.billId, createdBill.id));
      expect(archived).toHaveLength(1);
      expect(archived[0]?.sha256).toBe(queued.sourceSha256);

      const journals = await db
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.companyId, companyId));
      expect(journals).toHaveLength(0);
    },
  );
});
