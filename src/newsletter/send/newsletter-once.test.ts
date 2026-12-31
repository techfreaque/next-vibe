/**
 * The newsletter job against a real database: who gets which text, exactly one
 * mail per person, and what stops it. SMTP is mocked (asserted before every
 * run) and the clock decides only which country the test readers live in.
 */

import { eq, inArray, like, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import {
  emailCampaigns,
  emailSendLog,
  leads,
} from "next-vibe/identity/lead/db";
import {
  EmailCampaignStage,
  EmailJourneyVariant,
  LeadSource,
  LeadStatus,
} from "next-vibe/identity/lead/enum";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { scopedTranslation as campaignsTranslation } from "@/leads/campaigns/email-campaigns/i18n";
import { EmailCampaignsRepository } from "@/leads/campaigns/email-campaigns/repository";
import { CampaignType } from "@/messenger/accounts/enum";
import { emails } from "@/messenger/messages/db";
import { MessageStatus, MessageType } from "@/messenger/messages/enum";
import type { SmtpSendParams } from "@/messenger/providers/email/smtp-client/repository";
import * as smtpSending from "@/messenger/providers/email/smtp-client/sending/repository";
import { subscriptions } from "@/subscription/db";
import {
  CancellationTrigger,
  SubscriptionPlan,
  SubscriptionStatus,
} from "@/subscription/enum";

import { newsletterCampaigns, newsletterSubscriptions } from "../db";
import { NewsletterSubscriptionStatus } from "../enum";
import { prepareNewsletterEdition } from "../write/edition";
import {
  loadEditionState,
  newsletterClaimScope,
  newsletterMailTemplate,
} from "./edition-mail";
import { scopedTranslation } from "./i18n";
import { minutesLeft } from "./pace";
import { isOverLimit, NewsletterSendRepository } from "./repository";

const mockSend = vi.fn();
vi.mock("@/messenger/providers/email/smtp-client/sending/repository", () => ({
  SmtpSendingRepository: { sendEmail: mockSend },
}));

const LOCALE: CountryLanguage = "en-GLOBAL";
const logger = createEndpointLogger(false, LOCALE);
const { t } = scopedTranslation.scopedT(LOCALE);
const SEND = {
  dryRun: false,
  maxPerHour: 600,
  firstHour: 600,
  checkAfter: 200,
  maxBouncePercent: 3,
  maxComplaintPercent: 0.1,
};
const COUNTRIES = ["DE", "TH", "NZ", "PE", "IN", "NG", "KR", "AE"] as const;
type Country = (typeof COUNTRIES)[number];
const byWindow = (open: boolean): Country => {
  const found = COUNTRIES.find(
    (country) => ((minutesLeft(country, new Date()) ?? 0) > 5) === open,
  );
  expect(found).toBeDefined();
  return found ?? "DE";
};

const section = (language: string, group: string): string =>
  `=== ${language} ${group} ===\nText for ${language} ${group}.\n`;
const BODY = ["en", "de"]
  .flatMap((language) =>
    ["active", "churned", "never"].map((group) => section(language, group)),
  )
  .join("\n");

let run = "";
let editionId = "";
let sent: SmtpSendParams[] = [];
const address = (name: string): string => `${name}-${run}@example.invalid`;
const accepted = (): ResponseType<{ messageId: string; accountId: null }> =>
  success({ messageId: `<${crypto.randomUUID()}@test>`, accountId: null });

beforeEach(() => {
  run = crypto.randomUUID();
  editionId = crypto.randomUUID();
  sent = [];
  mockSend.mockReset();
  mockSend.mockImplementation((mail: SmtpSendParams) => {
    sent.push(mail);
    return Promise.resolve(accepted());
  });
});

afterEach(async () => {
  const ours = `%${run}@example.invalid`;
  await db.delete(emailSendLog).where(like(emailSendLog.email, ours));
  await db
    .delete(emails)
    .where(eq(emails.templateId, newsletterMailTemplate(editionId)));
  await db
    .delete(newsletterSubscriptions)
    .where(like(newsletterSubscriptions.email, ours));
  await db.delete(leads).where(like(leads.email, ours));
  await db.delete(users).where(like(users.email, ours));
  await db
    .delete(newsletterCampaigns)
    .where(eq(newsletterCampaigns.id, editionId));
});

interface Plan {
  status: typeof SubscriptionStatus.ACTIVE | typeof SubscriptionStatus.CANCELED;
  trigger?: typeof CancellationTrigger.PAYMENT_DISPUTED;
}

async function reader(
  name: string,
  options: {
    locale?: CountryLanguage;
    country?: Country;
    plan?: Plan;
    banned?: boolean;
  } = {},
): Promise<{ email: string; leadId: string; userId: string }> {
  const email = address(name);
  const [user] = await db
    .insert(users)
    .values({
      email,
      password: "x",
      privateName: "Test",
      publicName: "Test",
      locale: options.locale ?? "en-US",
      emailVerified: true,
      marketingConsent: true,
      isBanned: options.banned ?? false,
    })
    .returning({ id: users.id });
  const [lead] = await db
    .insert(leads)
    .values({
      email,
      businessName: "",
      language: "en",
      country: "US",
      geoCountry: options.country ?? byWindow(true),
      status: LeadStatus.SIGNED_UP,
      source: LeadSource.WEBSITE,
      convertedUserId: user?.id,
    })
    .returning({ id: leads.id });
  const userId = user?.id ?? "";
  if (options.plan) {
    await db.insert(subscriptions).values({
      userId,
      planId: SubscriptionPlan.SUBSCRIPTION,
      status: options.plan.status,
      cancellationTrigger: options.plan.trigger,
    });
  }
  return { email, leadId: lead?.id ?? "", userId };
}

async function release(
  addresses: string[],
  language?: "en" | "de",
  body = BODY,
): Promise<void> {
  const released = await prepareNewsletterEdition(
    { subject: "Edition", body },
    {
      editionId,
      language,
      emails: addresses,
      recipientCount: addresses.length,
    },
    LOCALE,
    logger,
  );
  expect(released.success, JSON.stringify(released)).toBe(true);
}

async function job(
  data: Partial<typeof SEND> = {},
): Promise<{ sent: number; waiting: number; paused?: string }> {
  // Hard stop: never dispatch unless SMTP is the mock.
  expect(smtpSending.SmtpSendingRepository.sendEmail).toBe(mockSend);
  const result = await NewsletterSendRepository.run(
    { ...SEND, ...data },
    LOCALE,
    logger,
    t,
  );
  expect(result.success).toBe(true);
  return result.success ? result.data : { sent: -1, waiting: -1 };
}

const rows = (): Promise<
  { status: string; error: string | null; retryCount: number }[]
> =>
  db
    .select({
      status: emailCampaigns.status,
      error: emailCampaigns.error,
      retryCount: emailCampaigns.retryCount,
    })
    .from(emailCampaigns)
    .where(
      sql`${emailCampaigns.metadata}->>'newsletterEditionId' = ${editionId}`,
    );
const recipients = (): string[] => sent.map(({ to }) => to).toSorted();

describe("newsletter job", () => {
  it("gives everyone the text for their plan and language, paying readers first", async () => {
    const never = await reader("never");
    const churned = await reader("churned", {
      plan: { status: SubscriptionStatus.CANCELED },
    });
    const active = await reader("active", {
      locale: "de-DE",
      plan: { status: SubscriptionStatus.ACTIVE },
    });
    const banned = await reader("banned", { banned: true });
    const disputed = await reader("disputed", {
      plan: {
        status: SubscriptionStatus.CANCELED,
        trigger: CancellationTrigger.PAYMENT_DISPUTED,
      },
    });
    const later = await reader("later", { country: byWindow(false) });
    const everyone = [never, churned, active, banned, disputed, later];
    await release(everyone.map(({ email }) => email));

    await job();

    expect(sent.map(({ to }) => to)[0]).toBe(active.email);
    const text = (email: string): string =>
      sent.find(({ to }) => to === email)?.text ?? "";
    expect(text(active.email)).toContain("Text for de active.");
    expect(text(churned.email)).toContain("Text for en churned.");
    expect(text(never.email)).toContain("Text for en never.");
    expect(recipients()).toEqual(
      [active.email, churned.email, never.email].toSorted(),
    );
    // One waits for the morning, two never get it.
    const states = await rows();
    expect(
      states.filter(({ status }) => status === MessageStatus.PENDING),
    ).toHaveLength(1);
    expect(
      states.filter(({ error }) => error === "newsletter:blocked_or_disputed"),
    ).toHaveLength(2);
    // Every mail carries the opt-out and a key no second process can reuse.
    for (const mail of sent) {
      expect(mail.unsubscribeUrl).toContain("/newsletter/unsubscribe/");
      expect(mail.onceKey).toBe(`${newsletterClaimScope(editionId)}:${mail.to}`);
      expect(mail.templateId).toBe(newsletterMailTemplate(editionId));
      expect(mail.selectionCriteria.campaignType).toBe(CampaignType.NEWSLETTER);
    }
  }, 60_000);

  it("releases one language after the other and never queues a reader twice", async () => {
    const german = await reader("german", { locale: "de-DE" });
    const english = await reader("english");
    await release([german.email], "de");
    await release([german.email], "de");
    expect(await rows()).toHaveLength(1);
    await release([english.email], "en");
    expect(await rows()).toHaveLength(2);
    const refused = await prepareNewsletterEdition(
      { subject: "Edition", body: BODY.replace("=== de never ===", "") },
      { editionId: crypto.randomUUID(), recipientCount: 1 },
      LOCALE,
      logger,
    );
    expect(refused.success).toBe(false);
    await job();
    expect(recipients()).toEqual([english.email, german.email].toSorted());
  }, 60_000);

  it("writes to nobody without a text in their language", async () => {
    const french = await reader("french", { locale: "fr-FR" });
    const notReleased = await prepareNewsletterEdition(
      { subject: "Edition", body: BODY },
      { editionId, emails: [french.email], recipientCount: 1 },
      LOCALE,
      logger,
    );
    expect(notReleased.success).toBe(false);
    const switched = await reader("switched");
    await release([switched.email]);
    await db
      .update(users)
      .set({ locale: "fr-FR" })
      .where(eq(users.id, switched.userId));
    await job();
    expect(sent).toHaveLength(0);
    expect((await rows())[0]?.error).toBe("newsletter:no_text_for_reader");
  }, 60_000);

  it("skips readers who opted out or bounced after the release", async () => {
    const optedOut = await reader("opted-out");
    const bounced = await reader("bounced");
    await release([optedOut.email, bounced.email]);
    await db.insert(newsletterSubscriptions).values({
      email: optedOut.email,
      status: NewsletterSubscriptionStatus.UNSUBSCRIBED,
      marketingConsent: false,
    });
    await db
      .update(leads)
      .set({ status: LeadStatus.BOUNCED })
      .where(eq(leads.id, bounced.leadId));
    await job();
    expect(sent).toHaveLength(0);
  }, 60_000);

  it("mails once with two servers at the same time and after a crash", async () => {
    const readers = await Promise.all(
      ["a", "b", "c"].map((name) => reader(name)),
    );
    const list = readers.map(({ email }) => email);
    await release(list);
    await Promise.all([job(), job(), job()]);
    await job();
    expect(recipients()).toEqual(list.toSorted());

    // The process dies after the hand-over: nobody knows whether it arrived.
    const crash = await reader("crash");
    await release([crash.email]);
    mockSend.mockImplementation((mail: SmtpSendParams) => {
      sent.push(mail);
      return Promise.reject(new Error("connection lost after DATA"));
    });
    sent = [];
    await job();
    expect(recipients()).toEqual([crash.email]);
    mockSend.mockImplementation((mail: SmtpSendParams) => {
      sent.push(mail);
      return Promise.resolve(accepted());
    });
    for (const age of ["1 minute", "2 hours", "3 hours"]) {
      await db
        .update(emailCampaigns)
        .set({ scheduledAt: new Date(Date.now() - 60_000) })
        .where(eq(emailCampaigns.leadId, crash.leadId));
      await db
        .update(emailSendLog)
        .set({ claimedAt: sql`now() at time zone 'utc' - ${age}::interval` })
        .where(eq(emailSendLog.email, crash.email));
      await job();
    }
    expect(recipients()).toEqual([crash.email]);
  }, 90_000);

  it("sends nothing while the other server sends", async () => {
    const waiting = await reader("other-server");
    await release([waiting.email]);
    await db.transaction(async (tx) => {
      await tx.execute(
        sql`SELECT pg_advisory_xact_lock(hashtextextended('newsletter-send', 0))`,
      );
      expect(await job()).toMatchObject({ sent: 0, waiting: 1 });
    });
    expect(sent).toHaveLength(0);
    await job();
    expect(recipients()).toEqual([waiting.email]);
  }, 60_000);

  it("keeps to its share and holds a deferred mail without a retry", async () => {
    const list = await Promise.all(
      Array.from({ length: 5 }, (_, index) => reader(`pace-${index}`)),
    );
    await release(list.map(({ email }) => email));
    const slow = { maxPerHour: 120, firstHour: 120 };
    await job(slow);
    await job(slow);
    // Two a minute. The clock may turn once between the runs.
    expect(sent.length).toBeGreaterThanOrEqual(2);
    expect(sent.length).toBeLessThanOrEqual(4);

    mockSend.mockImplementation(() =>
      Promise.resolve(
        fail({
          message: "Held by the send pace",
          errorType: ErrorResponseTypes.TOO_MANY_REQUESTS,
        }),
      ),
    );
    await db
      .update(emailSendLog)
      .set({ claimedAt: new Date(Date.now() - 10 * 60_000) })
      .where(like(emailSendLog.email, `%${run}@example.invalid`));
    await job(slow);
    const waiting = (await rows()).filter(
      ({ status }) => status === MessageStatus.PENDING,
    );
    expect(waiting.length).toBe(5 - sent.length);
    expect(waiting.every(({ retryCount }) => retryCount === 0)).toBe(true);
  }, 90_000);

  it("stops a newsletter whose bounces are too high and says so once", async () => {
    const list = await Promise.all(["x", "y", "z"].map((name) => reader(name)));
    await release(list.map(({ email }) => email));
    await job({ maxPerHour: 60, firstHour: 60 });
    expect(sent.length).toBe(1);
    await db.insert(emails).values({
      subject: "Edition",
      recipientEmail: sent[0]?.to ?? "",
      senderEmail: "sender@example.invalid",
      type: MessageType.MARKETING,
      status: MessageStatus.BOUNCED,
      templateId: newsletterMailTemplate(editionId),
      bouncedAt: new Date(),
    });
    expect(await loadEditionState(editionId)).toMatchObject({
      sent: 1,
      bounced: 1,
      complained: 0,
    });
    sent = [];
    const stopped = await job({ checkAfter: 1 });
    expect(stopped).toMatchObject({ sent: 0, paused: "Edition" });
    const again = await job({ checkAfter: 1 });
    expect(again.sent).toBe(0);
    // Only the alert left, always under the same key.
    expect(new Set(sent.map(({ onceKey }) => onceKey))).toEqual(
      new Set([`newsletter-paused:${editionId}`]),
    );
    const readersMailed = list.filter(({ email }) =>
      recipients().includes(email),
    );
    expect(readersMailed).toHaveLength(0);
  }, 60_000);

  it("counts limits only after the first mails", () => {
    const state = { sent: 200, bounced: 6, complained: 0 };
    expect(isOverLimit(state, SEND)).toBe(false);
    expect(isOverLimit({ ...state, bounced: 7 }, SEND)).toBe(true);
    expect(isOverLimit({ ...state, sent: 199, bounced: 50 }, SEND)).toBe(false);
    expect(isOverLimit({ ...state, complained: 1 }, SEND)).toBe(true);
    expect(
      isOverLimit({ sent: 1000, bounced: 0, complained: 1 }, SEND),
    ).toBe(false);
  });

  it("never sends a queued row that no person released", async () => {
    const old = await reader("november");
    const [row] = await db
      .insert(emailCampaigns)
      .values({
        leadId: old.leadId,
        campaignType: CampaignType.NEWSLETTER,
        stage: EmailCampaignStage.INITIAL,
        journeyVariant: EmailJourneyVariant.NEWSLETTER_NOV_2026,
        subject: "November",
        templateName: "november",
        scheduledAt: new Date(Date.now() - 60_000),
        status: MessageStatus.PENDING,
      })
      .returning({ id: emailCampaigns.id });
    const released = await reader("released");
    await release([released.email]);
    const campaignsT = campaignsTranslation.scopedT(LOCALE).t;
    // The general dispatcher leaves every newsletter alone ...
    await EmailCampaignsRepository.processStage(
      EmailCampaignStage.INITIAL,
      { batchSize: 1000, dryRun: false },
      campaignsT,
      logger,
    );
    expect(recipients()).not.toContain(old.email);
    expect(recipients()).not.toContain(released.email);
    // ... and the November row does not leave even when it is named.
    await EmailCampaignsRepository.processStage(
      EmailCampaignStage.INITIAL,
      { batchSize: 10, dryRun: false, campaignIds: [row?.id ?? ""] },
      campaignsT,
      logger,
    );
    await job();
    expect(recipients()).not.toContain(old.email);
    const [state] = await db
      .select({ status: emailCampaigns.status })
      .from(emailCampaigns)
      .where(inArray(emailCampaigns.id, [row?.id ?? ""]));
    expect(state?.status).toBe(MessageStatus.PENDING);
  }, 60_000);
});
