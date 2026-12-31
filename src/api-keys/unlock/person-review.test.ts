/**
 * T-152 follow-up (Max 2026-12-19):
 *  - the card waiting period defaults to 14 days (Max 12-13: a stolen card
 *    often surfaces only after more than a week), and the privacy policy in
 *    every locale says the same number;
 *  - an admin can set another waiting period for one account
 *    (api_unlock_settings), which the decision uses instead of the global one;
 *  - a user can have a person check the ID instead of Thea: the photos stay
 *    in our database, never go to an AI provider or into a mail, the ops
 *    inbox gets a notice with a link only, only admins can view the photos,
 *    and the web admin decision deletes them.
 */

import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

import { eq, inArray } from "drizzle-orm";
import { simpleParser } from "mailparser";
import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { translations as dePrivacy } from "@/_pages/(unbottled)/story/privacy-policy/i18n/de";
import { translations as enPrivacy } from "@/_pages/(unbottled)/story/privacy-policy/i18n/en";
import { translations as esPrivacy } from "@/_pages/(unbottled)/story/privacy-policy/i18n/es";
import { translations as frPrivacy } from "@/_pages/(unbottled)/story/privacy-policy/i18n/fr";
import { translations as hiPrivacy } from "@/_pages/(unbottled)/story/privacy-policy/i18n/hi";
import { translations as idPrivacy } from "@/_pages/(unbottled)/story/privacy-policy/i18n/id";
import { translations as itPrivacy } from "@/_pages/(unbottled)/story/privacy-policy/i18n/it";
import { translations as plPrivacy } from "@/_pages/(unbottled)/story/privacy-policy/i18n/pl";
import { translations as ptPrivacy } from "@/_pages/(unbottled)/story/privacy-policy/i18n/pt";
import { translations as skPrivacy } from "@/_pages/(unbottled)/story/privacy-policy/i18n/sk";
import { MAIL_SINK_DIR } from "@/messenger/providers/email/mail-sink";
import { paymentTransactions } from "@/payment/db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "@/payment/enum";

import { API_UNLOCK_DEFAULT_CARD_WAIT_DAYS } from "../constants";
import { missingIdCheckConsent } from "./consent";
import {
  API_UNLOCK_PERSON_REVIEW_MAX_HOURS,
  API_UNLOCK_PERSON_REVIEW_RECIPIENT,
  API_UNLOCK_REVIEW_RECIPIENT,
} from "./constants";
import { apiUnlockReviewFiles, apiUnlockVerifications } from "./db";
import {
  ApiUnlockSource,
  ApiVerificationDecision,
  ApiVerificationReviewer,
  ApiVerificationStatus,
  IdDocumentType,
} from "./enum";
import { scopedTranslation } from "./i18n";
import { translations as deUnlock } from "./i18n/de";
import { translations as enUnlock } from "./i18n/en";
import { translations as esUnlock } from "./i18n/es";
import { translations as frUnlock } from "./i18n/fr";
import { translations as hiUnlock } from "./i18n/hi";
import { translations as idUnlock } from "./i18n/id";
import { translations as itUnlock } from "./i18n/it";
import { translations as plUnlock } from "./i18n/pl";
import { translations as ptUnlock } from "./i18n/pt";
import { translations as skUnlock } from "./i18n/sk";
import { ApiUnlockRepository } from "./repository";
import { EMAIL_LOGO_CID } from "@/messenger/providers/email/smtp-client/email-logo";
import { buildPersonReviewNoticeLines } from "./review-mail";
import { decideApiUnlock, type ApiUnlockFacts } from "./rules";
import {
  apiUnlockConfig,
  getApiUnlockStatus,
  issueSelfieCode,
  resetApiUnlockCache,
} from "./status";
import { ApiUnlockWaitOverrideRepository } from "./wait-override/repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const DAY = 86_400_000;
const PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAwS2OUAAAAABJRU5ErkJggg==";

const baseFacts: ApiUnlockFacts = {
  isAdmin: false,
  hasElevatedPaymentRisk: false,
  firstCardPaymentAt: null,
  lastRefundOrDisputeAt: null,
  firstCardPaymentAfterRefundAt: null,
  latestVerification: null,
  hasRejectedVerification: false,
  trustedCredits: 0,
  apiSpentTotal: 0,
  apiSpentInWindow: 0,
  cardWaitDaysOverride: null,
};

describe("waiting period", () => {
  it("defaults to 14 days", () => {
    expect(API_UNLOCK_DEFAULT_CARD_WAIT_DAYS).toBe(14);
  });

  it("every privacy policy locale states the default waiting period", () => {
    const days = String(API_UNLOCK_DEFAULT_CARD_WAIT_DAYS);
    for (const [locale, privacy] of Object.entries({
      en: enPrivacy,
      de: dePrivacy,
      pl: plPrivacy,
      es: esPrivacy,
      fr: frPrivacy,
      it: itPrivacy,
      sk: skPrivacy,
      hi: hiPrivacy,
      id: idPrivacy,
      pt: ptPrivacy,
    })) {
      const section = privacy.sections.apiIdCheck;
      for (const text of [
        section.details,
        section.purpose,
        section.withdrawal,
      ]) {
        expect(text, locale).toContain(days);
        // The old seven-day wording must not come back next to the number.
        expect(text, locale).not.toMatch(/(?<!\d)7(?!\d)/);
      }
    }
  });

  it("an account's override replaces the global waiting period", () => {
    const now = new Date("2026-12-19T12:00:00.000Z");
    const config = {
      cardWaitDays: 14,
      windowCredits: 800,
      idCheckEnabled: true,
    };
    const paidTenDaysAgo = {
      ...baseFacts,
      firstCardPaymentAt: new Date(now.getTime() - 10 * DAY),
    };
    const global = decideApiUnlock(paidTenDaysAgo, config, now);
    expect(global.unlocked).toBe(false);
    if (!global.unlocked) {
      expect(global.cardWaitDays).toBe(14);
    }
    expect(
      decideApiUnlock(
        { ...paidTenDaysAgo, cardWaitDaysOverride: 7 },
        config,
        now,
      ),
    ).toMatchObject({ unlocked: true, source: ApiUnlockSource.WAITING_PERIOD });
    const longer = decideApiUnlock(
      { ...paidTenDaysAgo, cardWaitDaysOverride: 30 },
      config,
      now,
    );
    expect(longer.unlocked).toBe(false);
    if (!longer.unlocked) {
      expect(longer.cardWaitDays).toBe(30);
      expect(longer.unlocksAt?.getTime()).toBe(
        paidTenDaysAgo.firstCardPaymentAt.getTime() + 30 * DAY,
      );
    }
  });
});

describe("person review consents", () => {
  it("a person's review needs only the face comparison consent", () => {
    expect(
      missingIdCheckConsent({
        reviewer: ApiVerificationReviewer.PERSON,
        biometricConsent: true,
      }),
    ).toBeNull();
    expect(
      missingIdCheckConsent({ reviewer: ApiVerificationReviewer.PERSON }),
    ).toBe("submit.fields.biometricConsent.validation.required");
    expect(missingIdCheckConsent({ biometricConsent: true })).toBe(
      "submit.fields.consent.validation.required",
    );
  });

  it("every locale takes the person review time from the constant", () => {
    const hours = String(API_UNLOCK_PERSON_REVIEW_MAX_HOURS);
    for (const [locale, unlock] of Object.entries({
      en: enUnlock,
      de: deUnlock,
      pl: plUnlock,
      es: esUnlock,
      fr: frUnlock,
      it: itUnlock,
      sk: skUnlock,
      hi: hiUnlock,
      id: idUnlock,
      pt: ptUnlock,
    })) {
      for (const text of [
        unlock.submit.personTiming,
        unlock.submit.donePerson,
        unlock.status.widget.pendingPerson,
      ]) {
        expect(text, locale).toContain("{{hours}}");
        expect(text, locale).not.toContain(hours);
      }
    }
    expect(
      t("submit.personTiming", { hours: API_UNLOCK_PERSON_REVIEW_MAX_HOURS }),
    ).toContain(hours);
  });

  it("the notice goes to the human inbox with a link, without AI commands", () => {
    expect(API_UNLOCK_PERSON_REVIEW_RECIPIENT).not.toBe(
      API_UNLOCK_REVIEW_RECIPIENT,
    );
    const lines = buildPersonReviewNoticeLines({
      verificationId: "00000000-0000-0000-0000-000000000000",
      kind: "enums.verificationKind.idCheck",
      userId: "00000000-0000-0000-0000-000000000001",
      email: "buyer@example.com",
      accountName: "Alex",
      accountCreatedAt: new Date("2026-12-01T00:00:00.000Z"),
      documentType: IdDocumentType.PASSPORT,
      document: {
        bytes: Buffer.from("x"),
        mime: "image/png",
        extension: "png",
      },
      selfie: null,
      sameDocumentAccounts: 0,
      payments: [],
      appealMessage: null,
      lastRejectReason: null,
      selfieCode: "UB-1234",
    });
    const text = lines.join("\n");
    expect(text).toContain("/tools/api-unlock-review");
    expect(text).toContain("UB-1234");
    expect(text).not.toContain("api-unlock-decide");
    expect(text).not.toContain("Thea compares");
    expect(text).toContain(`within ${API_UNLOCK_PERSON_REVIEW_MAX_HOURS} h`);
  });
});

describe("person review and wait override on the real DB", () => {
  let buyer: E2ECreditUser;
  let waiter: E2ECreditUser;
  const paymentIds: string[] = [];

  async function addCardPayment(
    userId: string,
    createdAt: Date,
  ): Promise<void> {
    const [row] = await db
      .insert(paymentTransactions)
      .values({
        userId,
        amount: "20.00",
        currency: "USD",
        status: PaymentStatus.SUCCEEDED,
        provider: PaymentProvider.WHOP,
        mode: CheckoutMode.PAYMENT,
        createdAt,
        updatedAt: createdAt,
      })
      .returning({ id: paymentTransactions.id });
    if (row) {
      paymentIds.push(row.id);
    }
    resetApiUnlockCache(userId);
  }

  beforeAll(async () => {
    buyer = await createE2ECreditUser("api-unlock-person", 500);
    waiter = await createE2ECreditUser("api-unlock-wait-override", 500);
    await addCardPayment(buyer.user.id, new Date());
    await addCardPayment(waiter.user.id, new Date(Date.now() - 10 * DAY));
  }, 90_000);

  afterAll(async () => {
    resetApiUnlockCache();
    if (paymentIds.length > 0) {
      await db
        .delete(paymentTransactions)
        .where(inArray(paymentTransactions.id, paymentIds));
    }
    await buyer?.remove();
    await waiter?.remove();
  }, 90_000);

  it("a person's check: photos in the DB, notice without them, AI cannot see or decide, the decision deletes them", async () => {
    const { code } = await issueSelfieCode(buyer.user.id);
    const sent = await ApiUnlockRepository.submit(
      buyer.user,
      {
        documentType: IdDocumentType.PASSPORT,
        document: PNG_BASE64,
        selfie: PNG_BASE64,
        reviewer: ApiVerificationReviewer.PERSON,
        biometricConsent: true,
      },
      logger,
      t,
      { ...apiUnlockConfig(), idCheckEnabled: true },
    );
    expect(sent.success, JSON.stringify(sent)).toBe(true);
    if (!sent.success) {
      return;
    }
    const verificationId = sent.data.verificationId;
    const [row] = await db
      .select()
      .from(apiUnlockVerifications)
      .where(eq(apiUnlockVerifications.id, verificationId));
    expect(row?.reviewer).toBe(ApiVerificationReviewer.PERSON);
    expect(row?.reviewMailId).toBeNull();
    expect(row?.consentedAt).toBeNull();
    expect(row?.biometricConsentedAt).not.toBeNull();
    const stored = await db
      .select({ role: apiUnlockReviewFiles.role })
      .from(apiUnlockReviewFiles)
      .where(eq(apiUnlockReviewFiles.verificationId, verificationId));
    expect(stored.map((file) => file.role).toSorted()).toEqual([
      "document",
      "selfie",
    ]);

    // The human inbox gets the review link and the inline brand logo. Identity files stay in the review queue.
    const sink = await readdir(MAIL_SINK_DIR);
    const notices = await Promise.all(
      sink
        .filter((name) => name.includes(API_UNLOCK_PERSON_REVIEW_RECIPIENT))
        .map(async (name) =>
          simpleParser(await readFile(join(MAIL_SINK_DIR, name))),
        ),
    );
    const notice = notices.find((mail) =>
      mail.subject?.includes(verificationId),
    );
    expect(notice).toBeDefined();
    expect(notice?.attachments.map(({ contentId }) => contentId)).toEqual([
      `<${EMAIL_LOGO_CID}>`,
    ]);
    expect(notice?.text).toContain("/tools/api-unlock-review");

    // The user's status names a person.
    const pending = await getApiUnlockStatus(buyer.user);
    expect(pending.verification?.reviewer).toBe(ApiVerificationReviewer.PERSON);

    const admin = await resolveTestAdminUser();
    // AI, MCP and cron callers cannot see the photos.
    for (const platform of [Platform.AI, Platform.MCP, Platform.CRON]) {
      const photos = await ApiUnlockRepository.getPersonReviewFiles(
        verificationId,
        admin,
        platform,
        logger,
        t,
      );
      expect(photos.success).toBe(false);
      if (!photos.success) {
        expect(photos.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
      }
    }
    const byAi = await ApiUnlockRepository.decide(
      admin,
      { verificationId, decision: ApiVerificationDecision.APPROVE },
      logger,
      undefined,
      t,
      undefined,
      Platform.AI,
    );
    expect(byAi.success).toBe(false);

    const photos = await ApiUnlockRepository.getPersonReviewFiles(
      verificationId,
      admin,
      Platform.NEXT_API,
      logger,
      t,
    );
    expect(photos.success, JSON.stringify(photos)).toBe(true);
    if (photos.success) {
      expect(photos.data.document?.base64).toBe(PNG_BASE64);
      expect(photos.data.selfie?.mime).toBe("image/png");
      expect(photos.data.details.join("\n")).toContain(buyer.email);
      expect(photos.data.details.join("\n")).not.toContain("web admin");
      expect(photos.data.details.join("\n")).not.toContain("Answer within");
    }

    const byCustomer = await ApiUnlockRepository.getPersonReviewFiles(
      verificationId,
      buyer.user,
      Platform.CLI,
      logger,
      t,
    );
    expect(byCustomer.success).toBe(false);

    const byCli = await ApiUnlockRepository.getPersonReviewFiles(
      verificationId,
      admin,
      Platform.CLI,
      logger,
      t,
    );
    expect(byCli.success && byCli.data.document?.base64).toBe(PNG_BASE64);
    expect(byCli.success && byCli.data.selfieCode).toBe(code);
    expect(byCli.success && byCli.headers?.["Cache-Control"]).toBe(
      "private, no-store",
    );

    const decided = await ApiUnlockRepository.decide(
      admin,
      { verificationId, decision: ApiVerificationDecision.APPROVE },
      logger,
      undefined,
      t,
      undefined,
      Platform.NEXT_API,
    );
    expect(decided.success, JSON.stringify(decided)).toBe(true);
    if (decided.success) {
      expect(decided.data.status).toBe(ApiVerificationStatus.APPROVED);
      expect(decided.data.documentDeleted).toBe(true);
    }
    const left = await db
      .select({ id: apiUnlockReviewFiles.id })
      .from(apiUnlockReviewFiles)
      .where(eq(apiUnlockReviewFiles.verificationId, verificationId));
    expect(left).toHaveLength(0);
    expect((await getApiUnlockStatus(buyer.user)).source).toBe(
      ApiUnlockSource.VERIFIED,
    );
  }, 60_000);

  it("the wait override unlocks or locks one account at once", async () => {
    const admin = await resolveTestAdminUser();
    const before = await getApiUnlockStatus(waiter.user);
    expect(before.unlocked).toBe(false);
    expect(before.waitDays).toBe(apiUnlockConfig().cardWaitDays);

    const missing = await ApiUnlockWaitOverrideRepository.set(
      admin,
      { userId: waiter.user.id },
      logger,
      t,
    );
    expect(missing.success).toBe(false);

    const set = await ApiUnlockWaitOverrideRepository.set(
      admin,
      { userId: waiter.user.id, days: 7 },
      logger,
      t,
    );
    expect(set.success, JSON.stringify(set)).toBe(true);
    if (set.success) {
      expect(set.data).toMatchObject({ overrideDays: 7, effectiveDays: 7 });
    }
    const after = await getApiUnlockStatus(waiter.user);
    expect(after.source).toBe(ApiUnlockSource.WAITING_PERIOD);
    expect(after.waitDays).toBe(7);

    const cleared = await ApiUnlockWaitOverrideRepository.set(
      admin,
      { userId: waiter.user.id, clear: true },
      logger,
      t,
    );
    expect(cleared.success).toBe(true);
    if (cleared.success) {
      expect(cleared.data.overrideDays).toBeNull();
    }
    expect((await getApiUnlockStatus(waiter.user)).unlocked).toBe(false);
  }, 60_000);
});
