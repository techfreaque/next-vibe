/**
 * E2E: lead engagement tracking.
 *  - The explicit /tools form records a chosen engagement type.
 *  - GET (track-click): the server records the click of an email link on /track
 *    and redirects; the /tools form runs the same query.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { eq } from "drizzle-orm";
import { leadEngagements, leads } from "next-vibe/identity/lead/db";
import {
  EngagementTypes,
  LeadSource,
  LeadStatus,
} from "next-vibe/identity/lead/enum";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

import { db } from "../../vibe/database";
import { LIFECYCLE_UTM_SOURCE } from "../lifecycle/utm";
import trackingEndpoints from "./definition";
import { scopedTranslation } from "./i18n";
import { signRedirectUrl } from "./redirect-signature";

async function removeEngagement(id: string): Promise<void> {
  await db.delete(leadEngagements).where(eq(leadEngagements.id, id));
}

describe("E2E: lead engagement tracking", () => {
  const e2e = useE2E("leads/tracking");

  e2e.it(
    "passes an invitation code to signup without embedding it in a cookie",
    async ({ goto, page }) => {
      await goto("/track?ref=example-code&url=%2Fstory%2Fnewsletter");
      await page.waitForURL(/\/user\/signup\?/);
      const url = new URL(page.url());
      expect(url.searchParams.get("ref")).toBe("example-code");
      expect(url.searchParams.get("callbackUrl")).toBe("/story/newsletter");
      await page
        .locator('input[name="referralCode"][value="example-code"]')
        .waitFor();
      const cookies = await page.context().cookies();
      expect(cookies.some((cookie) => cookie.value.includes("example-code"))).toBe(false);
    },
  );

  e2e.it(
    "records an engagement picked in the form",
    async ({ open, page, cleanup, loginAs }) => {
      await loginAs(await resolveTestAdminUser());
      const form = await open(trackingEndpoints.POST);

      // oxlint-disable-next-line unicorn/no-array-fill-with-reference-type -- EndpointForm fills controls from a structured value.
      await form.fill({ engagementType: EngagementTypes.FORM_SUBMIT });
      const result = await form.submit();
      expect(result.sent).toBe(true);
      if (!result.sent) {
        return;
      }
      expect(result.response.success, JSON.stringify(result.response)).toBe(
        true,
      );
      if (!result.response.success) {
        return;
      }
      const { id } = result.response.data;
      cleanup(() => removeEngagement(id));

      // The widget swaps the form for the recorded engagement
      const { t } = scopedTranslation.scopedT(E2E_LOCALE);
      await page
        .getByText(t("widget.post.successTitle"), { exact: true })
        .waitFor();
    },
  );

  e2e.it(
    "blocks a submit without an engagement type",
    async ({ open, loginAs }) => {
      await loginAs(await resolveTestAdminUser());
      const form = await open(trackingEndpoints.POST);
      const result = await form.submit();
      expect(result.sent).toBe(false);
      if (result.sent) {
        return;
      }
      expect(Object.keys(result.fieldErrors)).toContain("engagementType");
    },
  );

  e2e.it(
    "an email link landing on /track records the click and redirects",
    async ({ baseUrl, page, cleanup }) => {
      const destination = "/en-GLOBAL/story/newsletter";
      const [lead] = await db
        .insert(leads)
        .values({
          businessName: "",
          country: "GLOBAL",
          language: "en",
          source: LeadSource.EMAIL_CAMPAIGN,
          status: LeadStatus.WEBSITE_USER,
        })
        .returning({ id: leads.id });
      cleanup(async () => {
        await db.delete(leads).where(eq(leads.id, lead.id));
      });
      await page.goto(
        `${baseUrl}/${E2E_LOCALE}/track?leadId=${lead.id}&url=${encodeURIComponent(`${destination}?utm_source=${LIFECYCLE_UTM_SOURCE}&utm_campaign=e2e-click`)}`,
      );
      await page.waitForURL((url) => url.pathname === destination);
      const engagements = await db
        .select({ type: leadEngagements.engagementType })
        .from(leadEngagements)
        .where(eq(leadEngagements.leadId, lead.id));
      expect(engagements.map(({ type }) => type)).toContain(
        EngagementTypes.EMAIL_CLICK,
      );
    },
  );

  e2e.it(
    "never forwards to an unsigned external URL (open redirect)",
    async ({ baseUrl, page }) => {
      let left = false;
      await page.route("https://evil.example.com/**", async (route) => {
        left = true;
        await route.abort();
      });
      await page.goto(
        `${baseUrl}/${E2E_LOCALE}/track?url=${encodeURIComponent("https://evil.example.com/phish")}`,
      );
      await page.waitForURL((url) => !url.pathname.endsWith("/track"));
      expect(new URL(page.url()).origin).toBe(new URL(baseUrl).origin);
      expect(left).toBe(false);
    },
  );

  e2e.it(
    "forwards to an external URL our own link signed",
    async ({ baseUrl, page }) => {
      const destination = "https://example.com/partner";
      // Don't leave the sandbox: the redirect itself is what's asserted. The
      // server sends it, and a page route never sees the second hop of one.
      const answer = await page.request.get(
        `${baseUrl}/${E2E_LOCALE}/track?url=${encodeURIComponent(destination)}&sig=${signRedirectUrl(destination)}`,
        { maxRedirects: 0, headers: { accept: "text/html" } },
      );
      expect(answer.status()).toBeGreaterThanOrEqual(300);
      expect(answer.status()).toBeLessThan(400);
      expect(answer.headers()["location"]).toBe(destination);
    },
  );

  e2e.it("runs a click-tracking query from the form", async ({ open, loginAs }) => {
    await loginAs(await resolveTestAdminUser());
    const form = await open(trackingEndpoints.GET);
    // The query runs once on mount with its defaults; the form query comes next
    await form.firstCall();
    const destination = "/en-GLOBAL/story";
    // oxlint-disable-next-line unicorn/no-array-fill-with-reference-type -- EndpointForm fills controls from a structured value.
    await form.fill({ url: destination });
    const result = await form.submit();
    expect(result.sent).toBe(true);
    if (!result.sent) {
      return;
    }
    expect(result.response.success, JSON.stringify(result.response)).toBe(true);
    if (!result.response.success) {
      return;
    }
    expect(result.response.data.redirectUrl).toBe(destination);
    expect(result.response.data.engagementRecorded).toBe(false);
  });
});
