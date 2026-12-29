/**
 * E2E: what the server draws on /tools leads somewhere before the page's
 * script runs: app tiles, the open app's name and the way back to the apps.
 */

import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";

import { scopedTranslation } from "./i18n";
import { toolsShellNavigation } from "./test-helpers";

const { t } = scopedTranslation.scopedT(E2E_LOCALE);

describe("E2E: /tools before its script runs", () => {
  const e2e = useE2E("tools-early-click");

  e2e.it("opens an app and leads back to the apps", async (fixtures) => {
    const { goto, page } = fixtures;
    await authAtlas(fixtures, await resolveTestAdminUser());
    // Hold every script back: what is on screen is the server's HTML.
    await page.route("**/*", (route) =>
      route.request().resourceType() === "script"
        ? route.abort()
        : route.fallback(),
    );
    await goto("/tools");
    const tile = page.locator('[data-tools-app="accounting"]');
    const route = await tile.getAttribute("data-tools-route");
    await tile.click();
    await page.waitForURL((url) => url.pathname.endsWith(`/tools/${route}`));
    expect(new URL(page.url()).searchParams.get("app")).toBe("accounting");

    const bar = toolsShellNavigation(page, E2E_LOCALE);
    await bar.getByRole("link", { name: t("apps"), exact: true }).click();
    await page.waitForURL((url) => url.pathname.endsWith("/tools"));
  });
});
