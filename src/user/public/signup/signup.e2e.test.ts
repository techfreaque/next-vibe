/**
 * E2E: signup page — real browser against the running server.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { readFile } from "node:fs/promises";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { identityEnv } from "next-vibe/identity/env";
import { UserDetailLevel } from "next-vibe/identity/user/enum";
import { UserRepository } from "next-vibe/identity/user/repository";
import { createEndpointLogger } from "next-vibe/logger/server";
import { E2E_HYDRATION_TIMEOUT_MS } from "next-vibe/tooling/testing/e2e/config";
import { submitAndConfirmSignup } from "next-vibe/tooling/testing/e2e/signup";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { describe, expect } from "vitest";

import userDeleteDefinitions from "@/users/user/[id]/definition";

import { parseDeliveryReport } from "./bounces/delivery-report";
import signupEndpoints from "./definition";
import { scopedTranslation } from "./i18n";

const endpoint = signupEndpoints.POST;
const SIGNUP_PAGE = "/user/signup";
const PASSWORD = "E2eSecurePass123";

/** Delete the account a test created, if it exists. */
async function deleteUserByEmail(email: string): Promise<void> {
  const logger = createEndpointLogger(false, defaultLocale);
  const found = await UserRepository.getUserByEmail(
    email,
    UserDetailLevel.STANDARD,
    defaultLocale,
    logger,
  );
  if (!found.success || !found.data) {
    return;
  }
  await sendTestRequest({
    endpoint: userDeleteDefinitions.DELETE,
    urlPathParams: { id: found.data.id },
    user: await resolveTestAdminUser(),
    toolExecutionContext: undefined,
  });
}

describe("E2E: signup page", () => {
  const e2e = useE2E("user/public/signup");
  const { t } = scopedTranslation.scopedT(defaultLocale);

  e2e.it(
    "keeps signup text entered before hydration",
    async ({ baseUrl, page }) => {
      const { promise: scriptsReady, resolve: releaseScripts } =
        Promise.withResolvers<void>();
      const origin = new URL(baseUrl).origin;
      let heldScripts = 0;
      await page.route("**/*", async (route) => {
        const request = route.request();
        if (
          request.resourceType() === "script" &&
          new URL(request.url()).origin === origin
        ) {
          heldScripts++;
          await scriptsReady;
        }
        await route.fallback();
      });

      const name = page.locator('input[name="privateName"]:visible');
      const email = page.locator('input[name="email"]:visible');
      const password = page.locator('input[name="password"]:visible');
      const hydratedForm = page.locator("form[data-hydrated]:visible");
      try {
        await page.goto(`${baseUrl}/en-GLOBAL${SIGNUP_PAGE}`, {
          waitUntil: "commit",
        });
        await name.pressSequentially("Early Name");
        await password.pressSequentially(PASSWORD);
        // Model a browser filling the address without a keyboard event.
        await email.evaluate((element) => {
          if (element instanceof HTMLInputElement) {
            element.value = "early@example.test";
          }
        });
        expect(heldScripts).toBeGreaterThan(0);
        expect(await hydratedForm.count()).toBe(0);
      } finally {
        releaseScripts();
      }

      await hydratedForm.waitFor();
      expect(await name.inputValue()).toBe("Early Name");
      expect(await email.inputValue()).toBe("early@example.test");
      expect(await password.inputValue()).toBe(PASSWORD);

      await name.press("End");
      await name.pressSequentially(" Updated");
      await name.press("Tab");
      expect(await name.inputValue()).toBe("Early Name Updated");
      expect(await email.inputValue()).toBe("early@example.test");
      expect(await password.inputValue()).toBe(PASSWORD);
    },
  );

  e2e.it(
    "offers to restart when a confirmation link has no token",
    async ({ goto, page }) => {
      let confirmationRequests = 0;
      await page.route(
        (url) => url.pathname.endsWith("/user/public/signup"),
        async (route) => {
          if (route.request().method() !== "PATCH") {
            return route.fallback();
          }
          confirmationRequests++;
          await route.abort();
        },
      );
      await goto(`${SIGNUP_PAGE}?confirm=1`);
      await page
        .getByRole("alert")
        .filter({ hasText: t("confirmation.expired") })
        .waitFor();
      const restart = page.getByRole("link", { name: t("confirmation.retry") });
      await restart.waitFor();
      expect(await restart.getAttribute("href")).toBe(
        `/${defaultLocale}${SIGNUP_PAGE}`,
      );
      expect(confirmationRequests).toBe(0);
    },
  );

  e2e.it(
    "keeps confirmation disabled after the last guess until a new code is sent",
    async ({ goto, page }) => {
      const email = "exhausted-signup@example.test";
      let exhausted = false;
      let codeAttempts = 0;
      let resends = 0;
      await page.route(
        (url) => url.pathname.endsWith("/user/public/signup"),
        async (route) => {
          if (route.request().method() !== "PATCH") {
            return route.fallback();
          }
          const parsed = signupEndpoints.PATCH.requestSchema.safeParse(
            route.request().postDataJSON(),
          );
          if (parsed.data?.code) {
            codeAttempts++;
            exhausted = true;
            return route.fulfill({
              status: 401,
              json: {
                success: false,
                message: t("confirmation.invalid"),
                errorType: ErrorResponseTypes.INVALID_TOKEN_ERROR,
              },
            });
          }
          if (parsed.data?.resend) {
            resends++;
            exhausted = false;
          }
          return route.fulfill({
            json: {
              success: true,
              data: {
                address: email,
                codeExhausted: exhausted,
                message: t("confirmation.sent", { email }),
              },
            },
          });
        },
      );
      await goto(`${SIGNUP_PAGE}?pending=${crypto.randomUUID()}`);
      await page.getByText(t("confirmation.sent", { email })).waitFor();
      const code = page.getByLabel(t("confirmation.code"), { exact: true });
      const confirm = page.getByRole("button", { name: t("confirmation.confirm") });
      await code.fill("123456");
      await confirm.click();
      await code.and(page.locator(":disabled")).waitFor();
      expect(await confirm.isDisabled()).toBe(true);
      expect(codeAttempts).toBe(1);
      await page.getByRole("button", { name: t("confirmation.resend") }).click();
      await code.and(page.locator(":enabled")).waitFor();
      expect(resends).toBe(1);
      expect(await code.inputValue()).toBe("");
      await code.fill("654321");
      expect(await confirm.isEnabled()).toBe(true);
    },
  );

  e2e.it(
    "shows an Office 365 bounce after polling and focuses the address action",
    async ({ goto, page }) => {
      const report = await parseDeliveryReport(
        await readFile(
          new URL("./bounces/fixtures/office365-policy.eml", import.meta.url),
        ),
      );
      const failure = report?.failures[0];
      if (!failure) {
        return expect.fail(
          "Expected a failed recipient in the Office 365 sample",
        );
      }
      let bounced = false;
      await page.clock.install();
      await page.route(
        (url) => url.pathname.endsWith("/user/public/signup"),
        async (route) => {
          if (route.request().method() !== "PATCH") {
            return route.fallback();
          }
          await route.fulfill({
            json: {
              success: true,
              data: {
                address: failure.recipient,
                bounced,
                message: t(bounced ? failure.reason : "confirmation.sent", {
                  email: failure.recipient,
                }),
              },
            },
          });
        },
      );
      await goto(`${SIGNUP_PAGE}?pending=59326fcc-8877-49ee-85cb-63b4195d35b0`);
      await page
        .getByText(t("confirmation.sent", { email: failure.recipient }))
        .waitFor();
      bounced = true;
      await page.clock.fastForward(15_000);
      const alert = page
        .getByRole("alert")
        .filter({ hasText: t("confirmation.bouncePolicy") });
      await alert.waitFor();
      expect(
        await page
          .getByRole("button", { name: t("confirmation.resend") })
          .count(),
      ).toBe(0);
      const changeAddress = page.getByRole("button", {
        name: t("confirmation.changeAddress"),
      });
      await changeAddress.and(page.locator(":focus")).waitFor();
      await changeAddress.click();
      await page.getByLabel(t("confirmation.email"), { exact: true }).waitFor();
    },
  );

  e2e.it(
    "refreshes pending confirmation when another tab finishes signup",
    async ({ context, goto, page }) => {
      const address = "confirmation-fixture@example.com";
      let confirmed = false;
      const pendingId = crypto.randomUUID();
      await page.clock.install();
      await page.route(
        (url) => url.pathname.endsWith("/user/public/signup"),
        async (route) => {
          if (route.request().method() !== "PATCH") {
            return route.fallback();
          }
          await route.fulfill({
            json: {
              success: true,
              data: confirmed
                ? {
                    address: "",
                    alreadyConfirmed: true,
                    message: t("confirmation.alreadyConfirmed"),
                  }
                : {
                    address,
                    message: t("confirmation.sent", { email: address }),
                  },
            },
          });
        },
      );
      await goto(`${SIGNUP_PAGE}?pending=${pendingId}`);
      await page
        .getByText(t("confirmation.sent", { email: address }))
        .waitFor();
      confirmed = true;
      const sender = await context.newPage();
      try {
        const origin = new URL(page.url()).origin;
        await sender.goto(`${origin}/robots.txt`);
        await sender.evaluate(() => {
          const channel = new BroadcastChannel("vibe-auth");
          channel.postMessage({
            type: "auth-changed",
            kind: "signup",
            tabId: "other-signup-tab",
            at: Date.now(),
          });
          channel.close();
        });
        await page
          .getByText(t("confirmation.alreadyConfirmed"))
          .waitFor({ timeout: 8_000 });
        expect(
          await page
            .getByRole("button", { name: t("confirmation.resend") })
            .count(),
        ).toBe(0);
      } finally {
        await sender.close();
      }
    },
  );

  e2e.it(
    "shows the newer challenge after a hidden tab loses the resend reply",
    async ({ gotoReady, page }) => {
      const address = "resend-fixture@example.com";
      const priorResendAt = Date.now() - 60_000;
      let resendCount = 0;
      let statusReads = 0;
      await page.route(
        (url) => url.pathname.endsWith("/user/public/signup"),
        async (route) => {
          if (route.request().method() !== "PATCH") {
            return route.fallback();
          }
          const parsed = signupEndpoints.PATCH.requestSchema.safeParse(
            route.request().postDataJSON(),
          );
          if (parsed.data?.resend) {
            resendCount++;
            await page.evaluate(() => {
              Object.defineProperty(document, "visibilityState", {
                configurable: true,
                value: "hidden",
              });
              document.dispatchEvent(new Event("visibilitychange"));
            });
            return route.abort("failed");
          }
          statusReads++;
          await route.fulfill({
            json: {
              success: true,
              data: {
                address,
                resendAt: resendCount ? Date.now() + 60_000 : priorResendAt,
                message: t("confirmation.sent", { email: address }),
              },
            },
          });
        },
      );
      const resend = page.getByRole("button", {
        name: t("confirmation.resend"),
      });
      await gotoReady(`${SIGNUP_PAGE}?pending=${crypto.randomUUID()}`, () =>
        resend.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS }),
      );
      const failed = page.waitForEvent("requestfailed", {
        predicate: (request) =>
          request.method() === "PATCH" &&
          request.url().includes("/user/public/signup"),
      });
      await resend.click();
      await failed;
      expect(statusReads).toBe(1);
      await page.evaluate(() => {
        Object.defineProperty(document, "visibilityState", {
          configurable: true,
          value: "visible",
        });
        document.dispatchEvent(new Event("visibilitychange"));
      });
      await resend.waitFor({ state: "hidden" });
      expect(await page.getByRole("alert").count()).toBe(0);
      expect(statusReads).toBe(2);
      expect(resendCount).toBe(1);
    },
  );

  // iPhones cancel what a page still asks for once it starts loading again
  // (prod ewcoFKdhwNHS5FCe 12-28: the first status check died in 2-39 ms).
  e2e.it(
    "shows the confirmation step without loading the page again and starts over with an empty form",
    async ({ open, page, uniqueEmail }) => {
      const pendingId = crypto.randomUUID();
      const email = uniqueEmail("signup-step");
      let gone = false;
      let statusChecks = 0;
      const form = await open(endpoint, { path: SIGNUP_PAGE });
      await page.route(
        (url) =>
          url.pathname.startsWith("/api/") &&
          url.pathname.endsWith("/user/public/signup"),
        async (route) => {
          if (route.request().method() === "POST") {
            return route.fulfill({
              json: {
                success: true,
                data: { pendingId, message: t("confirmation.sent", { email }) },
              },
            });
          }
          statusChecks++;
          await route.fulfill(
            gone
              ? {
                  status: 404,
                  json: {
                    success: false,
                    message: t("confirmation.expired"),
                    errorType: ErrorResponseTypes.NOT_FOUND,
                  },
                }
              : {
                  json: {
                    success: true,
                    data: {
                      address: email,
                      message: t("confirmation.sent", { email }),
                    },
                  },
                },
          );
        },
      );
      await form.fill({
        privateName: "E2E Signup",
        publicName: "E2ESignup",
        email,
        password: PASSWORD,
        confirmPassword: PASSWORD,
        subscribeToNewsletter: false,
        acceptTerms: true,
      });
      let pageLoads = 0;
      page.on("request", (request) => {
        if (
          request.isNavigationRequest() &&
          request.frame() === page.mainFrame()
        ) {
          pageLoads++;
        }
      });
      await form.submitButton.click();
      await page.getByLabel(t("confirmation.code"), { exact: true }).waitFor();
      while (statusChecks === 0) {
        await page.waitForTimeout(100);
      }
      expect(new URL(page.url()).searchParams.get("pending")).toBe(pendingId);
      expect(pageLoads).toBe(0);

      gone = true;
      await page.evaluate(() => {
        document.dispatchEvent(new Event("visibilitychange"));
      });
      await page.getByRole("link", { name: t("confirmation.retry") }).click();
      await form.submitButton.waitFor();
      expect(new URL(page.url()).searchParams.has("pending")).toBe(false);
    },
  );

  e2e.it(
    "creates an account and signs the user in",
    async ({ open, page, uniqueEmail, cleanup }) => {
      const email = uniqueEmail("signup");
      cleanup(() => deleteUserByEmail(email));

      const form = await open(endpoint, { path: SIGNUP_PAGE });
      await form.fill({
        privateName: "E2E Signup",
        publicName: "E2ESignup",
        email,
        password: PASSWORD,
        confirmPassword: PASSWORD,
        subscribeToNewsletter: false,
        acceptTerms: true,
      });

      await submitAndConfirmSignup(page, form.submitButton);
      const logger = createEndpointLogger(false, defaultLocale);
      const created = await UserRepository.getUserByEmail(
        email,
        UserDetailLevel.STANDARD,
        defaultLocale,
        logger,
      );
      expect(created.success && created.data?.privateName).toBe("E2E Signup");
      expect(created.success && created.data?.emailVerified).toBe(true);
    },
  );

  e2e.it(
    "refuses to continue until the terms are accepted",
    async ({ open, uniqueEmail }) => {
      const form = await open(endpoint, { path: SIGNUP_PAGE });
      await form.fill({
        privateName: "E2E Terms",
        publicName: "E2ETerms",
        email: uniqueEmail("terms"),
        password: PASSWORD,
        confirmPassword: PASSWORD,
        acceptTerms: false,
      });

      const result = await form.submit();
      expect(result.sent).toBe(false);
      if (result.sent) return;
      expect(Object.keys(result.fieldErrors)).toEqual(["acceptTerms"]);
    },
  );

  e2e.it(
    "tells the user when the passwords don't match",
    async ({ open, uniqueEmail }) => {
      const form = await open(endpoint, { path: SIGNUP_PAGE });
      await form.fill({
        privateName: "E2E Mismatch",
        publicName: "E2EMismatch",
        email: uniqueEmail("mismatch"),
        password: PASSWORD,
        confirmPassword: `${PASSWORD}-different`,
        acceptTerms: true,
      });

      const result = await form.submit();
      expect(result.sent).toBe(false);
      if (result.sent) return;
      expect(result.blockedBy).toBe("app");
      expect(result.fieldErrors).toEqual({
        confirmPassword: t("fields.confirmPassword.validation.mismatch"),
      });
    },
  );

  e2e.it("rejects an email that already has an account", async ({ open }) => {
    const form = await open(endpoint, { path: SIGNUP_PAGE });
    await form.fill({
      privateName: "E2E Duplicate",
      publicName: "E2EDuplicate",
      email: identityEnv.VIBE_ADMIN_USER_EMAIL,
      password: PASSWORD,
      confirmPassword: PASSWORD,
      acceptTerms: true,
    });

    const result = await form.submit();
    expect(result.sent).toBe(true);
    if (!result.sent) return;
    expect(result.response.success).toBe(false);
    await form.alert.waitFor({ state: "visible" });
  });
});
