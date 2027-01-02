/**
 * E2E: the local fetch tool reads a public page and renders Markdown.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { coreEnv } from "next-vibe/core/env";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { VibeMode } from "next-vibe/env/env-util";
import { createEndpointLogger } from "next-vibe/logger/server";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect, vi } from "vitest";

import { createE2ECreditUser } from "../../ai-stream/testing/e2e-credit-user";
import fetchUrlEndpoints from "./definition";
import { scopedTranslation } from "./i18n";
import { FetchUrlContentRepository } from "./repository";
import { selfHostPageUrl } from "./self-host-guidance";

const endpoint = fetchUrlEndpoints.GET;
/** Tiny, stable public page. */
const PAGE_URL = "https://example.com/";
const PDF_URL =
  "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";

describe("E2E: fetch URL content", () => {
  // /tools shows signed-out visitors a sign-in hub, so every test signs in.
  const e2e = useE2E("vibe/agent/fetch-url-content");

  e2e.it(
    "keeps the form open with guidance when an app API URL is refused",
    async ({ loginAs, open, page }) => {
      const locale = "en-US";
      const { t } = scopedTranslation.scopedT(locale);
      const path = "/api/en-US/vibe/agent/example/items/fixture/list";
      const url = new URL(path, "https://example.test").href;
      const refusal = await FetchUrlContentRepository.fetchUrl(
        new URL(path, coreEnv.NEXT_PUBLIC_APP_URL).href,
        undefined,
        createEndpointLogger(false, locale),
        t,
        rootlessToolExecutionContext(),
      );
      if (refusal.success) {
        expect.unreachable("The app API URL must be refused");
      }

      await loginAs(await resolveTestAdminUser());
      const form = await open(endpoint);
      await page.route(
        (address) => address.pathname.endsWith("/vibe/agent/fetch-url-content"),
        (route) =>
          route.fulfill({ json: refusal, status: refusal.errorType.errorCode }),
      );
      await form.fill({ url });
      await form.submitButton.click();
      await page.getByText(refusal.message, { exact: true }).waitFor();
      expect(await form.submitButton.isVisible()).toBe(true);
      expect(await form.root.locator("input").first().inputValue()).toBe(url);
    },
  );

  e2e.it(
    "renders a robots connection reset on the fetch form",
    async ({ loginAs, open, page }) => {
      const locale = "en-US";
      const url = new URL(crypto.randomUUID(), PAGE_URL).href;
      const { t } = scopedTranslation.scopedT(locale);
      const service = FetchUrlContentRepository.getFetchUrlService();
      const fetchPage = service.fetchUrl.bind(service);
      const transport: typeof fetch = Object.assign(
        async () =>
          Promise.reject(Object.assign(new Error("Fixture reset"), { code: "ECONNRESET" })),
        { preconnect: fetch.preconnect },
      );
      const priorMode = coreEnv.NEXT_PUBLIC_VIBE_MODE;
      const fetchWithFixture = vi.spyOn(service, "fetchUrl").mockImplementation(
        (url) => fetchPage(url, transport),
      );
      coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.AGENT;
      const response = await FetchUrlContentRepository.fetchUrl(
        url,
        undefined,
        createEndpointLogger(false, locale),
        t,
        rootlessToolExecutionContext(),
        undefined,
        locale,
      ).finally(() => {
        coreEnv.NEXT_PUBLIC_VIBE_MODE = priorMode;
        fetchWithFixture.mockRestore();
      });
      expect(response).toMatchObject({ success: true, isErrorResponse: true });

      await loginAs(await resolveTestAdminUser());
      const form = await open(endpoint);
      await page.route(
        (address) => address.pathname.endsWith("/vibe/agent/fetch-url-content"),
        (route) => route.fulfill({ json: response }),
      );
      await form.fill({ url });
      await form.submitButton.click();
      await page
        .getByText(t("get.errors.robotsConnectionReset"))
        .waitFor({ state: "visible", timeout: 8000 });
    },
  );

  e2e.it(
    "renders the hosted fetch refusal as a clickable self-hosting link",
    async ({ loginAs, open, page }) => {
      const locale = "en-US";
      const { t } = scopedTranslation.scopedT(locale);
      const url = "https://admin.example.test/";
      const priorMode = coreEnv.NEXT_PUBLIC_VIBE_MODE;
      coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.CLOUD;
      const response = await FetchUrlContentRepository.fetchUrl(
        url,
        undefined,
        createEndpointLogger(false, locale),
        t,
        rootlessToolExecutionContext(),
        undefined,
        locale,
      ).finally(() => {
        coreEnv.NEXT_PUBLIC_VIBE_MODE = priorMode;
      });
      expect(response).toMatchObject({ success: true, isErrorResponse: true });

      await loginAs(await resolveTestAdminUser());
      const form = await open(endpoint);
      await page.route((address) => address.pathname.endsWith("/vibe/agent/fetch-url-content"), (route) =>
        route.fulfill({ json: response }),
      );
      await form.fill({ url });
      await form.submitButton.click();
      const link = page.getByRole("link", { name: "your self-hosted instance" });
      await link.waitFor({ timeout: 8000 });
      expect(await link.getAttribute("href")).toBe(selfHostPageUrl(locale));
    },
  );

  e2e.it(
    "fetches a page and renders it as markdown",
    async ({ loginAs, open, page, cleanup }) => {
      // A fetch costs credits: spend from a throwaway account, never the admin's.
      const buyer = await createE2ECreditUser("fetch-url-content", 10);
      cleanup(buyer.remove);
      await loginAs(buyer.user);
      const form = await open(endpoint);
      await form.fill({ url: PAGE_URL });

      const result = await form.submit();
      expect(result.sent).toBe(true);
      if (!result.sent) return;
      expect(result.response.success, JSON.stringify(result.response)).toBe(
        true,
      );
      if (!result.response.success) return;
      expect(result.response.data.content).toContain("Example Domain");
      await page
        .getByText("Example Domain")
        .first()
        .waitFor({ state: "visible" });
    },
  );

  e2e.it(
    "reads a public PDF and shows its extracted text",
    async ({ loginAs, open, page, cleanup }) => {
      const buyer = await createE2ECreditUser("fetch-url-pdf", 10);
      cleanup(buyer.remove);
      await loginAs(buyer.user);
      const form = await open(endpoint);
      await form.fill({ url: PDF_URL });

      const result = await form.submit();
      expect(result.sent).toBe(true);
      if (!result.sent || !result.response.success) {
        expect.unreachable("The PDF request must succeed");
        return;
      }
      expect(result.response.data.content).toContain("Dummy PDF file");
      await page
        .getByText("Dummy PDF file", { exact: false })
        .first()
        .waitFor({ state: "visible" });
    },
  );

  e2e.it(
    "blocks a malformed URL client-side without fetching",
    async ({ loginAs, open }) => {
      await loginAs(await resolveTestAdminUser());
      const form = await open(endpoint);
      await form.fill({ url: "not a url" });

      const result = await form.submit();
      expect(result.sent).toBe(false);
      if (result.sent) return;
      expect(Object.keys(result.fieldErrors)).toEqual(["url"]);
    },
  );
});
