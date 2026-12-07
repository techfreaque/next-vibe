import { eq } from "drizzle-orm";
import {
  ErrorResponseTypes,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { UserRole } from "next-vibe/identity/roles/enum";
import { userAddresses, userRoles, users } from "next-vibe/identity/user/db";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { describe, expect } from "vitest";
import { z } from "zod";

import { accountingPeriods, journalEntries } from "@/chart-of-accounts/db";
import {
  JournalEntryStatus,
  JournalSourceType,
} from "@/chart-of-accounts/enum";
import {
  postAtlas,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { paymentInvoiceLines, paymentInvoices } from "@/payment/db";
import eInvoice from "@/payment/invoice/[invoiceId]/e-invoice/definition";
import { InvoiceStatus } from "@/payment/enum";

import { VatTreatment } from "../compliance/enum";
import {
  type LegalSnapshot,
  type PartySnapshot,
  readLegalSnapshot,
} from "../compliance/legal-snapshot";
import { companyTaxRegimes } from "../regime/db";
import { CompanyTaxRegime } from "../regime/enum";
import definition, {
  type EcFilingResponse,
  type EcReportResponse,
} from "./definition";

const e2e = useE2E("tax/ec-sales");
const issuer = "SK2020273893";
const otherIssuer = "SK2021869234";
const period = "2024-02";
const supplyDay = "2024-02-20";
const party: PartySnapshot = {
  name: "Example & Partner",
  city: "Bratislava",
  country: "SK",
  addressLine1: "Hlavná",
  addressLine2: null,
  email: null,
  postalCode: "81101",
  registrationNumber: null,
  taxId: null,
  vatNumber: issuer,
};
const snapshot: LegalSnapshot = {
  version: 1,
  country: "SK",
  regime: CompanyTaxRegime.STANDARD,
  treatment: VatTreatment.EU_GOODS_EXEMPT,
  issueDate: supplyDay,
  supplyDate: supplyDay,
  issuer: party,
  customer: { ...party, country: "DE", vatNumber: "de 123456789" },
  notes: [],
};

describe("EC sales route", () => {
  e2e.it(
    "scopes issuer groups, keeps evidence and withholds XML for unresolved invoices",
    async (fixtures) => {
      const user = await resolveTestAdminUser();
      const { companyId } = await prepareAtlasCompany(
        fixtures,
        "EC Sales Evidence",
        user,
      );
      const periodId = crypto.randomUUID();
      await db
        .update(companies)
        .set({ country: "SK", vatNumber: issuer })
        .where(eq(companies.id, companyId));
      await db.insert(accountingPeriods).values({
        id: periodId,
        companyId,
        name: "EC 2024",
        startDate: new Date("2024-01-01"),
        endDate: new Date("2024-12-31"),
      });
      fixtures.cleanup(async () => {
        await db
          .delete(paymentInvoices)
          .where(eq(paymentInvoices.companyId, companyId));
      });

      async function addInvoice(
        number: string,
        amount: string,
        options: {
          legal?: LegalSnapshot;
          originalInvoiceId?: string;
          notifiedAt?: string;
          status?: typeof InvoiceStatus.OPEN | typeof InvoiceStatus.DRAFT;
          currency?: "EUR" | "USD";
        } = {},
      ): Promise<string> {
        const id = crypto.randomUUID();
        const postingId = crypto.randomUUID();
        await db.insert(journalEntries).values({
          id: postingId,
          companyId,
          periodId,
          entryNumber: number,
          description: number,
          date: new Date(supplyDay),
          status: JournalEntryStatus.POSTED,
          sourceType: JournalSourceType.AR_INVOICE,
          sourceId: id,
        });
        await db.insert(paymentInvoices).values({
          id,
          companyId,
          userId: user.id,
          providerInvoiceId: id,
          invoiceNumber: number,
          amount,
          currency: options.currency ?? "EUR",
          status: options.status ?? InvoiceStatus.OPEN,
          journalEntryId: postingId,
          createdAt: new Date(supplyDay),
          metadata: {
            legal: options.legal,
            originalInvoiceId: options.originalInvoiceId,
            ...(options.notifiedAt
              ? {
                  invoiceEmailDelivery: {
                    status: "accepted",
                    recipient: "buyer@example.com",
                    actorId: user.id,
                    attemptId: crypto.randomUUID(),
                    updatedAt: options.notifiedAt,
                  },
                }
              : {}),
          },
        });
        await db.insert(paymentInvoiceLines).values({
          invoiceId: id,
          description: number,
          unitPrice: Number(amount),
          lineTotal: Number(amount),
        });
        return id;
      }

      const first = await addInvoice("EC-1", "25.24", { legal: snapshot });
      await addInvoice("EC-2", "25.26", { legal: snapshot });
      await addInvoice("EC-SERVICE", "9.51", {
        legal: {
          ...snapshot,
          treatment: VatTreatment.EU_SERVICES_REVERSE_CHARGE,
        },
      });
      await addInvoice("EC-TRIANGLE", "9.49", {
        legal: { ...snapshot, treatment: VatTreatment.EU_TRIANGULAR },
      });
      await addInvoice("EC-NOTICE", "-2.50", {
        originalInvoiceId: first,
        notifiedAt: "2024-02-29T23:30:00.000Z",
      });
      await addInvoice("EC-OTHER-ISSUER", "200.00", {
        legal: { ...snapshot, issuer: { ...party, vatNumber: otherIssuer } },
      });
      await addInvoice("EC-DOMESTIC", "300.00", {
        legal: { ...snapshot, treatment: VatTreatment.DOMESTIC },
      });
      await addInvoice("EC-DRAFT", "400.00", {
        legal: snapshot,
        status: InvoiceStatus.DRAFT,
      });
      const abroad = await addInvoice("EC-FX", "600.00", {
        legal: { ...snapshot, issuer: { ...party, vatNumber: otherIssuer } },
        currency: "USD",
      });

      const report = (
        selection: string,
        issuerVatId?: string,
      ): Promise<ResponseType<EcReportResponse>> =>
        sendTestRequest({
          endpoint: definition.GET,
          user,
          toolExecutionContext: undefined,
          data: { companyId, period: selection, issuerVatId },
        });
      const filed = (
        selection: string,
        issuerVatId = issuer,
      ): Promise<ResponseType<EcFilingResponse>> =>
        sendTestRequest({
          endpoint: definition.POST,
          user,
          toolExecutionContext: undefined,
          data: {
            companyId,
            period: selection,
            issuerVatId,
            reviewed: true,
            workpaperReference: "SV evidence",
          },
        });
      const scoped = await report(period, " sk 2020273893 ");
      expect(scoped).toMatchObject({
        success: true,
        data: {
          filteredIssuerVatId: issuer,
          groups: [
            {
              issuerVatId: issuer,
              recipientVatId: "DE123456789",
              category: "goods",
              amount: 50.5,
            },
            {
              issuerVatId: issuer,
              recipientVatId: "DE123456789",
              category: "services",
              amount: 9.51,
            },
            {
              issuerVatId: issuer,
              recipientVatId: "DE123456789",
              category: "triangular",
              amount: 9.49,
            },
          ],
          unresolved: [],
        },
      });
      const filing = await filed(period);
      expect(filing).toMatchObject({
        success: true,
        data: { fileName: "SVDPHv20_2024-02.xml", schemaVersion: "SVDPHv20" },
      });
      if (filing.success) {
        expect(filing.data.xml).toContain("<hodnota>51</hodnota><kod></kod>");
        expect(filing.data.xml).toContain("<hodnota>10</hodnota><kod>2</kod>");
        expect(filing.data.xml).toContain("<hodnota>9</hodnota><kod>1</kod>");
        expect(filing.data.xml).not.toContain("<hodnota>200</hodnota>");
      }

      expect(await report("2024-03", issuer)).toMatchObject({
        success: true,
        data: {
          groups: [
            {
              amount: -2.5,
              documents: [{ originalInvoiceId: first, date: "2024-03-01" }],
            },
          ],
        },
      });
      expect(await report("2024-Q1", issuer)).toMatchObject({
        success: true,
        data: { groups: [{ amount: 48 }, { amount: 9.51 }, { amount: 9.49 }] },
      });
      expect(await report(period, otherIssuer)).toMatchObject({
        success: true,
        data: {
          availability: "unresolved",
          unresolved: [{ invoiceId: abroad, issue: "currency" }],
        },
      });
      expect(await filed(period, otherIssuer)).toMatchObject({
        success: false,
      });

      const april = {
        ...snapshot,
        issueDate: "2024-04-05",
        supplyDate: "2024-04-05",
      };
      const offsetInvoice = await addInvoice("EC-OFFSET", "21.00", {
        legal: april,
      });
      await addInvoice("EC-OFFSET-CREDIT", "-21.00", {
        originalInvoiceId: offsetInvoice,
        notifiedAt: "2024-04-29T12:00:00.000Z",
      });
      expect(await report("2024-04", issuer)).toMatchObject({
        success: true,
        data: { availability: "roundingReview", groups: [{ amount: 0 }] },
      });
      expect(await filed("2024-04")).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });

      const large = await addInvoice("EC-THRESHOLD", "50000.01", {
        legal: {
          ...snapshot,
          issueDate: "2023-12-10",
          supplyDate: "2023-12-10",
        },
      });
      expect(await report("2024-Q1", issuer)).toMatchObject({
        success: true,
        data: { availability: "frequency" },
      });
      expect(await filed("2024-Q1")).toMatchObject({ success: false });
      await db.delete(paymentInvoices).where(eq(paymentInvoices.id, large));

      const legacy = await addInvoice("EC-LEGACY", "500.00");
      await db.insert(companyTaxRegimes).values({
        companyId,
        effectiveFrom: "2024-02-21",
        regime: CompanyTaxRegime.SK_NON_PAYER,
      });
      const excluded = await addInvoice("EC-OUT-OF-REGIME", "14.00", {
        legal: {
          ...snapshot,
          issueDate: "2024-02-27",
          supplyDate: "2024-02-27",
          regime: CompanyTaxRegime.SK_NON_PAYER,
        },
      });
      const unavailable = await report(period, issuer);
      expect(unavailable).toMatchObject({
        success: true,
        data: {
          availability: "unresolved",
          unresolved: expect.arrayContaining([
            expect.objectContaining({ invoiceId: legacy, issue: "snapshot" }),
            expect.objectContaining({ invoiceId: excluded, issue: "regime" }),
          ]),
        },
      });
      expect(await filed(period)).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });

      const { t } = definition.GET.scopedTranslation.scopedT(E2E_LOCALE);
      const view = await fixtures.open(definition.GET, {
        query: { companyId, period, issuerVatId: issuer },
      });
      await view.firstCall();
      await fixtures.page
        .getByText(t("unresolved"), { exact: true })
        .waitFor({ state: "visible" });
      await fixtures.page
        .getByRole("button", { name: "EC-1", exact: true })
        .waitFor({ state: "visible" });
      await fixtures.page
        .getByRole("button", { name: "EC-1", exact: true })
        .click();

      const foreignCompany = crypto.randomUUID();
      const foreignOriginal = crypto.randomUUID();
      fixtures.cleanup(async () => {
        await db
          .delete(paymentInvoices)
          .where(eq(paymentInvoices.id, foreignOriginal));
        await db.delete(companies).where(eq(companies.id, foreignCompany));
      });
      await db.insert(companies).values({
        id: foreignCompany,
        ownerUserId: user.id,
        name: "Separate tenant",
        type: CompanyType.B2B,
        country: "SK",
        vatNumber: issuer,
      });
      await db.insert(paymentInvoices).values({
        id: foreignOriginal,
        companyId: foreignCompany,
        providerInvoiceId: foreignOriginal,
        currency: "EUR",
        amount: "12.00",
        status: InvoiceStatus.OPEN,
        metadata: { legal: snapshot },
      });
      const invalidCredit = await addInvoice("EC-FOREIGN-ORIGINAL", "-12.00", {
        originalInvoiceId: foreignOriginal,
      });
      expect(await report(period, issuer)).toMatchObject({
        success: true,
        data: {
          unresolved: expect.arrayContaining([
            expect.objectContaining({
              invoiceId: invalidCredit,
              originalInvoiceId: null,
              issue: "original",
            }),
          ]),
        },
      });
      expect(
        await sendTestRequest({
          endpoint: definition.GET,
          user,
          toolExecutionContext: undefined,
          data: { companyId: foreignCompany, period },
        }),
      ).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
      });

      // Platform admin privileges do not replace company membership.
      await db
        .update(companyMembers)
        .set({ role: CompanyMemberRole.VIEWER })
        .where(eq(companyMembers.companyId, companyId));
      expect(await filed(period)).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
      await db
        .update(companyMembers)
        .set({ isActive: false })
        .where(eq(companyMembers.companyId, companyId));
      expect(await report(period)).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
      expect(await filed(period)).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    },
  );
  e2e.it(
    "issues § 7a service and triangular invoices through the ordinary route",
    async (fixtures) => {
      const user = await resolveTestAdminUser();
      const { companyId } = await prepareAtlasCompany(
        fixtures,
        "EC Issue Evidence",
        user,
      );
      const customerId = crypto.randomUUID();
      fixtures.cleanup(async () => {
        await db
          .delete(paymentInvoices)
          .where(eq(paymentInvoices.companyId, companyId));
        await db
          .delete(userAddresses)
          .where(eq(userAddresses.userId, customerId));
        await db.delete(userRoles).where(eq(userRoles.userId, customerId));
        await db.delete(users).where(eq(users.id, customerId));
      });
      const issueDay = new Date().toISOString().slice(0, 10);
      const year = issueDay.slice(0, 4);
      await db
        .update(companies)
        .set({
          country: "SK",
          vatNumber: issuer,
          taxId: issuer.slice(2),
          registrationNumber: "35763469",
          addressLine1: "Hlavná 1",
          city: "Bratislava",
          postalCode: "81101",
        })
        .where(eq(companies.id, companyId));
      const resultSchema = z.object({
        success: z.boolean(),
        data: z.json().optional(),
      });
      const onboard = resultSchema.parse(
        await (
          await postAtlas(fixtures, `companies/${companyId}/onboard`, {
            country: "SK",
            openFirstPeriod: true,
            periodName: year,
            periodStart: `${year}-01-01`,
            periodEnd: `${year}-12-31`,
          })
        ).json(),
      );
      expect(onboard.success).toBe(true);
      await db.insert(companyTaxRegimes).values({
        companyId,
        regime: CompanyTaxRegime.SK_REGISTERED_7A,
        effectiveFrom: issueDay,
      });
      await db.insert(users).values({
        id: customerId,
        email: `ec-issue-${customerId}@example.com`,
        privateName: "EU invoice recipient",
        publicName: "EU invoice recipient",
        password: "!",
        locale: E2E_LOCALE,
        isActive: false,
      });
      await db
        .insert(userRoles)
        .values({ userId: customerId, role: UserRole.CUSTOMER });
      await db.insert(userAddresses).values({
        userId: customerId,
        label: "Billing",
        company: "Recipient GmbH",
        addressLine1: "Markt 1",
        city: "Berlin",
        postalCode: "10115",
        country: "DE",
        vatNumber: "DE123456789",
        isDefaultBilling: true,
      });

      for (const treatment of [
        VatTreatment.EU_SERVICES_REVERSE_CHARGE,
        VatTreatment.EU_TRIANGULAR,
      ]) {
        const created = resultSchema.parse(
          await (
            await postAtlas(fixtures, "payment/invoice/create", {
              companyId,
              customerId,
              currency: "EUR",
              supplyDate: issueDay,
              vatTreatment: treatment,
              lineItems: [
                {
                  description: "EC invoice line",
                  quantity: 1,
                  unitPrice: 21,
                  taxRate: 0,
                },
              ],
            })
          ).json(),
        );
        expect(created.success).toBe(true);
        const id = z
          .object({ invoice: z.object({ id: z.uuid() }) })
          .parse(created.data).invoice.id;
        const issued = resultSchema.parse(
          await (
            await postAtlas(fixtures, `payment/invoice/${id}/send`, {})
          ).json(),
        );
        expect(issued.success).toBe(true);
        const [row] = await db
          .select({
            metadata: paymentInvoices.metadata,
            status: paymentInvoices.status,
          })
          .from(paymentInvoices)
          .where(eq(paymentInvoices.id, id));
        expect(row?.status).toBe(InvoiceStatus.OPEN);
        expect(readLegalSnapshot(row?.metadata ?? null)).toMatchObject({
          treatment,
          regime: CompanyTaxRegime.SK_REGISTERED_7A,
          customer: { vatNumber: "DE123456789" },
        });
        const exportResult = await sendTestRequest({
          endpoint: eInvoice.GET,
          data: {},
          urlPathParams: { invoiceId: id },
          user,
          toolExecutionContext: undefined,
        });
        expect(exportResult.success).toBe(true);
        if (exportResult.success) {
          expect(exportResult.data.xml).toContain("<cbc:ID>AE</cbc:ID>");
          expect(exportResult.data.xml).toContain(
            "<cbc:TaxExemptionReason>Prenesenie daňovej povinnosti</cbc:TaxExemptionReason>",
          );
        }
      }

      const report = await sendTestRequest({
        endpoint: definition.GET,
        user,
        toolExecutionContext: undefined,
        data: { companyId, period: issueDay.slice(0, 7), issuerVatId: issuer },
      });
      expect(report).toMatchObject({
        success: true,
        data: {
          groups: [
            { category: "services", issuerVatId: issuer, amount: 21 },
            { category: "triangular", issuerVatId: issuer, amount: 21 },
          ],
          unresolved: [],
        },
      });
    },
  );
});
