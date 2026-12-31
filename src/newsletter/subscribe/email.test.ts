import { expect, spyOn, test } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { NextRequest } from "next-vibe/ui/lib/request";

import { LEAD_ID_COOKIE_NAME } from "@/env/constants";
import { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";
import { setSignupVerificationDeferredDomainsForTests } from "@/user/public/signup/verification-deferred";

import { NewsletterCreditBonus } from "../enum";
import { scopedTranslation } from "./i18n";
import { NewsletterSubscribeRepository } from "./repository";
import { POST } from "./route";

test("the standalone welcome email respects the delivery deferral and skips who is confirmed at once", async () => {
  const locale = defaultLocale;
  const leadId = crypto.randomUUID();
  const subscriptionId = crypto.randomUUID();
  const { t } = scopedTranslation.scopedT(locale);
  const auth = spyOn(AuthRepository, "getAuthMinimalUser").mockResolvedValue({
    isPublic: true,
    leadId,
    roles: [UserPermissionRole.PUBLIC],
  });
  const subscribe = spyOn(NewsletterSubscribeRepository, "subscribe").mockResolvedValue(
    success({
      success: true,
      message: t("response.success"),
      leadId,
      subscriptionId,
      creditBonus: NewsletterCreditBonus.ACCOUNT_REQUIRED,
      bonusCredits: 0,
    }),
  );
  const token = spyOn(
    NewsletterSubscribeRepository,
    "getPendingConfirmationToken",
  ).mockResolvedValue("fixture-confirmation-token");
  const send = spyOn(EmailSendingRepository, "sendEmail").mockResolvedValue(
    success({
      result: {
        messageId: "fixture-message",
        accountId: "fixture-account",
        accountName: "Fixture",
        accepted: [],
        rejected: [],
        response: "Accepted",
      },
    }),
  );
  const subscribeFromRoute = async (email: string): Promise<void> => {
    const response = await POST(
      new NextRequest(`https://example.test/api/${locale}/newsletter/subscribe`, {
        method: "POST",
        headers: {
          cookie: `${LEAD_ID_COOKIE_NAME}=${leadId}`,
          "content-type": "application/json",
          "sec-fetch-site": "same-origin",
        },
        body: JSON.stringify({ email }),
      }),
      { params: Promise.resolve({ locale }) },
    );
    expect(await response.json()).toMatchObject({ success: true, data: { subscriptionId } });
  };

  setSignupVerificationDeferredDomainsForTests(["outlook.com"]);
  try {
    await subscribeFromRoute("fixture@outlook.com");
    expect(token).not.toHaveBeenCalled();
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls.some(([mail]) => mail.toEmail === "fixture@outlook.com")).toBe(false);

    await subscribeFromRoute("fixture@example.test");
    expect(send.mock.calls.some(([mail]) => mail.toEmail === "fixture@example.test")).toBe(true);

    setSignupVerificationDeferredDomainsForTests([]);
    await subscribeFromRoute("fixture@outlook.com");
    expect(send.mock.calls.some(([mail]) => mail.toEmail === "fixture@outlook.com")).toBe(true);
    expect(subscribe).toHaveBeenCalledTimes(3);
    expect(token).toHaveBeenCalledTimes(2);

    // Confirmed at once: the screen says it, only the team is told by mail.
    for (const creditBonus of [NewsletterCreditBonus.ACTIVE, NewsletterCreditBonus.UNAVAILABLE]) {
      subscribe.mockResolvedValueOnce(
        success({
          success: true,
          message: t("response.success"),
          leadId,
          subscriptionId,
          creditBonus,
          bonusCredits: 50,
        }),
      );
      await subscribeFromRoute("confirmed@example.test");
    }
    expect(send.mock.calls.some(([mail]) => mail.toEmail === "confirmed@example.test")).toBe(false);
  } finally {
    setSignupVerificationDeferredDomainsForTests(null);
    auth.mockRestore();
    subscribe.mockRestore();
    token.mockRestore();
    send.mockRestore();
  }
});
