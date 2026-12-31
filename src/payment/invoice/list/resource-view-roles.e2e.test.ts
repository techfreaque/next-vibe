import { eq, inArray } from "drizzle-orm";
import { createE2ECreditUser } from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import leaderboard from "next-vibe/agent/refusal-index/leaderboard/definition";
import {
  endpointToUrlSegment,
  getPreferredName,
} from "next-vibe/core/core-utils/path";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { db } from "next-vibe/database";
import helpTools from "next-vibe/help-tool/definition";
import { scopedTranslation as helpCopy } from "next-vibe/help-tool/i18n";
import { scopedTranslation as paletteCopy } from "next-vibe/help-tool/palette/i18n";
import { indexCatalogSearchMetadata } from "next-vibe/help-tool/repository/catalog-search";
import { scopedTranslation as shellCopy } from "next-vibe/help-tool/shell/i18n";
import {
  selectToolsCompany,
  waitForToolsShell,
} from "next-vibe/help-tool/shell/test-helpers";
import { scopedTranslation as unavailableCopy } from "next-vibe/identity/middleware/lead-id/i18n";
import { UserPermissionRole, UserRole } from "next-vibe/identity/roles/enum";
import { userRoles } from "next-vibe/identity/user/db";
import {
  E2E_HYDRATION_TIMEOUT_MS,
  E2E_LOCALE,
} from "next-vibe/tooling/testing/e2e/config";
import {
  type E2EFixtures,
  useE2E,
} from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { scopedTranslation as widgetsCopy } from "next-vibe/unified-ui/hooks/i18n";
import { scopedTranslation as collectionCopy } from "next-vibe/unified-ui/templates/collection/i18n";
import type { Locator, Page } from "playwright";
import { describe, expect } from "vitest";
import { z } from "zod";

import { scopedTranslation as refusalProductCopy } from "@/_pages/(unbottled)/story/refusal-index/i18n";
import { scopedTranslation as toolsPageCopy } from "next-vibe/help-tool/shell/i18n";
import {
  authAtlas,
  getAtlasFixture,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CATEGORY_REGISTRY } from "@/generated/categories/registry";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import customerDetail from "@/users/user/[id]/definition";

import invoiceDetail from "../[invoiceId]/get/definition";
import invoiceList from "./definition";

const e2e = useE2E("definition-collection-role-matrix");
const { t } = collectionCopy.scopedT(E2E_LOCALE);
const { t: helpT } = helpCopy.scopedT(E2E_LOCALE);
const { t: shellT } = shellCopy.scopedT(E2E_LOCALE);
const { t: paletteT } = paletteCopy.scopedT(E2E_LOCALE);
const { t: widgetsT } = widgetsCopy.scopedT(E2E_LOCALE);
const { t: productT } = refusalProductCopy.scopedT(E2E_LOCALE);
const { t: toolsPageT } = toolsPageCopy.scopedT(E2E_LOCALE);
const { t: unavailableT } = unavailableCopy.scopedT(E2E_LOCALE);
const refusalAlias = endpointToUrlSegment(leaderboard.GET);
const invoiceAlias = endpointToUrlSegment(invoiceList.GET);
const customerAlias = endpointToUrlSegment(customerDetail.GET);
const productPath = "/story/refusal-index";

function toolPath(
  endpoint: CreateApiEndpointAny,
  args?: Record<string, string>,
): string {
  const query = args
    ? new URLSearchParams(
        Object.entries(args).map(([key, value]) => [`arg.${key}`, value]),
      )
    : undefined;
  return `/tools/${endpointToUrlSegment(endpoint)}${query ? `?${query}` : ""}`;
}

function toolTitle(endpoint: CreateApiEndpointAny): string {
  return endpoint.scopedTranslation
    .scopedT(E2E_LOCALE)
    .t(endpoint.titleShort ?? endpoint.title);
}

function customerAction(page: Page): Locator {
  const { toolCopy } = indexCatalogSearchMetadata(
    CATEGORY_REGISTRY,
    E2E_LOCALE,
  );
  return page.getByRole("button", {
    name:
      toolCopy.get(getPreferredName(customerAlias))?.title ??
      toolTitle(customerDetail.GET),
    exact: true,
  });
}

function toolRoot(page: Page, endpoint: CreateApiEndpointAny): Locator {
  return page.locator(`[id="admin-tool-${endpointToUrlSegment(endpoint)}"]`);
}

async function waitForLeaderboardList(page: Page): Promise<void> {
  await toolRoot(page, leaderboard.GET)
    .getByRole("button", { name: t("listView"), exact: true })
    .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS });
}

async function openDocument(
  { baseUrl, page }: E2EFixtures,
  path: string,
): Promise<void> {
  const url = `${baseUrl}/${E2E_LOCALE}${path}`;
  // The Atlas document proxy can return its localized 504 after Playwright's default 30s.
  const navigation = await page.goto(url, {
    waitUntil: "domcontentloaded",
    timeout: E2E_HYDRATION_TIMEOUT_MS,
  });
  if (navigation?.status() !== 504) {
    expect(navigation?.status()).toBe(200);
    return;
  }
  await page
    .getByRole("heading", {
      name: unavailableT("toolsUnavailable.title"),
      exact: true,
    })
    .waitFor();
  process.stdout.write(
    `[e2e] HTTP 504 at ${new URL(url).pathname}. Clicking the rendered reload link once.\n`,
  );
  const [reloaded] = await Promise.all([
    page.waitForResponse(
      (response) =>
        response.url() === url && response.request().isNavigationRequest(),
      { timeout: E2E_HYDRATION_TIMEOUT_MS },
    ),
    page
      .getByRole("link", {
        name: unavailableT("pageRetry.reload"),
        exact: true,
      })
      .click({ noWaitAfter: true }),
  ]);
  expect(reloaded.status()).toBe(200);
}

async function openTools(fixtures: E2EFixtures): Promise<void> {
  await openDocument(fixtures, "/tools");
  await waitForToolsShell(fixtures.page);
}

async function applyCatalogCompany(
  page: Page,
  company: { name: string; id: string },
): Promise<void> {
  const activeCompany = page
    .locator("#admin-tools-toolbar")
    .getByRole("button", {
      name: helpT("erp.companySwitch.current", { name: company.name }),
      exact: true,
    });
  if (await activeCompany.isVisible()) {
    return;
  }
  const [response] = await Promise.all([
    page.waitForResponse(
      (response) => {
        const url = new URL(response.url());
        return (
          response.request().method() === helpTools.GET.method &&
          url.pathname ===
            `/api/${E2E_LOCALE}/${helpTools.GET.path.join("/")}` &&
          url.searchParams.get("catalogCompanyId") === company.id
        );
      },
      { timeout: E2E_HYDRATION_TIMEOUT_MS },
    ),
    selectToolsCompany(page, E2E_LOCALE, company.name),
  ]);
  expect(response.status()).toBe(200);
  expect(await response.json()).toMatchObject({
    success: true,
    data: { libraryCatalog: { companyId: company.id } },
  });
}

async function openPublicLeaderboard(fixtures: E2EFixtures): Promise<void> {
  await openDocument(fixtures, productPath);
  await fixtures.page
    .getByRole("heading", { name: productT("hero.title"), exact: true })
    .waitFor();
  expect(await fixtures.page.locator("#admin-tools-toolbar").count()).toBe(0);
}

async function expectToolDenied(
  fixtures: E2EFixtures,
  path: string,
): Promise<void> {
  await openDocument(fixtures, path);
  await fixtures.page
    .getByText(widgetsT("widgets.toolUnavailable.unknownTitle"), {
      exact: true,
    })
    .waitFor();
  expect(await fixtures.page.locator('[id^="admin-tool-"]').count()).toBe(0);
}

async function openSearch(page: Page) {
  await page
    .getByRole("button", { name: shellT("search"), exact: true })
    .click();
  const dialog = page.getByRole("dialog", {
    name: paletteT("search"),
    exact: true,
  });
  await page.waitForURL((url) => url.searchParams.get("palette") === "1");
  await dialog.waitFor();
  const input = dialog.getByRole("textbox", {
    name: paletteT("search"),
    exact: true,
  });
  const result = (route: string): Locator =>
    dialog.locator(`[id$="-${encodeURIComponent(`tool:${route}`)}"]`);
  return { dialog, input, result };
}

async function checkNarrowerDirectory(fixtures: E2EFixtures): Promise<void> {
  const { page } = fixtures;
  await openDocument(fixtures, "/tools");
  await waitForToolsShell(page);
  // The launcher offers the public leaderboard's app, never the invoice list.
  const launcher = page.locator("[data-tools-launcher]");
  await launcher.locator(`[data-tools-route="${refusalAlias}"]`).waitFor();
  expect(
    await launcher.locator(`[data-tools-route="${invoiceAlias}"]`).count(),
  ).toBe(0);
  const { dialog, input, result } = await openSearch(page);
  await input.fill(invoiceAlias);
  await page.waitForURL(
    (url) => url.searchParams.get("paletteQuery") === invoiceAlias,
  );
  expect(await result(invoiceAlias).count()).toBe(0);
  await input.fill(toolTitle(leaderboard.GET));
  await openSignedInLeaderboard(fixtures, result(refusalAlias));
  await dialog.waitFor({ state: "hidden" });
}

async function openSignedInLeaderboard(
  { capture, page }: E2EFixtures,
  result: Locator,
) {
  await result.waitFor();
  const response = await capture(
    leaderboard.GET,
    () => result.click(),
    E2E_HYDRATION_TIMEOUT_MS,
  );
  expect(response.status).toBe(200);
  expect(response.contentType).toContain("application/json");
  expect(response.response.success).toBe(true);
  expect(response.requestBody).not.toHaveProperty("companyId");
  await page.waitForURL((url) =>
    url.pathname.endsWith(`/tools/${refusalAlias}`),
  );
  await waitForLeaderboardList(page);
  return response.response;
}

function invoiceFixture(
  companyId: string,
  invoiceNumber: string,
  customerId: string,
) {
  const id = crypto.randomUUID();
  return {
    id,
    companyId,
    invoiceNumber,
    providerInvoiceId: `role-pilot-${id}`,
    currency: "EUR",
    status: InvoiceStatus.OPEN,
    amount: "10.00",
    metadata: { customerId, customerName: "Pilot fixture customer" },
  } satisfies typeof paymentInvoices.$inferInsert;
}

async function preparePartner(fixtures: E2EFixtures) {
  const { cleanup } = fixtures;
  const member = await createE2ECreditUser("role-pilot-employee", 0);
  cleanup(member.remove);
  const name = `Pilot member ${crypto.randomUUID().slice(0, 8)}`;
  const { companyId } = await prepareAtlasCompany(fixtures, name);
  cleanup(async () => {
    await db
      .delete(companyMembers)
      .where(eq(companyMembers.userId, member.user.id));
  });
  await db
    .insert(userRoles)
    .values({ userId: member.user.id, role: UserRole.PARTNER_EMPLOYEE });
  const [membership] = await db
    .insert(companyMembers)
    .values({
      companyId,
      userId: member.user.id,
      role: CompanyMemberRole.ACCOUNTANT,
    })
    .returning();
  expect(membership).toMatchObject({
    companyId,
    userId: member.user.id,
    role: CompanyMemberRole.ACCOUNTANT,
  });
  const employee = {
    ...member.user,
    roles: [...member.user.roles, UserPermissionRole.PARTNER_EMPLOYEE],
  };
  expect(employee.roles).not.toContain(UserPermissionRole.ADMIN);
  await authAtlas(fixtures, employee);
  return { employee, companyId, name };
}

describe("Collection pilot roles and company scope", () => {
  e2e.it(
    "keeps admin invoice previews inside the selected company",
    async (fixtures) => {
      const { capture, cleanup, page } = fixtures;
      const buyer = await createE2ECreditUser("role-pilot-buyer", 0);
      cleanup(buyer.remove);
      const admin = await resolveTestAdminUser();
      const suffix = crypto.randomUUID().slice(0, 8);
      const companyOne = `Pilot Birch ${suffix}`;
      const companyTwo = `Pilot Fern ${suffix}`;
      const first = await prepareAtlasCompany(fixtures, companyOne, admin);
      const second = await prepareAtlasCompany(fixtures, companyTwo, admin);
      const invoiceOne = invoiceFixture(
        first.companyId,
        `PILOT-A-${suffix}`,
        buyer.user.id,
      );
      const invoiceTwo = invoiceFixture(
        second.companyId,
        `PILOT-B-${suffix}`,
        buyer.user.id,
      );
      cleanup(async () => {
        await db
          .delete(paymentInvoices)
          .where(inArray(paymentInvoices.id, [invoiceOne.id, invoiceTwo.id]));
      });
      await db.insert(paymentInvoices).values([invoiceOne, invoiceTwo]);
      await page.setViewportSize({ width: 1440, height: 900 });
      await openTools(fixtures);
      await applyCatalogCompany(page, {
        name: companyOne,
        id: first.companyId,
      });
      const search = await openSearch(page);
      await search.input.fill(invoiceAlias);
      await search.result(invoiceAlias).click();
      await page.waitForURL((url) =>
        url.pathname.endsWith(`/tools/${invoiceAlias}`),
      );
      expect(new URL(page.url()).searchParams.has("arg.companyId")).toBe(false);
      const invoiceRoot = toolRoot(page, invoiceList.GET);
      const row = (name: string) =>
        invoiceRoot.getByRole("button", {
          name: t("openNamed", { name }),
          exact: true,
        });
      const peek = (name: string) =>
        invoiceRoot.getByRole("button", {
          name: t("peekNamed", { name }),
          exact: true,
        });
      const peekHeading = (name: string) =>
        invoiceRoot.getByRole("heading", { name, exact: true });
      await row(invoiceOne.invoiceNumber).waitFor();
      expect(await row(invoiceTwo.invoiceNumber).count()).toBe(0);
      await peek(invoiceOne.invoiceNumber).click();
      await peekHeading(invoiceOne.invoiceNumber).waitFor();
      await customerAction(page).waitFor();

      const switched = await capture(invoiceList.GET, () =>
        selectToolsCompany(page, E2E_LOCALE, companyTwo),
      );
      expect(switched.requestBody).toMatchObject({
        companyId: second.companyId,
      });
      expect(switched.response).toMatchObject({
        success: true,
        data: { selectedCompanyId: second.companyId },
      });
      await row(invoiceTwo.invoiceNumber).waitFor();
      expect(await row(invoiceOne.invoiceNumber).count()).toBe(0);
      await peekHeading(invoiceOne.invoiceNumber).waitFor({ state: "hidden" });
      expect(await customerAction(page).count()).toBe(0);

      await peek(invoiceTwo.invoiceNumber).click();
      await peekHeading(invoiceTwo.invoiceNumber).waitFor();
      await selectToolsCompany(page, E2E_LOCALE, companyOne);
      await row(invoiceOne.invoiceNumber).waitFor();
      await peekHeading(invoiceTwo.invoiceNumber).waitFor({ state: "hidden" });
      expect(await row(invoiceTwo.invoiceNumber).count()).toBe(0);
    },
  );

  e2e.it(
    "keeps admin leaderboard previews platform scoped across a company switch",
    async (fixtures) => {
      const { baseUrl, page } = fixtures;
      const admin = await resolveTestAdminUser();
      const suffix = crypto.randomUUID().slice(0, 8);
      const companyOne = `Pilot board Birch ${suffix}`;
      const companyTwo = `Pilot board Fern ${suffix}`;
      const first = await prepareAtlasCompany(fixtures, companyOne, admin);
      const second = await prepareAtlasCompany(fixtures, companyTwo, admin);
      await openTools(fixtures);
      await applyCatalogCompany(page, {
        name: companyOne,
        id: first.companyId,
      });
      const search = await openSearch(page);
      await search.input.fill(toolTitle(leaderboard.GET));
      const result = await openSignedInLeaderboard(
        fixtures,
        search.result(refusalAlias),
      );
      if (!result.success) {
        return;
      }
      const board = toolRoot(page, leaderboard.GET);
      const model = result.data.models[0];
      const modelPeek =
        model &&
        board
          .getByRole("button", {
            name: t("peekNamed", { name: model.name }),
            exact: true,
          })
          .first();
      const modelHeading =
        model &&
        board.getByRole("heading", { name: model.name, exact: true }).first();
      if (modelPeek && modelHeading) {
        await modelPeek.click();
        await modelHeading.waitFor();
      } else {
        await board
          .getByText(t("recordTotal", { count: "0" }), { exact: true })
          .first()
          .waitFor();
      }
      await applyCatalogCompany(page, {
        name: companyTwo,
        id: second.companyId,
      });
      expect(new URL(page.url()).searchParams.has("arg.companyId")).toBe(false);
      if (modelHeading) {
        await modelHeading.waitFor();
      }
      const refresh = await getAtlasFixture(
        `${baseUrl}/api/${E2E_LOCALE}/${leaderboard.GET.path.join("/")}`,
        {},
        second.headers,
      );
      expect(refresh.status).toBe(200);
      const refreshed = z
        .object({
          success: z.literal(true),
          data: leaderboard.GET.responseSchema,
        })
        .safeParse(await refresh.json());
      expect(refreshed.success).toBe(true);
      if (refreshed.success) {
        expect(
          refreshed.data.data.models.map(({ modelId }) => modelId),
        ).toEqual(result.data.models.map(({ modelId }) => modelId));
      }
    },
  );

  e2e.it(
    "lets a partner employee find and open the platform leaderboard",
    async (fixtures) => {
      const { page } = fixtures;
      const { name } = await preparePartner(fixtures);
      await openTools(fixtures);
      const account = page.getByRole("button", {
        name: shellT("you"),
        exact: true,
      });
      await account.click();
      const membership = page.getByRole("menuitemradio", { name, exact: true });
      await membership.waitFor();
      await membership.press("Escape");
      await checkNarrowerDirectory(fixtures);
      await openPublicLeaderboard(fixtures);
    },
  );

  e2e.it(
    "denies a partner employee direct invoice and customer details URLs",
    async (fixtures) => {
      const { cleanup, page } = fixtures;
      const { companyId, employee } = await preparePartner(fixtures);
      const invoice = invoiceFixture(
        companyId,
        `PILOT-MEMBER-${crypto.randomUUID().slice(0, 8)}`,
        employee.id,
      );
      cleanup(async () => {
        await db
          .delete(paymentInvoices)
          .where(eq(paymentInvoices.id, invoice.id));
      });
      await db.insert(paymentInvoices).values(invoice);
      await expectToolDenied(
        fixtures,
        toolPath(invoiceList.GET, { companyId }),
      );
      expect(await customerAction(page).count()).toBe(0);
      await expectToolDenied(
        fixtures,
        toolPath(invoiceDetail.GET, { invoiceId: invoice.id }),
      );
      await expectToolDenied(
        fixtures,
        toolPath(customerDetail.GET, { id: employee.id }),
      );
    },
  );

  e2e.it("checks a real customer without a company role", async (fixtures) => {
    const customer = await createE2ECreditUser("role-pilot-customer", 0);
    fixtures.cleanup(customer.remove);
    expect(customer.user.roles).toContain(UserPermissionRole.CUSTOMER);
    expect(customer.user.roles).not.toContain(UserPermissionRole.ADMIN);
    await authAtlas(fixtures, customer.user);
    await openTools(fixtures);
    await checkNarrowerDirectory(fixtures);
    await expectToolDenied(fixtures, toolPath(invoiceList.GET));
    expect(await customerAction(fixtures.page).count()).toBe(0);
    await expectToolDenied(
      fixtures,
      toolPath(customerDetail.GET, { id: customer.user.id }),
    );
    await openPublicLeaderboard(fixtures);
  });

  e2e.it(
    "advertises the public product leaderboard to guests and declines direct tool access",
    async (fixtures) => {
      const { baseUrl, page } = fixtures;
      await openDocument(fixtures, "/tools");
      const publicLink = page.getByRole("link", {
        name: toolTitle(leaderboard.GET),
        exact: true,
      });
      await page
        .getByRole("link", { name: toolsPageT("guest.signIn"), exact: true })
        .waitFor();
      const productHref = `/${E2E_LOCALE}${productPath}`;
      expect(await publicLink.getAttribute("href")).toBe(productHref);
      await Promise.all([
        page.waitForURL(new URL(productHref, baseUrl).href, {
          waitUntil: "load",
          timeout: E2E_HYDRATION_TIMEOUT_MS,
        }),
        publicLink.click({ noWaitAfter: true }),
      ]);
      await page
        .getByRole("heading", { name: productT("hero.title"), exact: true })
        .waitFor();
      expect(await page.locator("#admin-tools-toolbar").count()).toBe(0);
      await expectToolDenied(fixtures, toolPath(leaderboard.GET));
      await expectToolDenied(fixtures, toolPath(invoiceList.GET));
      await expectToolDenied(
        fixtures,
        toolPath(invoiceDetail.GET, { invoiceId: crypto.randomUUID() }),
      );
      await expectToolDenied(
        fixtures,
        toolPath(customerDetail.GET, { id: crypto.randomUUID() }),
      );
      expect(await page.locator("#admin-tools-toolbar").count()).toBe(0);
    },
  );
});
