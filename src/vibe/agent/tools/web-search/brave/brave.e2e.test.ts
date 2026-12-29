/**
 * E2E: Brave search tool page.
 * The Brave API call records on the first run and replays after
 * (src/generated/ai-fixtures/http-cache/e2e-vibe-agent-web-search-brave--*).
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

import { createE2ECreditUser } from "../../../ai-stream/testing/e2e-credit-user";
import braveEndpoints from "./definition";

const endpoint = braveEndpoints.GET;
const QUERY = "bun runtime";

describe("E2E: Brave search", () => {
  // /tools shows signed-out visitors a sign-in hub, so every test signs in.
  const e2e = useE2E("vibe/agent/web-search/brave", { fixtures: true });

  e2e.it("searches Brave and renders the results", async ({ open, page, loginAs, cleanup }) => {
    // A search costs credits: spend from a throwaway account, never the admin's.
    const buyer = await createE2ECreditUser("brave-search", 10);
    cleanup(buyer.remove);
    await loginAs(buyer.user);
    const form = await open(endpoint);
    // Cheapest call: a single result. The search bar is a SEARCH_BAR widget
    // (no field driver) — type into it like a user.
    await form.field("query").locator("input").fill(QUERY);
    await form.fill({ maxResults: 1 });

    const result = await form.submit();
    expect(result.sent).toBe(true);
    if (!result.sent) return;
    expect(result.requestBody).toMatchObject({ query: QUERY });
    expect(result.response.success, JSON.stringify(result.response)).toBe(
      true,
    );
    if (!result.response.success) return;
    const first = result.response.data.results[0];
    expect(first).toBeDefined();
    if (!first) return;
    await page
      .getByText(first.title, { exact: true })
      .first()
      .waitFor({ state: "visible" });
  });

  e2e.it(
    "blocks an empty query client-side without searching",
    async ({ open, loginAs }) => {
      await loginAs(await resolveTestAdminUser());
      const form = await open(endpoint);

      const result = await form.submit();
      expect(result.sent).toBe(false);
      if (result.sent) return;
      expect(Object.keys(result.fieldErrors)).toEqual(["query"]);
    },
  );
});
