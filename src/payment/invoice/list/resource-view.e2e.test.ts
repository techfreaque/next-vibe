import { eq } from "drizzle-orm";
import leaderboard from "next-vibe/agent/refusal-index/leaderboard/definition";
import {
  endpointToUrlSegment,
  getPreferredName,
} from "next-vibe/core/core-utils/path";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { indexCatalogSearchMetadata } from "next-vibe/help-tool/repository/catalog-search";
import { waitForToolsShell } from "next-vibe/help-tool/shell/test-helpers";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E as createE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { formatResourceSum } from "next-vibe/unified-ui/templates/collection/format-collection-amount";
import { scopedTranslation as collectionCopy } from "next-vibe/unified-ui/templates/collection/i18n";
import { scopedTranslation as controlPanelCopy } from "next-vibe/unified-ui/templates/control-panel/i18n";
import type { Locator } from "playwright";
import { expect as expectLocator } from "playwright/test";
import { describe, expect } from "vitest";

import {
  authAtlas,
  prepareAtlasCompany,
  saveAdminViewMatrix,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { companies } from "@/companies/db";
import { CompanyType } from "@/companies/enum";
import { contactPartners } from "@/contacts/db";
import { scopedTranslation as documentCopy } from "@/finance/i18n";
import { CATEGORY_REGISTRY } from "@/generated/categories/registry";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import customerDetail from "@/users/user/[id]/definition";

import invoiceActivity from "../[invoiceId]/deliver/definition";
import invoiceDetail from "../[invoiceId]/get/definition";
import { scopedTranslation as invoiceDetailCopy } from "../[invoiceId]/get/i18n";
import invoiceList from "./definition";
import { InvoiceDisplayStatus } from "./display-status";
import { scopedTranslation as invoiceListCopy } from "./i18n";

const e2e = createE2E("definition-collection-pilots");

describe("Definition-driven collection pilots", () => {
  e2e.it(
    "uses the same scoped invoices across list, cards, group, calendar and detail",
    async (fixtures) => {
      const { capture, cleanup, gotoReady, page } = fixtures;
      const admin = await resolveTestAdminUser();
      const { companyId } = await prepareAtlasCompany(
        fixtures,
        "Collection Invoice Pilot",
        admin,
      );
      cleanup(async () => {
        await db
          .delete(paymentInvoices)
          .where(eq(paymentInvoices.companyId, companyId));
      });
      const invoices = Array.from(Array<void>(45).keys(), (index) => {
        const id = crypto.randomUUID();
        return {
          id,
          companyId,
          invoiceNumber: `PILOT-${String(index + 1).padStart(3, "0")}`,
          providerInvoiceId: `collection-pilot-${id}`,
          currency: index % 2 === 0 ? "EUR" : "USD",
          status:
            index === 3
              ? InvoiceStatus.DRAFT
              : index === 4
                ? InvoiceStatus.PAID
                : InvoiceStatus.OPEN,
          amount: index === 2 ? "-2.13" : "10.01",
          dueDate: new Date("2009-11-18T00:00:00Z"),
          createdAt: new Date(Date.UTC(2009, 10, 4, 0, index)),
          metadata: { customerId: admin.id, customerName: "Pilot customer" },
        } satisfies typeof paymentInvoices.$inferInsert;
      });
      // The list names an invoice after its customer, so each gets its own.
      const customers = invoices.map(({ invoiceNumber }) => ({
        id: crypto.randomUUID(),
        companyId,
        name: invoiceNumber,
        isCustomer: true,
      }));
      await db.insert(contactPartners).values(customers);
      await db.insert(paymentInvoices).values(
        invoices.map((invoice, index) => ({
          ...invoice,
          partnerId: customers[index]?.id,
        })),
      );
      const excludedCompanyId = crypto.randomUUID();
      const excludedInvoiceId = crypto.randomUUID();
      const excludedNumber = `PILOT-EXCLUDED-${excludedInvoiceId}`;
      cleanup(async () => {
        await db
          .delete(paymentInvoices)
          .where(eq(paymentInvoices.id, excludedInvoiceId));
        await db.delete(companies).where(eq(companies.id, excludedCompanyId));
      });
      await db.insert(companies).values({
        id: excludedCompanyId,
        name: "Collection Invoice Pilot Excluded",
        type: CompanyType.B2B,
        currency: "EUR",
        ownerUserId: admin.id,
      });
      await db.insert(paymentInvoices).values({
        id: excludedInvoiceId,
        companyId: excludedCompanyId,
        invoiceNumber: excludedNumber,
        providerInvoiceId: excludedNumber,
        currency: "EUR",
        amount: "99999.91",
        status: InvoiceStatus.OPEN,
      });
      const outsideCompany = await sendTestRequest({
        endpoint: invoiceList.GET,
        data: { companyId: excludedCompanyId, page: 1, pageSize: 20 },
        user: admin,
        toolExecutionContext: undefined,
      });
      expect(outsideCompany).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
      const outsideSearch = await sendTestRequest({
        endpoint: invoiceList.GET,
        data: { search: excludedNumber, page: 1, pageSize: 20 },
        user: admin,
        toolExecutionContext: undefined,
      });
      expect(outsideSearch).toMatchObject({
        success: true,
        data: { invoices: [], total: 0, collectionTotals: [] },
      });

      const [first, sibling] = invoices;
      expect(first).toBeDefined();
      expect(sibling).toBeDefined();
      if (!first || !sibling) {
        return;
      }

      const { t } = collectionCopy.scopedT(E2E_LOCALE);
      const { t: panelT } = controlPanelCopy.scopedT(E2E_LOCALE);
      const { t: invoiceT } = invoiceListCopy.scopedT(E2E_LOCALE);
      const { t: detailT } = invoiceDetailCopy.scopedT(E2E_LOCALE);
      const { t: documentT } = documentCopy.scopedT(E2E_LOCALE);
      const list = page.getByRole("button", {
        name: t("listView"),
        exact: true,
      });
      const pageRange = (number: number, total: number): Locator =>
        page.getByText(
          panelT("pager", {
            from: String((number - 1) * 20 + 1),
            to: String(Math.min(number * 20, total)),
            total: String(total),
          }),
          { exact: true },
        );
      const pageThree = pageRange(3, 45);
      const openInvoice = (name: string): Locator =>
        page
          .getByRole("button", { name: t("openNamed", { name }), exact: true })
          .filter({ visible: true });
      const visibleInvoices = page
        .getByRole("button", {
          name: new RegExp(
            `^${t("openNamed", { name: String.raw`PILOT-\d{3}` })}$`,
            "u",
          ),
        })
        .filter({ visible: true });
      const pageThreeInvoices = invoices.slice(0, 5).toReversed();
      const verifyInvoices = async (
        rows: readonly (typeof invoices)[number][],
      ): Promise<void> => {
        await expectLocator(visibleInvoices).toContainText(
          rows.map(({ invoiceNumber }) => invoiceNumber),
          { timeout: 15_000 },
        );
        for (const { invoiceNumber } of rows) {
          await expectLocator(openInvoice(invoiceNumber)).toHaveCount(1);
        }
      };
      const fullTotals = [
        { currency: "EUR", amount: "218.09" },
        { currency: "USD", amount: "220.22" },
      ];
      const overdueTotals = [
        { currency: "EUR", amount: "210.21" },
        { currency: "USD", amount: "210.21" },
      ];
      const verifyDisplayedTotals = async (
        totals: typeof fullTotals,
      ): Promise<void> => {
        // Totals of the whole result are in the summary above the list.
        const summary = page.locator("[data-sense-block]:visible");
        for (const amount of totals) {
          await summary
            .getByText(formatResourceSum(amount, E2E_LOCALE), {
              exact: true,
            })
            .first()
            .waitFor();
        }
      };
      const initial = await capture(invoiceList.GET, () =>
        gotoReady(
          `/tools/payment-invoice-list?arg.companyId=${companyId}&arg.page=3&arg.pageSize=20`,
          async () => {
            await waitForToolsShell(page);
            await list.waitFor();
            await pageThree.waitFor();
            await openInvoice(first.invoiceNumber).waitFor();
          },
        ),
      );
      expect(initial.response).toMatchObject({
        success: true,
        data: {
          total: 45,
          currentPage: 3,
          collectionTotals: fullTotals,
          invoices: pageThreeInvoices.map(({ id }, index) => ({
            id,
            displayStatus: [
              InvoiceStatus.PAID,
              InvoiceStatus.DRAFT,
              InvoiceDisplayStatus.CREDIT_NOTE,
              InvoiceDisplayStatus.OVERDUE,
              InvoiceDisplayStatus.OVERDUE,
            ][index],
          })),
        },
      });
      await verifyInvoices(pageThreeInvoices);
      await verifyDisplayedTotals(fullTotals);
      expect(
        await page
          .getByText(documentT("documents.pageTotals", { currency: "EUR" }), {
            exact: true,
          })
          .count(),
      ).toBe(0);
      for (const [direction, number] of [
        ["previous", 2],
        ["previous", 1],
        ["next", 2],
        ["next", 3],
      ] as const) {
        const result = await capture(invoiceList.GET, () =>
          page
            .getByRole("button", { name: panelT(direction), exact: true })
            .click(),
        );
        expect(result.requestBody).toMatchObject({
          companyId,
          page: String(number),
          pageSize: "20",
        });
        const pageRows = invoices
          .toReversed()
          .slice((number - 1) * 20, number * 20);
        expect(result.response).toMatchObject({
          success: true,
          data: {
            total: 45,
            currentPage: number,
            collectionTotals: fullTotals,
            invoices: pageRows.map(({ id }) => ({ id })),
          },
        });
        await pageRange(number, 45).waitFor();
        await page.waitForURL(
          (url) =>
            url.searchParams.get("arg.companyId") === companyId &&
            url.searchParams.get("arg.page") === String(number) &&
            url.searchParams.get("arg.pageSize") === "20",
        );
        await verifyInvoices(pageRows);
        await verifyDisplayedTotals(fullTotals);
      }
      await page
        .getByRole("button", {
          name: invoiceT("widget.newInvoice"),
          exact: true,
        })
        .waitFor();
      const viewport = page.viewportSize();
      await saveAdminViewMatrix(page, "definition-pilots", "invoices", () =>
        verifyInvoices(pageThreeInvoices),
      );
      if (viewport) {
        await page.setViewportSize(viewport);
      }

      for (const mode of ["cards", "group", "calendar"] as const) {
        const button = page.getByRole("button", {
          name: panelT(`view.${mode}`),
          exact: true,
        });
        await button.click();
        expect(await button.getAttribute("aria-pressed")).toBe("true");
        if (mode === "group") {
          for (const [status, recordNumbers] of [
            [InvoiceStatus.PAID, ["PILOT-005"]],
            [InvoiceStatus.DRAFT, ["PILOT-004"]],
            [InvoiceDisplayStatus.CREDIT_NOTE, ["PILOT-003"]],
            [InvoiceDisplayStatus.OVERDUE, ["PILOT-002", "PILOT-001"]],
          ] as const) {
            const label = invoiceT(status);
            const section = page.locator("[data-kanban-column]").filter({
              has: page.getByText(label, { exact: true }),
            });
            for (const name of recordNumbers) {
              await section
                .getByRole("button", {
                  name: t("openNamed", { name }),
                  exact: true,
                })
                .waitFor();
            }
          }
          expect(await visibleInvoices.count()).toBe(pageThreeInvoices.length);
        } else {
          await verifyInvoices(pageThreeInvoices);
        }
      }
      await page.getByText(t("datesOnPage"), { exact: true }).waitFor();
      await list.click();
      await pageThree.waitFor();

      for (const invoice of [first, sibling]) {
        const detail = await capture(invoiceDetail.GET, () =>
          openInvoice(invoice.invoiceNumber).click(),
        );
        expect(detail.response).toMatchObject({
          success: true,
          data: { id: invoice.id },
        });
        await page
          .getByText(detailT("widget.recordTimeline"), { exact: true })
          .waitFor();
        await page.goBack();
        await pageThree.waitFor();
        await verifyInvoices(pageThreeInvoices);
      }

      await page
        .getByRole("checkbox", {
          name: panelT("selectRow", { name: first.invoiceNumber }),
          exact: true,
        })
        .check();
      const selection = page.locator("[data-control-panel-selection]");
      const { toolCopy } = indexCatalogSearchMetadata(
        CATEGORY_REGISTRY,
        E2E_LOCALE,
      );
      const customer = customerDetail.GET;
      const activity = invoiceActivity.GET;
      const customerTitle =
        toolCopy.get(getPreferredName(endpointToUrlSegment(customer)))?.title ??
        customer.scopedTranslation
          .scopedT(E2E_LOCALE)
          .t(customer.titleShort ?? customer.title);
      const activityTitle =
        toolCopy.get(getPreferredName(endpointToUrlSegment(activity)))?.title ??
        activity.scopedTranslation
          .scopedT(E2E_LOCALE)
          .t(activity.titleShort ?? activity.title);
      await selection.locator("[data-control-panel-actions]").click();
      await page
        .getByRole("menuitem", { name: activityTitle, exact: true })
        .waitFor();
      const customerRead = await capture(customer, () =>
        page
          .getByRole("menuitem", { name: customerTitle, exact: true })
          .click(),
      );
      expect(customerRead.response).toMatchObject({
        success: true,
        data: { userProfile: { basicInfo: { id: admin.id } } },
      });
      await page.waitForURL(
        (url) => url.searchParams.get("arg.id") === admin.id,
      );
      await page.goBack();
      await pageThree.waitFor();
      await verifyInvoices(pageThreeInvoices);

      const searchPanel = page.getByRole("button", {
        name: panelT("toggleSearchPanel"),
        exact: true,
      });
      const openSearchPanel = async (): Promise<void> => {
        if ((await searchPanel.getAttribute("aria-expanded")) !== "true") {
          await searchPanel.click();
        }
      };
      const overdue = await capture(invoiceList.GET, () =>
        page
          .getByRole("tab", {
            name: invoiceT("widget.overdue"),
            exact: true,
          })
          .click(),
      );
      expect(overdue.response).toMatchObject({
        success: true,
        data: {
          total: 42,
          currentPage: 1,
          collectionTotals: overdueTotals,
        },
      });
      await verifyDisplayedTotals(overdueTotals);
      await pageRange(1, 42).waitFor();
      await verifyInvoices(invoices.slice(-20).toReversed());
      await openSearchPanel();
      await page
        .getByRole("button", {
          name: documentT("documents.chooseCustomer"),
          exact: true,
        })
        .waitFor();
      const cards = page.getByRole("button", {
        name: t("cardsView"),
        exact: true,
      });
      await page.keyboard.press("Escape");
      await cards.click();
      await openSearchPanel();
      await page
        .getByRole("button", { name: panelT("saveSearch"), exact: true })
        .click();
      await page.keyboard.press("Escape");
      await list.click();
      await openSearchPanel();
      await page
        .getByRole("button", { name: panelT("savedSearch"), exact: true })
        .click();
      expect(await cards.getAttribute("aria-pressed")).toBe("true");
    },
  );

  e2e.it(
    "reads leaderboard evidence and offers full-result views when there are stored benchmarks",
    async (fixtures) => {
      const { open, page } = fixtures;
      await authAtlas(fixtures, await resolveTestAdminUser());
      const { t } = collectionCopy.scopedT(E2E_LOCALE);
      const { t: emptyT } = controlPanelCopy.scopedT(E2E_LOCALE);
      const list = page.getByRole("button", {
        name: t("listView"),
        exact: true,
      });
      const form = await open(leaderboard.GET, { ready: () => list.waitFor() });
      const { response } = await form.firstCall();
      expect(response.success).toBe(true);
      if (!response.success) {
        return;
      }
      if (!response.data.hasData) {
        await page
          .getByText(emptyT("nothingYet"), { exact: true })
          .first()
          .waitFor();
        return;
      }
      expect(response.data.models.length).toBeGreaterThan(0);
      expect(
        response.data.models.reduce((count, row) => count + row.judged, 0),
      ).toBe(response.data.overall.judged);
      for (const mode of ["pivotView", "graphView"] as const) {
        await page.getByRole("button", { name: t(mode), exact: true }).click();
        await page
          .getByText(t("fullPopulation"), { exact: true })
          .first()
          .waitFor();
      }
      await saveAdminViewMatrix(
        page,
        "definition-pilots",
        "refusal-graph",
        () => list.waitFor(),
      );
    },
  );
});
