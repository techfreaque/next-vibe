import "server-only";

import { mkdir } from "node:fs/promises";
import { eq } from "drizzle-orm";
import { pathToAliasMap } from "@/generated/endpoints/alias-map";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { UserRole } from "next-vibe/identity/roles/enum";
import { userRoles } from "next-vibe/identity/user/db";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import { createTestSessionToken } from "next-vibe/tooling/testing/e2e/auth";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";

import { saveAdminViewMatrix } from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import companyUpdate from "@/companies/[companyId]/update/definition";
import { scopedTranslation as companyEditTranslation } from "@/companies/[companyId]/update/i18n";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { contactPartners } from "@/contacts/db";
import { scopedTranslation as contactCopy } from "@/contacts/i18n";
import invoiceDetail from "@/payment/invoice/[invoiceId]/get/definition";
import { scopedTranslation as invoiceListTranslation } from "@/payment/invoice/list/i18n";
import { catalogProducts } from "@/products/db";
import { ProductType } from "@/products/enum";
import { scopedTranslation as productsTranslation } from "@/products/i18n";

import { paymentInvoiceLines, paymentInvoices } from "../../db";
import { InvoiceStatus } from "../../enum";
import { scopedTranslation } from "./i18n";

const fixtures = [
  {
    locale: "en-GLOBAL",
    company: "Linden Studio",
    customer: "North Coast Books",
    item: "Catalogue design",
  },
  {
    locale: "de-DE",
    company: "Lindenatelier",
    customer: "Buchhandlung an der Küste",
    item: "Kataloggestaltung",
  },
  {
    locale: "sk-SK",
    company: "Ateliér Lipa",
    customer: "Kníhkupectvo pri rieke",
    item: "Návrh katalógu",
  },
] as const;

describe("E2E: invoice draft save and retry", () => {
  const e2e = useE2E("payment/invoice/create");

  for (const { locale, company, customer, item } of fixtures) {
    e2e.it(
      `${locale}: retains a populated draft after save failure and retries successfully`,
      async ({
        page,
        cleanup,
        uniqueEmail,
        loginAs,
        baseUrl,
        gotoReady,
        capture: captureCall,
      }) => {
        const companyId = crypto.randomUUID();
        const marker = companyId.slice(0, 6);
        const companyName = `${company} ${marker}`;
        const customerName = `${customer} ${marker}`;
        let ownerId: string | undefined;
        const partnerId = crypto.randomUUID();
        const productId = crypto.randomUUID();
        cleanup(async () => {
          // Deleting drafts cascades to their lines.
          await db
            .delete(paymentInvoices)
            .where(eq(paymentInvoices.companyId, companyId));
          await db
            .delete(companyMembers)
            .where(eq(companyMembers.companyId, companyId));
          await db
            .delete(contactPartners)
            .where(eq(contactPartners.companyId, companyId));
          await db.delete(catalogProducts).where(eq(catalogProducts.id, productId));
          await db.delete(companies).where(eq(companies.id, companyId));
          if (ownerId) await deleteTestUser(ownerId);
        });

        const owner = await createTestUser(uniqueEmail("invoice-draft-owner"));
        expect(owner.success).toBe(true);
        if (!owner.success) return;
        ownerId = owner.data.user.id;
        await db
          .insert(userRoles)
          .values({ userId: ownerId, role: UserRole.ADMIN });
        const identity = {
          ...owner.data.user,
          roles: [...owner.data.user.roles, UserRole.ADMIN],
        };
        await loginAs(identity);
        const session = await createTestSessionToken(identity);
        expect(session.success).toBe(true);
        if (!session.success) return;
        await db.insert(companies).values({
          id: companyId,
          ownerUserId: ownerId,
          name: companyName,
          type: CompanyType.B2B,
          currency: "EUR",
        });
        await db.insert(companyMembers).values({
          companyId,
          userId: ownerId,
          role: CompanyMemberRole.OWNER,
        });

        await db.insert(contactPartners).values({
          id: partnerId,
          companyId,
          name: customerName,
          isCustomer: true,
        });

        await db.insert(catalogProducts).values({
          id: productId,
          ownerUserId: ownerId,
          companyId,
          name: item,
          type: ProductType.SERVICE,
          basePrice: 45,
          defaultTaxRate: 0.19,
          currency: "EUR",
        });

        const { t } = scopedTranslation.scopedT(locale);
        const { t: lineT } = productsTranslation.scopedT(locale);
        const { t: tContacts } = contactCopy.scopedT(locale);
        const createPath = `/api/${locale}/payment/invoice/create`;
        let releaseFailure: (() => void) | undefined;
        const firstSave = new Promise<void>((resolve) => {
          releaseFailure = resolve;
        });
        cleanup(async () => releaseFailure?.());
        let submissions = 0;
        const headers = { authorization: `Bearer ${session.data}` };
        await page.route(`${baseUrl}/**`, async (route) => {
          const request = route.request();
          if (
            new URL(request.url()).pathname === createPath &&
            request.method() === "POST"
          ) {
            submissions += 1;
            if (submissions === 1) {
              await firstSave;
              await route.fulfill({
                status: 503,
                json: {
                  success: false,
                  errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
                  message: "Synthetic transient outage",
                },
              });
              return;
            }
          }
          await route.continue({
            headers: { ...request.headers(), ...headers },
          });
        });
        const output = "scratchpad/erp/shots/v2/invoice-draft-save";
        await mkdir(output, { recursive: true });
        await page.addInitScript(() =>
          localStorage.setItem("theme_v2", "system"),
        );
        await page.setViewportSize({ width: 390, height: 844 });
        await page.emulateMedia({
          colorScheme: "light",
          reducedMotion: "reduce",
        });
        const { t: tCompany } = companyEditTranslation.scopedT(locale);
        const { t: tInvoiceList } = invoiceListTranslation.scopedT(locale);
        const companyNameField = page.getByRole("textbox", {
          name: tCompany("patch.name.label"),
          exact: true,
        });
        await gotoReady(
          `/tools/${pathToAliasMap.companies_companyId_update_PATCH}?arg.companyId=${companyId}`,
          () => companyNameField.waitFor(),
          locale,
        );
        const revisedCompanyName = `${companyName} II`;
        await companyNameField.fill(revisedCompanyName);
        const updatedCompany = await captureCall(companyUpdate.PATCH, () =>
          page.getByTestId("endpoint-submit").last().click(),
        );
        expect(
          updatedCompany.response.success &&
            updatedCompany.response.data.result.name,
        ).toBe(revisedCompanyName);
        await page
          .getByRole("button", {
            name: tInvoiceList("widget.newInvoice"),
            exact: true,
          })
          .last()
          .click();
        await page
          .getByRole("button", { name: tContacts("widget.pickCustomer") })
          .click();
        await page
          .getByPlaceholder(tContacts("widget.pickSearch"), { exact: true })
          .fill(customerName);
        await page
          .getByRole("option", { name: customerName, exact: true })
          .first()
          .click();
        // The form opens with one empty line.
        const description = page.getByRole("textbox", {
          name: lineT("documentLine.item"),
          exact: true,
        });
        await page.getByRole("button", { name: lineT("documentLine.pick"), exact: true }).click();
        await page.getByPlaceholder(lineT("documentLine.searchProduct"), { exact: true }).fill(item);
        await page.getByRole("option", { name: new RegExp(item) }).click();
        expect(await description.inputValue()).toBe(item);
        await page
          .getByLabel(lineT("documentLine.quantity"), { exact: true })
          .fill("2");
        await page
          .getByLabel(lineT("documentLine.unitPrice"), { exact: true })
          .fill("45");
        await description.focus();
        const total = page
          .getByText(formatMoney(107.10, "EUR", locale), { exact: true })
          .last();
        await total.waitFor();

        const capture = async (state: string): Promise<void> => {
          for (const colorScheme of ["light", "dark"] as const) {
            await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
            await page.setViewportSize({ width: 1440, height: 960 });
            await page.screenshot({
              path: `${output}/${locale}-${state}-desktop-${colorScheme}.png`,
              fullPage: true,
            });
            await page.setViewportSize({ width: 390, height: 844 });
            await page.screenshot({
              path: `${output}/${locale}-${state}-phone-${colorScheme}.png`,
              fullPage: true,
            });
            await total.scrollIntoViewIfNeeded();
            await page.screenshot({
              path: `${output}/${locale}-${state}-phone-totals-${colorScheme}.png`,
            });
          }
        };
        await capture("ready");
        const save = page.getByRole("button", {
          name: t("post.widget.submit"),
          exact: true,
        });
        try {
          await save.click();
          await page
            .locator('[aria-live="polite"]')
            .filter({ hasText: t("post.widget.saving") })
            .waitFor();
          expect(
            await page
              .getByRole("button", {
                name: t("post.widget.saving"),
                exact: true,
              })
              .isDisabled(),
          ).toBe(true);
          await capture("saving");
        } finally {
          releaseFailure?.();
        }
        const retry = page.getByRole("button", {
          name: t("post.widget.retrySave"),
          exact: true,
        });
        await retry.waitFor();
        await page
          .getByText(t("post.widget.saveFailed"), { exact: true })
          .waitFor();
        expect(await description.inputValue()).toBe(item);
        expect(await description.isEditable()).toBe(true);
        await capture("save-error");
        const saved = page.waitForResponse(
          (response) =>
            response.ok() &&
            new URL(response.url()).pathname === createPath &&
            response.request().method() === "POST",
        );
        await retry.click();
        expect((await saved).ok()).toBe(true);
        await page.getByText(t("post.widget.draftNext", {
          amount: formatMoney(107.10, "EUR", locale),
        }), { exact: true }).waitFor();
        const opened = await captureCall(invoiceDetail.GET, () =>
          page.getByRole("button", {
            name: t("post.widget.viewButton"),
            exact: true,
          }).click(),
        );
        expect(submissions).toBe(2);
        const invoices = await db
          .select()
          .from(paymentInvoices)
          .where(eq(paymentInvoices.companyId, companyId));
        expect(invoices).toHaveLength(1);
        const invoice = invoices[0];
        if (!invoice) return;
        expect(invoice).toMatchObject({
          amount: "107.10",
          currency: "EUR",
          status: InvoiceStatus.DRAFT,
          partnerId,
        });
        const lines = await db
          .select()
          .from(paymentInvoiceLines)
          .where(eq(paymentInvoiceLines.invoiceId, invoice.id));
        expect(lines).toHaveLength(1);
        expect(lines[0]?.description).toBe(item);
        expect(Number(lines[0]?.taxRate)).toBe(0.19);
        await saveAdminViewMatrix(
          page,
          "invoice-draft-save",
          locale + "-saved",
          async () => {
            await page
              .getByText(customerName, { exact: true })
              .filter({ visible: true })
              .first()
              .waitFor();
            await page
              .getByText(formatMoney(107.10, "EUR", locale), { exact: true })
              .filter({ visible: true })
              .first()
              .waitFor();
          },
        );
        expect(
          opened.response.success && opened.response.data.companyName,
        ).toBe(revisedCompanyName);
        expect(
          opened.response.success && opened.response.data.invoiceSequenceNumber,
        ).toBe(1);
      },
    );
  }
});
