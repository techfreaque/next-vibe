/**
 * E2E: newsletter double opt-in page /story/newsletter/confirm/[token] — the
 * welcome email's link lands here with the token seeded; one click confirms and
 * the page shows the current credit outcome for this visitor.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { eq, inArray, or } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { users } from "next-vibe/identity/user/db";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";

import { freePoolClaims } from "@/credits/anti-farming/db";
import {
  FREE_CREDIT_ALLOWANCE,
  FREE_CREDIT_MAX_TOTAL,
  FREE_CREDIT_SIGNED_IN_TOTAL,
} from "@/products/constants";

import { db } from "../../vibe/database";
import { newsletterSubscriptions } from "../db";
import { NewsletterCreditBonus, NewsletterSubscriptionStatus } from "../enum";
import subscribeEndpoints from "../subscribe/definition";
import confirmEndpoints from "./definition";
import { scopedTranslation } from "./i18n";

const endpoint = confirmEndpoints.POST;
const { t } = scopedTranslation.scopedT("en-GLOBAL");

async function subscribeAndGetToken(email: string): Promise<string | null> {
  const result = await sendTestRequest({
    endpoint: subscribeEndpoints.POST,
    data: { email },
    toolExecutionContext: undefined,
  });
  expect(result.success, JSON.stringify(result)).toBe(true);
  const [row] = await db
    .select({ token: newsletterSubscriptions.confirmationToken })
    .from(newsletterSubscriptions)
    .where(eq(newsletterSubscriptions.email, email))
    .limit(1);
  return row?.token ?? null;
}

async function confirmedAtOf(email: string): Promise<Date | null> {
  const [row] = await db
    .select({ confirmedAt: newsletterSubscriptions.confirmedAt })
    .from(newsletterSubscriptions)
    .where(eq(newsletterSubscriptions.email, email))
    .limit(1);
  return row?.confirmedAt ?? null;
}

async function removeSubscription(email: string): Promise<void> {
  await db
    .delete(newsletterSubscriptions)
    .where(eq(newsletterSubscriptions.email, email));
}

describe("E2E: newsletter confirm", () => {
  const e2e = useE2E("newsletter/confirm");

  e2e.it(
    "the email link confirms in one click and explains guest eligibility",
    async ({ open, page, uniqueEmail, cleanup }) => {
      const email = uniqueEmail("nl-confirm");
      cleanup(() => removeSubscription(email));
      const token = await subscribeAndGetToken(email);
      expect(token).toBeTruthy();
      if (!token) return;

      // SSR paints the button before React owns it - wait for the hydrated form
      const confirmButton = page
        .locator("[data-hydrated]")
        .getByRole("button", { name: t("widget.confirmButton") });
      const form = await open(endpoint, {
        path: `/story/newsletter/confirm/${encodeURIComponent(token)}`,
        ready: async () => {
          await confirmButton.waitFor({ state: "visible" });
        },
      });
      // Landing does not confirm by itself - mail scanners must not unlock it
      expect(await confirmedAtOf(email)).toBeNull();

      const result = await form.submit({ assertRequestBody: false });
      expect(result.sent).toBe(true);
      if (!result.sent) return;
      expect(result.requestBody).toMatchObject({ token });
      expect(result.response.success, JSON.stringify(result.response)).toBe(
        true,
      );

      await page
        .getByText(t("widget.confirmedTitle"))
        .waitFor({ state: "visible" });
      await page.getByText(t("widget.bonusGuest")).waitFor();
      expect(await confirmedAtOf(email)).not.toBeNull();
    },
  );

  e2e.it(
    "a dead link shows the error instead of a fake success",
    async ({ open, page }) => {
      const form = await open(endpoint, {
        path: "/story/newsletter/confirm/no-such-token-000000000000",
        ready: async () => {
          await page
            .locator("[data-hydrated]")
            .getByRole("button", { name: t("widget.confirmButton") })
            .waitFor({ state: "visible" });
        },
      });
      const result = await form.submit({ assertRequestBody: false });
      expect(result.sent).toBe(true);
      if (!result.sent) return;
      expect(result.response.success).toBe(false);
      // The form alert explains the dead link; the success view never renders
      await form.alert.waitFor({ state: "visible" });
      expect(await form.alert.innerText()).toContain(
        t("post.errors.notFound.description"),
      );
      expect(await page.getByText(t("widget.confirmedTitle")).count()).toBe(0);
    },
  );
  for (const locale of ["en-US", "de-DE"] as const) {
    for (const width of [390, 1440]) {
      e2e.it(
        `renders guest, applied, unavailable and used receipts at ${locale} / ${width}px`,
        async (fixtures) => {
          const {
            page,
            context,
            uniqueEmail,
            cleanup,
            loginAs,
            gotoReady,
            capture,
          } = fixtures;
          const { t: translate } = scopedTranslation.scopedT(locale);
          await page.setViewportSize({ width, height: 900 });

          const createSubscription = async (
            email: string,
            userId?: string,
          ): Promise<string> => {
            const token = randomBytes(24).toString("base64url");
            cleanup(() => removeSubscription(email));
            await db.insert(newsletterSubscriptions).values({
              email,
              userId,
              confirmationToken: token,
              status: NewsletterSubscriptionStatus.SUBSCRIBED,
            });
            return token;
          };

          const confirm = async (token: string) => {
            const button = page.locator("[data-hydrated]").getByRole("button", {
              name: translate("widget.confirmButton"),
            });
            await gotoReady(
              `/story/newsletter/confirm/${token}`,
              async () => button.waitFor({ state: "visible" }),
              locale,
            );
            const result = await capture(endpoint, async () => button.click());
            expect(
              result.response.success,
              JSON.stringify(result.response),
            ).toBe(true);
            await page
              .getByRole("heading", {
                name: translate("widget.confirmedTitle"),
              })
              .waitFor();
            expect(
              await page.evaluate(() => document.documentElement.scrollWidth),
            ).toBeLessThanOrEqual(width);
            return result.response;
          };

          const proofDir = process.env["BONUS_TRUTH_PROOF_DIR"];
          const proof = async (state: string): Promise<void> => {
            if (proofDir) {
              await page.screenshot({
                path: `${proofDir}/${locale}-${width}-${state}.png`,
              });
            }
          };
          const guestToken = await createSubscription(uniqueEmail("guest"));
          const guest = await confirm(guestToken);
          expect(guest.success && guest.data).toMatchObject({
            creditBonus: NewsletterCreditBonus.ACCOUNT_REQUIRED,
            bonusCredits: 0,
            balance: null,
          });
          await page.getByText(translate("widget.bonusGuest")).waitFor();
          await proof("guest");

          const net = `100.${200 + Math.floor(Math.random() * 2)}.${Math.floor(Math.random() * 250)}`;
          const subnet = `${net}.0/24`;
          cleanup(async () => {
            await db
              .delete(freePoolClaims)
              .where(eq(freePoolClaims.subnet, subnet));
          });

          const account = async (tag: string, lastOctet: number) => {
            const result = await createTestUser(uniqueEmail(tag));
            expect(result.success, JSON.stringify(result)).toBe(true);
            if (!result.success) {
              return null;
            }
            const { user, email } = result.data;
            cleanup(() => deleteTestUser(user.id));
            cleanup(async () => {
              await db
                .delete(freePoolClaims)
                .where(eq(freePoolClaims.poolKey, `user:${user.id}`));
            });
            await db
              .update(users)
              .set({ emailVerified: true })
              .where(eq(users.id, user.id));
            const links = await db
              .select({ id: userLeadLinks.leadId })
              .from(userLeadLinks)
              .where(eq(userLeadLinks.userId, user.id));
            await db
              .update(leads)
              .set({
                ipAddress: `${net}.${lastOctet}`,
                userAgent: `newsletter-receipt-${tag}-${crypto.randomUUID()}`,
              })
              .where(
                or(
                  eq(leads.id, user.leadId),
                  inArray(
                    leads.id,
                    links.map((link) => link.id),
                  ),
                ),
              );
            return { user, token: await createSubscription(email, user.id) };
          };

          const first = await account("applied", 10);
          if (!first) {
            return;
          }
          await loginAs(first.user);
          const applied = await confirm(first.token);
          expect(applied.success && applied.data).toMatchObject({
            alreadyConfirmed: false,
            creditBonus: NewsletterCreditBonus.ACTIVE,
            bonusCredits: FREE_CREDIT_ALLOWANCE.newsletterBonus,
            balance: FREE_CREDIT_MAX_TOTAL,
          });
          await page
            .getByText(
              translate("widget.bonusActive", {
                bonusCredits: FREE_CREDIT_ALLOWANCE.newsletterBonus,
              }),
              { exact: false },
            )
            .waitFor();
          await proof("applied");

          const used = await confirm(first.token);
          expect(used.success && used.data).toMatchObject({
            alreadyConfirmed: true,
            creditBonus: NewsletterCreditBonus.ACTIVE,
            balance: FREE_CREDIT_MAX_TOTAL,
          });
          await page
            .getByText(translate("widget.confirmedDescription"))
            .waitFor();
          await proof("used");

          const second = await account("unavailable", 20);
          if (!second) {
            return;
          }
          await context.clearCookies();
          await loginAs(second.user);
          const unavailable = await confirm(second.token);
          expect(unavailable.success && unavailable.data).toMatchObject({
            creditBonus: NewsletterCreditBonus.UNAVAILABLE,
            bonusCredits: 0,
            balance: FREE_CREDIT_SIGNED_IN_TOTAL,
          });
          await page
            .getByText(translate("widget.bonusUnavailable"), { exact: false })
            .waitFor();
          await proof("unavailable");
        },
      );
    }
  }
});
