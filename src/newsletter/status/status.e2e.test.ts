/**
 * E2E: the newsletter page knows the signed-in person's own subscription and
 * never asks the server about an address somebody types.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { eq } from "drizzle-orm";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { visitorRequest } from "next-vibe/tooling/testing/e2e/visitor-request";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

import { db } from "../../vibe/database";
import { newsletterSubscriptions } from "../db";
import { NewsletterSubscriptionStatus } from "../enum";
import subscribeEndpoints from "../subscribe/definition";
import statusEndpoints from "./definition";

const PAGE = "/story/newsletter";

describe("E2E: newsletter status", () => {
  const e2e = useE2E("newsletter/status");

  e2e.it("answers a signed-in person with their own subscription", async ({ page, goto, baseUrl, loginAs }) => {
    await loginAs(await resolveTestAdminUser());
    await goto(PAGE);
    const email = await page.locator("#newsletter-email-page").inputValue();
    expect(email).toContain("@");
    const { status, body } = await visitorRequest(page, baseUrl, statusEndpoints.GET, {}, PAGE);
    expect(status).toBe(200);
    expect(body).toMatchObject({ success: true, data: { subscriptionEmail: email } });
  });

  for (const locale of ["en-GLOBAL", "de-DE"] as const) {
    e2e.it(`a guest's address stays out of every request address (${locale})`, async ({ page, goto, capture, uniqueEmail, cleanup }) => {
      const email = uniqueEmail("nl-page");
      cleanup(async () => {
        await db
          .delete(newsletterSubscriptions)
          .where(eq(newsletterSubscriptions.email, email));
      });
      const addresses: string[] = [];
      page.on("request", (request) => addresses.push(decodeURIComponent(request.url())));
      await goto(PAGE, locale);
      const form = page.locator("form[data-hydrated]").filter({
        has: page.locator("#newsletter-email-page"),
      });
      await form.waitFor();
      await form.locator("#newsletter-email-page").pressSequentially(email);
      const call = await capture(subscribeEndpoints.POST, () =>
        form.locator('button[type="submit"]').click(),
      );
      expect(call.requestBody).toMatchObject({ email });
      expect(call.response.success, JSON.stringify(call.response)).toBe(true);
      // The person just subscribed: the form says where the link went.
      await form.getByTestId("newsletter-pending").waitFor();
      expect(addresses.length).toBeGreaterThan(0);
      expect(addresses.filter((address) => address.includes(email))).toEqual([]);
      const [row] = await db
        .select({ status: newsletterSubscriptions.status })
        .from(newsletterSubscriptions)
        .where(eq(newsletterSubscriptions.email, email));
      expect(row?.status).toBe(NewsletterSubscriptionStatus.SUBSCRIBED);
    });
  }
});
