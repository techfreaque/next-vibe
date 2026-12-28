import { db } from "next-vibe/database";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import {
  authAtlas,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { scopedTranslation as billT } from "@/payment/bill/list/i18n";

import { createE2ECreditUser } from "../../agent/ai-stream/testing/e2e-credit-user";
import { scopedTranslation as widgetTranslation } from "../../unified-ui/hooks/i18n";
import { scopedTranslation as shellTranslation } from "./i18n";

describe("Tools membership access", () => {
  const e2e = useE2E("tools-company-access");

  e2e.it(
    "opens owned bill actions for a customer accountant and denies a foreign company",
    async (fixtures) => {
      const { page, baseUrl, cleanup } = fixtures;
      const owner = await createE2ECreditUser("tools-company-owner", 0);
      cleanup(owner.remove);
      const accountant = await createE2ECreditUser(
        "tools-company-accountant",
        0,
      );
      cleanup(accountant.remove);
      const personal = await createE2ECreditUser("tools-personal", 0);
      cleanup(personal.remove);
      expect(accountant.user.roles).toEqual([UserPermissionRole.CUSTOMER]);

      const workspace = await prepareAtlasCompany(
        fixtures,
        "Accountant workspace fixture",
        owner.user,
      );
      const foreign = await prepareAtlasCompany(
        fixtures,
        "Foreign workspace fixture",
        owner.user,
      );
      await db.insert(companyMembers).values({
        userId: accountant.user.id,
        companyId: workspace.companyId,
        role: CompanyMemberRole.ACCOUNTANT,
      });
      await authAtlas(fixtures, accountant.user);

      const visit = async (path: string): Promise<void> => {
        const response = await page.goto(`${baseUrl}/en-US${path}`, {
          waitUntil: "domcontentloaded",
          timeout: 60_000,
        });
        expect(response?.ok()).toBe(true);
        await page.waitForFunction(
          () => {
            const toolbars = document.querySelectorAll("#admin-tools-toolbar");
            const toolbar = toolbars.item(0);
            return (
              toolbars.length === 1 &&
              toolbar?.getAttribute("data-admin-ready") === "true" &&
              toolbar.getBoundingClientRect().height > 0 &&
              document.querySelectorAll("main").length === 1
            );
          },
          undefined,
          { timeout: 60_000 },
        );
      };
      const { t: toolsT } = shellTranslation.scopedT("en-US");
      const { t: listT } = billT.scopedT("en-US");
      const { t: stateT } = widgetTranslation.scopedT("en-US");
      const main = page.getByRole("main");
      const recordBill = main.getByRole("button", {
        name: listT("widget.newBill"),
        exact: true,
      });
      const toolPath = (companyId: string): string =>
        `/tools/payment-bill-list?arg.companyId=${companyId}`;

      await visit("/tools");
      await page
        .locator('#admin-tools-toolbar[data-admin-ready="true"]')
        .getByRole("link", { name: toolsT("apps"), exact: true })
        .waitFor();
      const launcher = page.locator("[data-tools-launcher]");
      const tile = (app: string) =>
        launcher.locator(`[data-tools-app="${app}"]`);
      await launcher.locator("[data-tools-app]").first().waitFor();
      // The company's books open; platform operations never get a tile.
      await tile("accounting").waitFor();
      await tile("businessDocuments").waitFor();
      for (const app of ["serviceHealth", "devTools"]) {
        expect(await tile(app).count()).toBe(0);
      }
      expect(
        await launcher
          .locator('[data-tools-route="payment-processor"]')
          .count(),
      ).toBe(0);
      // A retired Library link resolves to the same launcher.
      await visit("/tools?shell=library");
      await tile("accounting").waitFor();
      expect(new URL(page.url()).searchParams.has("shell")).toBe(false);
      await visit(toolPath(workspace.companyId));
      await recordBill.click();
      await page.waitForURL((url) =>
        url.pathname.endsWith("/tools/payment/bill/create/POST"),
      );
      await main
        .getByRole("textbox", { name: "Supplier name", exact: true })
        .waitFor();

      const denied = main.getByText(
        stateT("widgets.toolUnavailable.unknownTitle"),
        { exact: true },
      );
      await visit(toolPath(foreign.companyId));
      await denied.waitFor();
      expect(await recordBill.count()).toBe(0);

      await authAtlas(fixtures, personal.user);
      await visit("/tools?shell=library");
      await tile("accountSettings").waitFor();
      for (const app of ["accounting", "finance"]) {
        expect(await tile(app).count()).toBe(0);
      }
      await visit(toolPath(workspace.companyId));
      await denied.waitFor();
      expect(await recordBill.count()).toBe(0);
    },
    180_000,
  );
});
