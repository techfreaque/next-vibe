/**
 * E2E: single skill GET — the public skill landing page (/skill/<id>) and the
 * skill-get tool page.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

import skillEndpoints from "./definition";

const endpoint = skillEndpoints.GET;
/** Built-in skill — always seeded, never deleted. */
const BUILT_IN_SKILL_ID = "coder";

describe("E2E: skill detail", () => {
  const e2e = useE2E("agent/skills/[id]");

  e2e.it(
    "the skill-get tool page loads a built-in skill by id",
    async ({ open, loginAs }) => {
      await loginAs(await resolveTestAdminUser());
      // The landing page SSR-seeds the query cache (no browser GET), so the
      // network contract is exercised through the tool page.
      const view = await open(endpoint, {
        query: { id: BUILT_IN_SKILL_ID },
      });
      const call = await view.firstCall();
      expect(call.response.success, JSON.stringify(call.response)).toBe(true);
      if (!call.response.success) return;
      expect(call.response.data.name).toBeTruthy();
      expect(call.response.data.variants?.length ?? 0).toBeGreaterThan(0);

      // The prompt is not in the page's files: it comes with this answer, and
      // the details show it when they are opened.
      const prompt = call.response.data.systemPrompt ?? "";
      expect(prompt.length).toBeGreaterThan(100);
      const firstLine = prompt.split("\n")[0].slice(0, 60);
      await view.page.getByText("System Prompt").first().click();
      await view.page.getByText(firstLine).first().waitFor();
    },
  );

  e2e.it(
    "the edit form of a built-in skill holds its prompt",
    async ({ open, loginAs }) => {
      await loginAs(await resolveTestAdminUser());
      const view = await open(skillEndpoints.PATCH, {
        query: { id: BUILT_IN_SKILL_ID },
      });
      await view.page.waitForFunction(() => {
        const field = document.querySelector<HTMLTextAreaElement>(
          'textarea[name="systemPrompt"]',
        );
        return (field?.value.length ?? 0) > 100;
      });
    },
  );

  e2e.it(
    "the landing page for an unknown skill is a not-found page",
    async ({ page, baseUrl }) => {
      // The server looks the skill up while it renders, the browser asks nothing.
      const response = await page.goto(
        `${baseUrl}/${E2E_LOCALE}/skill/e2e-no-such-skill`,
      );
      expect(response?.status()).toBe(404);
      const known = await page.goto(
        `${baseUrl}/${E2E_LOCALE}/skill/${BUILT_IN_SKILL_ID}`,
      );
      expect(known?.status()).toBe(200);
    },
  );
});
