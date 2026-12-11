/**
 * E2E: fetch URL content tool page (Scrappey → markdown).
 * The Scrappey call records on the first run and replays after
 * (src/generated/ai-fixtures/http-cache/e2e-vibe-agent-fetch-url-content--*).
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

import { createE2ECreditUser } from "../ai-stream/testing/e2e-credit-user";
import fetchUrlEndpoints from "./definition";

const endpoint = fetchUrlEndpoints.GET;
/** Tiny, stable page — the cheapest possible scrape. */
const PAGE_URL = "https://example.com/";

describe("E2E: fetch URL content", () => {
  // /tools shows signed-out visitors a sign-in hub, so every test signs in.
  const e2e = useE2E("vibe/agent/fetch-url-content", { fixtures: true });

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
