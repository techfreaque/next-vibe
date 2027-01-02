import { createHash, randomUUID } from "node:crypto";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, expect, it, mock, spyOn } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import * as database from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { hasReportedHttpRefusal } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { LoggerMetadata } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import { NextRequest } from "next-vibe/ui/lib/request";

import type { PendingSignup } from "./db";
import type {
  SignupPatchRequestOutput,
  SignupPatchResponseOutput,
} from "./definition";
import { SignupBounceReason } from "./bounce-reason";
import { SignupEventType } from "./event-type";
import { scopedTranslation } from "./i18n";

const pg = new PGlite();
const databaseExports = { ...database };
const sendSignupReminder = mock(async () => ({
  messageId: "reminder-fixture",
}));
mock.module("next-vibe/database", () => ({
  ...databaseExports,
  db: drizzle(pg),
  isPglite: true,
}));
mock.module("./env", () => ({
  signupEnv: {
    SIGNUP_EMAIL_VERIFICATION_DEFERRED_DOMAINS: "outlook.com,hotmail.co.uk",
  },
}));
// The limit for visitors without our app: unopened-signup.test.ts.
mock.module("@/credits/public-cap/rule", () => ({
  readPublicCapRule: (): Promise<"hours"> => Promise.resolve("hours"),
}));
mock.module("./confirmation-mail", () => ({
  sendSignupChallenge: (): null => null,
  sendSignupReminder,
}));

function hashFixtureValue(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

afterAll(async () => {
  await pg.close();
});

it("claims an unowned visitor lead and creates a distinct lead when another signup reuses it", async () => {
  await pg.exec(`
    CREATE TABLE users (
      id uuid PRIMARY KEY, email text UNIQUE, password text, private_name text,
      public_name text, public_name_key text, locale text, signup_locale text, email_verified bool,
      email_verification_deferred_for text, marketing_consent bool,
      created_at timestamp DEFAULT now()
    );
    ${looseTable(leads)}
    CREATE TABLE user_roles (user_id uuid REFERENCES users, role text);
    CREATE TABLE user_lead_links (
      user_id uuid REFERENCES users, lead_id uuid REFERENCES leads, link_reason text,
      created_at timestamp NOT NULL DEFAULT now(),
      UNIQUE (user_id, lead_id)
    );
    CREATE TABLE growth_journeys (lead_id uuid REFERENCES leads, user_id uuid REFERENCES users);
    CREATE TABLE chat_threads (lead_id uuid REFERENCES leads, user_id uuid REFERENCES users, created_at timestamp);
    CREATE TABLE payment_transactions (user_id uuid, status text);
    CREATE TABLE credit_wallets (id uuid, user_id uuid, lead_id uuid);
    CREATE TABLE credit_transactions (wallet_id uuid, type text, created_at timestamp);
    CREATE TABLE chat_folders (lead_id uuid REFERENCES leads, user_id uuid REFERENCES users);
    CREATE TABLE signup_events (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), lead_id uuid REFERENCES leads, pending_id uuid, type text, occurred_at timestamp,
      dedupe_key text UNIQUE
    );
    CREATE TABLE signup_mail_attempts (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), scope text NOT NULL, sent_at timestamp NOT NULL
    );
    CREATE TABLE recipient_delivery_failures (email text PRIMARY KEY, first_failed_at timestamptz NOT NULL);
    CREATE TABLE system_mailbox_suppression_rules (digest text PRIMARY KEY);
    CREATE TABLE outreach_contacts (email text, status text);
    CREATE TABLE free_pool_claims (id uuid, kind text, subnet text, period text, pool_key text);
    CREATE TABLE account_email_challenges (
      user_id uuid PRIMARY KEY, email text, message_id text, sent_at timestamp,
      bounced bool, delivery_failed bool
    );
    CREATE TABLE lifecycle_sends (email text, delivery_failed_at timestamptz);
    CREATE TABLE newsletter_subscriptions (email text, status text, company_id uuid);
    CREATE TABLE emails (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), recipient_email text, sender_email text, subject text,
      message_id text, channel text, uid int, sent_at timestamp, delivered_at timestamp, bounced_at timestamp,
      status text, error text, template_id text, metadata json, updated_at timestamp DEFAULT now(),
      delivery_time_ms int
    );
    CREATE TABLE pending_signups (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), lead_id uuid REFERENCES leads, email text,
      password_hash text, private_name text, public_name text, subscribe_to_newsletter bool,
      referral_code text, supported_skill_id uuid, local_favorites jsonb, callback_url text,
      locale text, signup_ip text, code_hash text, token_hash text, attempts int DEFAULT 0,
      expires_at timestamp, sent_at timestamp, message_id text, delivery_failed bool,
      bounced bool, bounce_reason text
    );
  `);
  const { consumeSignupChallenge, pendingStatus } = await import("./pending");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const shared = randomUUID();
  await pg.query("INSERT INTO leads (id) VALUES ($1)", [shared]);
  await pg.query("INSERT INTO chat_threads (lead_id) VALUES ($1)", [shared]);
  const confirm = async (
    email: string,
  ): Promise<{
    pending: PendingSignup;
    userId: string;
    visitorLeadId: string;
  }> => {
    const token = randomUUID();
    await pg.query(
      `
      INSERT INTO pending_signups
        (lead_id, email, password_hash, locale, signup_ip, token_hash, sent_at, expires_at)
      VALUES ($1, $2, 'fixture', $3, '127.0.0.1', $4, now(), now() + interval '1 minute')
    `,
      [shared, email, defaultLocale, hashFixtureValue(token)],
    );
    const claimed = await consumeSignupChallenge(
      { token },
      randomUUID(),
      t,
      createEndpointLogger(false, defaultLocale),
    );
    if (!claimed.success) {
      return expect.unreachable(claimed.message);
    }
    return claimed.data;
  };

  const first = await confirm("first@example.test");
  const account = await pg.query<{ signup_locale: string }>(
    "SELECT signup_locale FROM users WHERE id = $1",
    [first.userId],
  );
  expect(account.rows[0]?.signup_locale).toBe(defaultLocale);
  expect(pendingStatus(first.pending, t, "link").message).toBe(
    t("confirmation.linkSent"),
  );
  expect(pendingStatus(first.pending, t).message).toBe(
    t("confirmation.sent", { email: first.pending.email }),
  );
  expect(pendingStatus({ ...first.pending, attempts: 4 }, t).codeExhausted).toBe(
    false,
  );
  expect(pendingStatus({ ...first.pending, attempts: 5 }, t).codeExhausted).toBe(
    true,
  );
  expect(
    pendingStatus({ ...first.pending, deliveryFailed: true }, t, "link")
      .message,
  ).toBe(t("confirmation.sendFailed", { email: first.pending.email }));
  expect(first.pending.leadId).toBe(shared);
  await pg.query("INSERT INTO growth_journeys VALUES ($1, $2)", [
    shared,
    first.userId,
  ]);
  await pg.query("INSERT INTO chat_threads (lead_id) VALUES ($1)", [shared]);

  const second = await confirm("second@example.test");
  expect(second.pending.leadId).not.toBe(shared);
  expect(second.visitorLeadId).toBe(shared);
  expect(
    (
      await pg.query(`
    SELECT l.id, l.converted_user_id, l.ip_address, ll.link_reason
    FROM leads l JOIN user_lead_links ll ON ll.lead_id = l.id AND ll.user_id = l.converted_user_id
    ORDER BY l.ip_address NULLS FIRST
  `)
    ).rows,
  ).toEqual([
    {
      id: shared,
      converted_user_id: first.userId,
      ip_address: null,
      link_reason: "signup",
    },
    {
      id: second.pending.leadId,
      converted_user_id: second.userId,
      ip_address: "127.0.0.1",
      link_reason: "signup",
    },
  ]);
  expect(
    (
      await pg.query(
        "SELECT user_id FROM chat_threads ORDER BY user_id NULLS LAST",
      )
    ).rows,
  ).toEqual([{ user_id: first.userId }, { user_id: null }]);
  expect((await pg.query("SELECT user_id FROM growth_journeys")).rows).toEqual([
    { user_id: first.userId },
  ]);
});

it("admits a configured mailbox only on its owning lead and retains the unverified address", async () => {
  const { consumeSignupChallenge } = await import("./pending");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const logger = createEndpointLogger(false, defaultLocale);
  const leadId = randomUUID();
  await pg.query("INSERT INTO leads (id) VALUES ($1)", [leadId]);
  for (const address of [
    "deferred-signup@outlook.com",
    "deferred-signup@outlook.example",
  ]) {
    const pendingId = randomUUID();
    const tokenHash = hashFixtureValue(randomUUID());
    await pg.query(
      `INSERT INTO pending_signups
        (id, lead_id, email, password_hash, locale, token_hash, sent_at, expires_at)
       VALUES ($1, $2, $3, 'fixture', $4, $5, now(), now() + interval '1 minute')`,
      [pendingId, leadId, address, defaultLocale, tokenHash],
    );
    const options = { deferredTokenHash: tokenHash };
    expect(
      (
        await consumeSignupChallenge(
          { pendingId },
          randomUUID(),
          t,
          logger,
          options,
        )
      ).success,
    ).toBe(false);
    expect(
      (await consumeSignupChallenge({ pendingId }, leadId, t, logger)).success,
    ).toBe(false);
    const signup = await consumeSignupChallenge(
      { pendingId },
      leadId,
      t,
      logger,
      options,
    );
    expect(signup.success).toBe(address.endsWith("@outlook.com"));
  }
  expect(
    (
      await pg.query(
        "SELECT email_verified, email_verification_deferred_for FROM users WHERE email = $1",
        ["deferred-signup@outlook.com"],
      )
    ).rows,
  ).toEqual([
    {
      email_verified: false,
      email_verification_deferred_for: "deferred-signup@outlook.com",
    },
  ]);
});

it("answers a confirmed link replayed from another browser with already confirmed", async () => {
  // Runs after the first test: the tables exist.
  const { consumeSignupChallenge } = await import("./pending");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const signupLead = randomUUID();
  const otherBrowserLead = randomUUID();
  await pg.query("INSERT INTO leads (id) VALUES ($1), ($2)", [
    signupLead,
    otherBrowserLead,
  ]);
  const token = randomUUID();
  await pg.query(
    `INSERT INTO pending_signups
      (lead_id, email, password_hash, locale, signup_ip, token_hash, sent_at, expires_at)
     VALUES ($1, 'replayed-link@example.test', 'fixture', $2, '127.0.0.1', $3, now(), now() + interval '1 minute')`,
    [signupLead, defaultLocale, hashFixtureValue(token)],
  );
  const confirmed = await consumeSignupChallenge(
    { token },
    signupLead,
    t,
    createEndpointLogger(false, defaultLocale),
  );
  expect(confirmed.success).toBe(true);

  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn");
  const info = spyOn(logger, "info");
  const replayed = await consumeSignupChallenge(
    { token },
    otherBrowserLead,
    t,
    logger,
  );
  expect(replayed.success).toBe(false);
  if (replayed.success) {
    return;
  }
  expect(replayed.errorType.errorKey).toBe(
    ErrorResponseTypes.CONFLICT.errorKey,
  );
  expect(replayed.message).toBe(t("confirmation.alreadyConfirmed"));
  expect(hasReportedHttpRefusal(replayed)).toBe(true);
  expect(warn).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.SIGNUP_LINK_ALREADY_CONFIRMED,
    expect.objectContaining({ linkState: "link-confirmed" }),
  );

  // An unknown link from the same browser still gets the generic answer.
  const unknown = await consumeSignupChallenge(
    { token: randomUUID() },
    otherBrowserLead,
    t,
    logger,
  );
  expect(unknown.success).toBe(false);
  if (!unknown.success) {
    expect(unknown.message).toBe(t("confirmation.invalid"));
    // The counted outcome is the record; the HTTP layer adds no second row.
    expect(hasReportedHttpRefusal(unknown)).toBe(true);
  }
  expect(warn).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.SIGNUP_LINK_STALE,
    expect.objectContaining({ reason: "missing", linkState: "none" }),
  );
});

it("logs why a confirmation proof was refused, never what was sent", async () => {
  // Runs after the test above: the tables exist.
  const { consumeSignupChallenge, SignupChallengeRejectReason } =
    await import("./pending");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const logger = createEndpointLogger(false, defaultLocale);
  const warnings: Array<Record<string, string | boolean | number>> = [];
  // Links that expired or match no challenge are counted outcomes, typed
  // codes stay warnings; both carry the same evidence.
  const levels: string[] = [];
  const record = (
    level: string,
    message: string,
    rest: readonly LoggerMetadata[],
  ): void => {
    const [context] = rest;
    if (
      (message === "Signup confirmation challenge rejected" ||
        message === OperationalOutcome.SIGNUP_LINK_STALE ||
        message === OperationalOutcome.SIGNUP_LINK_EXPIRED) &&
      context &&
      typeof context === "object" &&
      !Array.isArray(context) &&
      !(context instanceof Error)
    ) {
      const flat: Record<string, string | boolean | number> = {};
      for (const [key, value] of Object.entries(context)) {
        if (
          typeof value === "string" ||
          typeof value === "boolean" ||
          typeof value === "number"
        ) {
          flat[key] = value;
        }
      }
      warnings.push(flat);
      levels.push(level);
    }
  };
  logger.warn = (message, ...rest): void => record("warn", message, rest);
  logger.info = (message, ...rest): void => record("info", message, rest);
  const leadId = randomUUID();
  await pg.query("INSERT INTO leads (id) VALUES ($1)", [leadId]);
  const insert = async (params: {
    token: string;
    expiresIn: string;
    attempts: number;
  }): Promise<string> => {
    const { rows } = await pg.query<{ id: string }>(
      `INSERT INTO pending_signups
        (lead_id, email, password_hash, locale, signup_ip, token_hash, code_hash,
         attempts, sent_at, expires_at, delivery_failed)
       VALUES ($1, 'reason@example.test', 'fixture', $2, '127.0.0.1', $3, $4,
         $5, now() - interval '2 hours', now() + $6::interval, false)
       RETURNING id`,
      [
        leadId,
        defaultLocale,
        hashFixtureValue(params.token),
        hashFixtureValue("not-the-code"),
        params.attempts,
        params.expiresIn,
      ],
    );
    return rows[0]?.id ?? "";
  };
  const refuse = async (proof: {
    token?: string;
    pendingId?: string;
    code?: string;
  }): Promise<string> => {
    const result = await consumeSignupChallenge(proof, leadId, t, logger);
    expect(result.success).toBe(false);
    if (result.success) {
      return "";
    }
    const reason = String(warnings.at(-1)?.reason ?? "");
    // One generic answer, except a wrong code with guesses left: that one
    // points at the newest email (a resend replaces earlier codes).
    expect(result.message).toBe(
      reason === SignupChallengeRejectReason.MISMATCH
        ? t("confirmation.wrongCode")
        : t("confirmation.invalid"),
    );
    return reason;
  };

  expect(await refuse({ token: randomUUID() })).toBe(
    SignupChallengeRejectReason.MISSING,
  );
  expect(warnings.at(-1)).toMatchObject({ linkState: "none" });
  expect(warnings.at(-1)).not.toHaveProperty("latestSignupEvent");
  await pg.query(
    "INSERT INTO signup_events (lead_id, pending_id, type, occurred_at) VALUES ($1, $2, $3, now() - interval '1 minute')",
    [leadId, randomUUID(), SignupEventType.EXPIRED],
  );
  expect(await refuse({ token: randomUUID() })).toBe(
    SignupChallengeRejectReason.MISSING,
  );
  const missingLinkWarning = warnings.at(-1);
  expect(missingLinkWarning).toMatchObject({
    linkState: "none",
    latestSignupEvent: SignupEventType.EXPIRED,
  });
  expect(missingLinkWarning?.latestSignupEventAgeMs).toBeGreaterThanOrEqual(
    60_000,
  );
  const expired = await insert({
    token: randomUUID(),
    expiresIn: "-1 minute",
    attempts: 0,
  });
  expect(await refuse({ pendingId: expired, code: "123456" })).toBe(
    SignupChallengeRejectReason.EXPIRED,
  );
  expect(warnings.at(-1)).toEqual(
    expect.objectContaining({
      challengeType: "code",
      enteredCodeShape: "six-digits",
      attemptNumber: 1,
      codeAgeMs: expect.any(Number),
      codeDeliveryFailed: false,
      codeMailState: "no-relay-receipt",
      expiredForMs: expect.any(Number),
    }),
  );
  expect(warnings.at(-1)?.expiredForMs).toBeGreaterThanOrEqual(60_000);
  const exhausted = await insert({
    token: randomUUID(),
    expiresIn: "10 minutes",
    attempts: 5,
  });
  expect(await refuse({ pendingId: exhausted, code: "123456" })).toBe(
    SignupChallengeRejectReason.EXHAUSTED,
  );
  const guessed = await insert({
    token: randomUUID(),
    expiresIn: "10 minutes",
    attempts: 0,
  });
  expect(await refuse({ pendingId: guessed, code: "123456" })).toBe(
    SignupChallengeRejectReason.MISMATCH,
  );
  expect(
    (
      await pg.query<{ attempts: number }>(
        "SELECT attempts FROM pending_signups WHERE id = $1",
        [guessed],
      )
    ).rows[0]?.attempts,
  ).toBe(1);

  expect(warnings).toHaveLength(5);
  const allowed = new Set([
    "signupForm",
    "challengeType",
    "hasPendingId",
    "hasMatchingPendingRow",
    "reason",
    // Shape of a typed code, never the code itself.
    "enteredCodeShape",
    "submittedProof",
    "enteredCodeLength",
    "attemptNumber",
    "attemptRecorded",
    "codeAgeMs",
    "expiredForMs",
    "codeDeliveryFailed",
    "codeMailState",
    // What the browser's lead has when a link matches nothing.
    "linkState",
    "latestSignupEvent",
    "latestSignupEventAgeMs",
  ]);
  for (const warning of warnings) {
    for (const key of Object.keys(warning)) {
      expect(allowed.has(key)).toBe(true);
    }
    expect(Object.values(warning)).not.toContain("123456");
  }
  expect(warnings.at(-1)?.enteredCodeShape).toBe("six-digits");
  expect(warnings.at(-1)?.attemptRecorded).toBe(true);
  expect(warnings[0]?.linkState).toBe("none");
  expect(warnings[0]?.hasMatchingPendingRow).toBe(false);
  // The two unknown links are counted; expired, exhausted and wrong codes warn.
  expect(levels).toEqual(["info", "info", "warn", "warn", "warn"]);
  expect(warnings.at(-1)?.hasMatchingPendingRow).toBe(true);
});

it("sends a signup form with a missing code challenge back to the start", async () => {
  const { consumeSignupChallenge } = await import("./pending");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const logger = createEndpointLogger(false, defaultLocale);
  const leadId = randomUUID();
  await pg.query("INSERT INTO leads (id) VALUES ($1)", [leadId]);

  for (const proof of [
    { code: "123456" },
    { code: "123456", pendingId: randomUUID() },
  ]) {
    const browser = await consumeSignupChallenge(proof, leadId, t, logger, {
      signupForm: true,
    });
    expect(browser).toMatchObject({
      success: false,
      message: t("confirmation.expired"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    const direct = await consumeSignupChallenge(proof, leadId, t, logger);
    expect(direct).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.INVALID_TOKEN_ERROR,
    });
  }
});

it("distinguishes resend cooldown from hourly budgets without consuming more sends", async () => {
  const { issueSignupChallenge } = await import("./pending");
  const leadId = randomUUID();
  await pg.query("INSERT INTO leads (id) VALUES ($1)", [leadId]);
  const input = {
    leadId,
    email: "fixture@example.invalid",
    passwordHash: "fixture",
    privateName: "Fixture",
    publicName: "Fixture",
    subscribeToNewsletter: false,
    locale: defaultLocale,
  };
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation((): void => undefined);
  const deliver = mock(async () => "fixture");
  const issue = (): Promise<ResponseType<PendingSignup>> =>
    issueSignupChallenge(
      input,
      null,
      null,
      logger,
      scopedTranslation.scopedT(defaultLocale).t,
      deliver,
    );
  const first = await issue();
  expect(first.success).toBe(true);
  expect((await issue()).success).toBe(false);
  expect(warn).toHaveBeenLastCalledWith(
    "Signup confirmation send rate limited",
    {
      limits: ["email-cooldown"],
      retryAfterMs: expect.any(Number),
      replacingChallenge: false,
    },
  );
  if (first.success) {
    const reminder = await issueSignupChallenge(
      input,
      first.data,
      null,
      logger,
      scopedTranslation.scopedT(defaultLocale).t,
      deliver,
    );
    expect(reminder.success).toBe(false);
    expect(warn).toHaveBeenLastCalledWith(
      "Signup confirmation send rate limited",
      {
        limits: ["email-cooldown"],
        retryAfterMs: expect.any(Number),
        replacingChallenge: true,
        pendingId: first.data.id,
      },
    );
  }
  await pg.query(
    `INSERT INTO signup_mail_attempts (scope, sent_at)
     SELECT $1, now() - interval '30 minutes' + n * interval '1 minute'
     FROM generate_series(1, 5) AS n`,
    [`lead:${leadId}`],
  );
  expect((await issue()).success).toBe(false);
  expect(warn).toHaveBeenLastCalledWith(
    "Signup confirmation send rate limited",
    {
      limits: ["email-cooldown", "lead-hourly"],
      retryAfterMs: expect.any(Number),
      replacingChallenge: false,
    },
  );
  const hourlyEvidence = warn.mock.calls.at(-1)?.[1];
  expect(
    hourlyEvidence &&
      typeof hourlyEvidence === "object" &&
      "retryAfterMs" in hourlyEvidence
      ? hourlyEvidence.retryAfterMs
      : null,
  ).toBeWithin(1_900_000, 1_930_000);
  expect(deliver).toHaveBeenCalledTimes(1);
  expect(
    (
      await pg.query<{ count: number }>(
        "SELECT count(*)::int AS count FROM signup_mail_attempts",
      )
    ).rows[0]?.count,
  ).toBe(7);
});

it("limits signup code sends across leads and Gmail spellings until delivery feedback can arrive", async () => {
  const { issueSignupChallenge } = await import("./pending");
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const deliver = mock(async () => "fixture");
  const leadId = randomUUID();
  await pg.query("INSERT INTO leads (id) VALUES ($1)", [leadId]);
  await pg.query(
    `INSERT INTO signup_mail_attempts (scope, sent_at) VALUES
      ('email:windowtest@gmail.com', now() - interval '3 hours'),
      ('email:windowtest@gmail.com', now() - interval '2 hours')`,
  );
  const result = await issueSignupChallenge(
    {
      email: "window.test+alias@gmail.com",
      leadId,
      passwordHash: "fixture",
      privateName: "Fixture",
      publicName: "Fixture",
      subscribeToNewsletter: false,
      locale: defaultLocale,
    },
    null,
    null,
    logger,
    t,
    deliver,
  );
  expect(result).toMatchObject({
    success: false,
    message: t("confirmation.cooldown"),
  });
  expect(deliver).not.toHaveBeenCalled();
  await pg.query(
    "DELETE FROM signup_mail_attempts WHERE scope = 'email:windowtest@gmail.com'",
  );
});

it("counts a browser resend inside the cooldown after an accepted mail", async () => {
  // Prod 2026-12-08 i_KEJX + 5LWqJ6: the code mail was accepted, the person
  // asked for another one 56 s later and got "wait before asking for another
  // code". The cooldown is the designed answer, not a fault.
  const { issueSignupChallenge } = await import("./pending");
  const { setHttpSecurityContext } =
    await import("next-vibe/logger/security-event");
  const leadId = randomUUID();
  await pg.query("INSERT INTO leads (id) VALUES ($1)", [leadId]);
  const input = {
    leadId,
    email: `cooldown-${leadId}@example.invalid`,
    passwordHash: "fixture",
    privateName: "Fixture",
    publicName: "Fixture",
    subscribeToNewsletter: false,
    locale: defaultLocale,
  };
  const deliver = mock(async () => "fixture");
  const t = scopedTranslation.scopedT(defaultLocale).t;
  const first = await issueSignupChallenge(
    input,
    null,
    null,
    createEndpointLogger(false, defaultLocale),
    t,
    deliver,
  );
  expect(first.success).toBe(true);
  if (!first.success) {
    return;
  }
  const browserLogger = (): ReturnType<typeof createEndpointLogger> => {
    const logger = createEndpointLogger(false, defaultLocale);
    const request = new NextRequest(
      "https://example.test/api/en-US/user/public/login",
      {
        method: "POST",
        headers: { "sec-fetch-site": "same-origin" },
      },
    );
    setHttpSecurityContext(logger, request.headers, undefined, request);
    return logger;
  };

  const accepted = browserLogger();
  const info = spyOn(accepted, "info").mockImplementation(() => undefined);
  const warn = spyOn(accepted, "warn").mockImplementation(() => undefined);
  const cooldown = await issueSignupChallenge(
    input,
    { ...first.data, messageId: "accepted-fixture" },
    null,
    accepted,
    t,
    deliver,
  );
  expect(cooldown.success).toBe(false);
  expect(!cooldown.success && hasReportedHttpRefusal(cooldown)).toBe(true);
  expect(info).toHaveBeenCalledWith(
    "Signup confirmation send rate limited",
    expect.objectContaining({ limits: ["email-cooldown"] }),
  );
  expect(warn).not.toHaveBeenCalled();

  const otherAddress = browserLogger();
  const otherAddressWarn = spyOn(otherAddress, "warn").mockImplementation(
    () => undefined,
  );
  const otherAddressCooldown = await issueSignupChallenge(
    input,
    {
      ...first.data,
      email: "other-recipient@example.test",
      messageId: "accepted-fixture",
    },
    null,
    otherAddress,
    t,
    deliver,
  );
  expect(otherAddressCooldown.success).toBe(false);
  expect(otherAddressWarn).toHaveBeenCalledWith(
    "Signup confirmation send rate limited",
    expect.objectContaining({ limits: ["email-cooldown"] }),
  );

  // Prod 2026-12-14 0iVkQi_3p7fbHhaP: fresh browser lead re-submitting the
  // same address within 60 s after an accepted send (previous === null) is
  // still a normal browser cooldown refusal once the pending row has a
  // messageId, not a fault.
  const otherLeadId = randomUUID();
  await pg.query("INSERT INTO leads (id) VALUES ($1)", [otherLeadId]);
  await pg.query("UPDATE pending_signups SET message_id = $1 WHERE id = $2", [
    "accepted-fixture",
    first.data.id,
  ]);
  const freshLeadLogger = browserLogger();
  const freshLeadInfo = spyOn(freshLeadLogger, "info").mockImplementation(
    () => undefined,
  );
  const freshLeadWarn = spyOn(freshLeadLogger, "warn").mockImplementation(
    () => undefined,
  );
  const freshLeadCooldown = await issueSignupChallenge(
    { ...input, leadId: otherLeadId },
    null,
    null,
    freshLeadLogger,
    t,
    deliver,
  );
  expect(freshLeadCooldown.success).toBe(false);
  expect(freshLeadInfo).toHaveBeenCalledWith(
    "Signup confirmation send rate limited",
    expect.objectContaining({
      limits: ["email-cooldown"],
      replacingChallenge: false,
    }),
  );
  expect(freshLeadWarn).not.toHaveBeenCalled();

  // The last mail never arrived: the refusal stays visible.
  const undelivered = browserLogger();
  const undeliveredWarn = spyOn(undelivered, "warn").mockImplementation(
    () => undefined,
  );
  const failedMail = await issueSignupChallenge(
    input,
    { ...first.data, messageId: null, deliveryFailed: true },
    null,
    undelivered,
    t,
    deliver,
  );
  expect(failedMail.success).toBe(false);
  expect(!failedMail.success && hasReportedHttpRefusal(failedMail)).toBe(true);
  expect(undeliveredWarn).toHaveBeenCalledWith(
    "Signup confirmation send rate limited",
    expect.objectContaining({ limits: ["email-cooldown"] }),
  );
  expect(deliver).toHaveBeenCalledTimes(1);
});

it("counts a second spelling of an inbox whose code was just confirmed", async () => {
  const { issueSignupChallenge } = await import("./pending");
  const { setHttpSecurityContext } =
    await import("next-vibe/logger/security-event");
  const refuse = async (
    inbox: string,
    account: { verified: boolean; age: string } | null,
  ): Promise<{ counted: number; warned: number }> => {
    const leadId = randomUUID();
    await pg.query("INSERT INTO leads (id) VALUES ($1)", [leadId]);
    await pg.query(
      "INSERT INTO signup_mail_attempts (scope, sent_at) VALUES ($1, now() - interval '30 seconds')",
      [`email:${inbox}@gmail.com`],
    );
    if (account) {
      await pg.query(
        `INSERT INTO users (id, email, email_verified, created_at)
         VALUES ($1, $2, $3, now() - $4::interval)`,
        [randomUUID(), `${inbox}@gmail.com`, account.verified, account.age],
      );
    }
    const logger = createEndpointLogger(false, defaultLocale);
    const request = new NextRequest(
      "https://example.test/api/en-US/user/public/signup",
      { method: "POST", headers: { "sec-fetch-site": "same-origin" } },
    );
    setHttpSecurityContext(logger, request.headers, undefined, request);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const deliver = mock(async () => "fixture");
    const refused = await issueSignupChallenge(
      {
        leadId,
        email: `${inbox.slice(0, 3)}.${inbox.slice(3)}@gmail.com`,
        passwordHash: "fixture",
        privateName: "Fixture",
        publicName: "Fixture",
        subscribeToNewsletter: false,
        locale: defaultLocale,
      },
      null,
      null,
      logger,
      scopedTranslation.scopedT(defaultLocale).t,
      deliver,
    );
    expect(refused.success).toBe(false);
    expect(deliver).not.toHaveBeenCalled();
    const named = (calls: [message: string, ...metadata: LoggerMetadata[]][]): number =>
      calls.filter(
        ([message]) => message === "Signup confirmation send rate limited",
      ).length;
    return {
      counted: named(info.mock.calls),
      warned: named(warn.mock.calls),
    };
  };

  expect(
    await refuse("spellingone", { verified: true, age: "20 seconds" }),
  ).toEqual({ counted: 1, warned: 0 });
  // Nothing shows that the code arrived: the refusal stays visible.
  const warned = { counted: 0, warned: 1 };
  expect(await refuse("spellingtwo", null)).toEqual(warned);
  expect(
    await refuse("spellingthree", { verified: false, age: "20 seconds" }),
  ).toEqual(warned);
  expect(
    await refuse("spellingfour", { verified: true, age: "1 day" }),
  ).toEqual(warned);
});

it("counts an hourly refusal of another account after this browser confirmed one", async () => {
  // Prod 2026-12-08 BVR6c7 + k__nGB: one browser lead confirmed accounts at
  // 23:22 and 23:49; its next address was refused by the hourly budget.
  const { issueSignupChallenge } = await import("./pending");
  const { setHttpSecurityContext } =
    await import("next-vibe/logger/security-event");
  const t = scopedTranslation.scopedT(defaultLocale).t;
  const browserLogger = (): ReturnType<typeof createEndpointLogger> => {
    const logger = createEndpointLogger(false, defaultLocale);
    const request = new NextRequest(
      "https://example.test/api/en-US/user/public/signup",
      {
        method: "POST",
        headers: { "sec-fetch-site": "same-origin" },
      },
    );
    setHttpSecurityContext(logger, request.headers, undefined, request);
    return logger;
  };
  const refuse = async (
    confirmedAccount: boolean,
  ): Promise<{
    reported: boolean;
    counted: boolean;
    sendLimited: boolean;
    warned: boolean;
  }> => {
    const leadId = randomUUID();
    await pg.query("INSERT INTO leads (id) VALUES ($1)", [leadId]);
    if (confirmedAccount) {
      const userId = randomUUID();
      await pg.query("INSERT INTO users (id) VALUES ($1)", [userId]);
      await pg.query(
        `INSERT INTO user_lead_links (user_id, lead_id, link_reason, created_at)
         VALUES ($1, $2, 'signup', now() - interval '10 minutes')`,
        [userId, leadId],
      );
    }
    await pg.query(
      `INSERT INTO signup_mail_attempts (scope, sent_at)
       SELECT $1, now() - interval '40 minutes' + n * interval '1 minute'
       FROM generate_series(1, 5) AS n`,
      [`lead:${leadId}`],
    );
    const logger = browserLogger();
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const refused = await issueSignupChallenge(
      {
        leadId,
        email: `repeat-${leadId}@example.invalid`,
        passwordHash: "fixture",
        privateName: "Fixture",
        publicName: "Fixture",
        subscribeToNewsletter: false,
        locale: defaultLocale,
      },
      null,
      null,
      logger,
      t,
      mock(async () => "fixture"),
    );
    expect(refused.success).toBe(false);
    return {
      reported: !refused.success && hasReportedHttpRefusal(refused),
      counted: info.mock.calls.some(
        ([message]) =>
          message === OperationalOutcome.SIGNUP_REPEAT_ACCOUNT_RATE_LIMITED,
      ),
      sendLimited: info.mock.calls.some(
        ([message]) => message === OperationalOutcome.SIGNUP_SEND_RATE_LIMITED,
      ),
      warned: warn.mock.calls.some(
        ([message]) => message === "Signup confirmation send rate limited",
      ),
    };
  };

  const repeat = await refuse(true);
  expect(repeat).toEqual({
    reported: true,
    counted: true,
    sendLimited: false,
    warned: false,
  });

  // No confirmed account and no failed delivery: the budget's designed
  // answer to a browser, counted as its own outcome (prod df640990).
  const first = await refuse(false);
  expect(first).toEqual({
    reported: true,
    counted: false,
    sendLimited: true,
    warned: false,
  });
});

it("counts a scripted signup refused by the hourly budget and keeps the browser warning", async () => {
  // Prod 2026-12-09 03:55 aZPkt5 + BVR6c7 + k__nGB: an HTTP tool user agent
  // scripted five throwaway signups in 13 s from one address and lead, then
  // its next POSTs were refused by ip-hourly and lead-hourly. No mail left,
  // no account was created: the budget gave the designed answer.
  const { issueSignupChallenge } = await import("./pending");
  const { setHttpSecurityContext } =
    await import("next-vibe/logger/security-event");
  const t = scopedTranslation.scopedT(defaultLocale).t;
  const refuse = async (
    headers: Record<string, string>,
  ): Promise<{ reported: boolean; counted: boolean; warned: boolean }> => {
    const leadId = randomUUID();
    await pg.query("INSERT INTO leads (id) VALUES ($1)", [leadId]);
    await pg.query(
      `INSERT INTO signup_mail_attempts (scope, sent_at)
       SELECT $1, now() - interval '40 minutes' + n * interval '1 minute'
       FROM generate_series(1, 5) AS n`,
      [`lead:${leadId}`],
    );
    const logger = createEndpointLogger(false, defaultLocale);
    const request = new NextRequest(
      "https://example.test/api/en-US/user/public/signup",
      {
        method: "POST",
        headers,
      },
    );
    setHttpSecurityContext(logger, request.headers, undefined, request);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const deliver = mock(async () => "fixture");
    const refused = await issueSignupChallenge(
      {
        leadId,
        email: `script-${leadId}@example.invalid`,
        passwordHash: "fixture",
        privateName: "Fixture",
        publicName: "Fixture",
        subscribeToNewsletter: false,
        locale: defaultLocale,
      },
      null,
      null,
      logger,
      t,
      deliver,
    );
    expect(refused.success).toBe(false);
    expect(deliver).not.toHaveBeenCalled();
    return {
      reported: !refused.success && hasReportedHttpRefusal(refused),
      counted: info.mock.calls.some(
        ([message]) =>
          message === OperationalOutcome.HTTP_TOOL_REQUEST_REJECTED,
      ),
      warned: warn.mock.calls.some(
        ([message]) => message === "Signup confirmation send rate limited",
      ),
    };
  };

  expect(
    await refuse({ "user-agent": "python-requests/2.32.3", cookie: "a=b" }),
  ).toEqual({
    reported: true,
    counted: true,
    warned: false,
  });
  // A browser over the budget with no failed delivery behind it gets the
  // budget's answer, counted as SIGNUP_SEND_RATE_LIMITED, not a warning.
  expect(
    await refuse({
      "user-agent":
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      "sec-fetch-site": "same-origin",
      "sec-fetch-mode": "cors",
      "sec-fetch-dest": "empty",
    }),
  ).toEqual({ reported: true, counted: false, warned: false });
});

it("counts email-window refusal when correcting a bounced challenge to a different address", async () => {
  // Prod 2026-12-20 TB05gDMa7q2TOE1t: user's first address bounced
  // (bounceMailboxMissing), then they edited the email to a different address
  // that had already hit its email-window budget. The bounce belonged to the
  // old address, not the new one.
  const { issueSignupChallenge } = await import("./pending");
  const { OperationalOutcome } =
    await import("next-vibe/logger/operational-outcomes");
  const { setHttpSecurityContext } =
    await import("next-vibe/logger/security-event");
  const leadId = randomUUID();
  await pg.query("INSERT INTO leads (id) VALUES ($1)", [leadId]);
  const deliver = mock(async () => "fixture");
  const t = scopedTranslation.scopedT(defaultLocale).t;
  const oldEmail = `bounced-${leadId}@example.invalid`;
  const newEmail = `windowed-${leadId}@example.invalid`;
  const first = await issueSignupChallenge(
    {
      leadId,
      email: oldEmail,
      passwordHash: "fixture",
      privateName: "Fixture",
      publicName: "Fixture",
      subscribeToNewsletter: false,
      locale: defaultLocale,
    },
    null,
    null,
    createEndpointLogger(false, defaultLocale),
    t,
    deliver,
  );
  expect(first.success).toBe(true);
  if (!first.success) {
    return;
  }
  await pg.query(
    `INSERT INTO signup_mail_attempts (scope, sent_at) VALUES
      ($1, now() - interval '3 hours'),
      ($1, now() - interval '2 hours')`,
    [`email:${newEmail}`],
  );
  const logger = createEndpointLogger(false, defaultLocale);
  const request = new NextRequest("https://example.test/api/en-US/signup", {
    method: "PATCH",
    headers: {
      "user-agent":
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      "sec-fetch-site": "same-origin",
      "sec-fetch-mode": "cors",
      "sec-fetch-dest": "empty",
    },
  });
  setHttpSecurityContext(logger, request.headers, undefined, request);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);

  const refused = await issueSignupChallenge(
    {
      leadId,
      email: newEmail,
      passwordHash: "fixture",
      privateName: "Fixture",
      publicName: "Fixture",
      subscribeToNewsletter: false,
      locale: defaultLocale,
    },
    { ...first.data, bounced: true },
    null,
    logger,
    t,
    deliver,
  );
  expect(refused.success).toBe(false);
  expect(
    info.mock.calls.some(
      ([message]) => message === OperationalOutcome.SIGNUP_SEND_RATE_LIMITED,
    ),
  ).toBe(true);
  expect(warn).not.toHaveBeenCalled();
});

it("limits the codes of a forwarding domain until somebody there really uses the app", async () => {
  const { issueSignupChallenge } = await import("./pending");
  const { MAX_NEW_MAIL_DOMAIN_SENDS } = await import("./mail-domain-budget");
  const { setMxResolverForTests } = await import("./disposable-mx");
  const t = scopedTranslation.scopedT(defaultLocale).t;
  const deliver = mock(async () => "fixture-msg-id");
  const logger = createEndpointLogger(false, defaultLocale);
  spyOn(logger, "warn").mockImplementation(() => undefined);
  setMxResolverForTests(async (domain) =>
    domain === "company.example"
      ? ["alt1.aspmx.l.google.com"]
      : ["route1.mx.cloudflare.net", "route2.mx.cloudflare.net"],
  );
  let caller = 0;
  const ask = async (
    domain: string,
  ): ReturnType<typeof issueSignupChallenge> => {
    const leadId = randomUUID();
    caller += 1;
    await pg.query("INSERT INTO leads (id) VALUES ($1)", [leadId]);
    return await issueSignupChallenge(
      {
        leadId,
        email: `${leadId}@${domain}`,
        passwordHash: "fixture",
        privateName: "Fixture",
        publicName: "Fixture",
        subscribeToNewsletter: false,
        locale: defaultLocale,
      },
      null,
      `192.0.2.${caller}`,
      logger,
      t,
      deliver,
    );
  };
  try {
    const known = randomUUID();
    await pg.query("INSERT INTO users (id, email) VALUES ($1, $2)", [
      known,
      "owner@known.example",
    ]);
    await pg.query(
      "INSERT INTO chat_threads (user_id, created_at) VALUES ($1, now()), ($1, now() - interval '3 days')",
      [known],
    );
    const domains = ["new.example", "known.example", "company.example"];
    for (let i = 0; i < MAX_NEW_MAIL_DOMAIN_SENDS; i++) {
      for (const domain of domains) {
        expect((await ask(domain)).success).toBe(true);
      }
    }
    const refused = await ask("NEW.example");
    expect(refused.success).toBe(false);
    if (!refused.success) {
      expect(refused.message).toBe(
        t("confirmation.mailServiceFull", { domain: "new.example" }),
      );
    }
    // Other domains, used or run by a mailbox provider, are not affected.
    expect((await ask("other.example")).success).toBe(true);
    expect((await ask("known.example")).success).toBe(true);
    expect((await ask("company.example")).success).toBe(true);
  } finally {
    setMxResolverForTests(null);
  }
});

it("limits the codes of all unused forwarding domains together, and nobody else's", async () => {
  const { issueSignupChallenge } = await import("./pending");
  const { MAX_NEW_MAIL_DOMAINS_SENDS } = await import("./mail-domain-budget");
  const { setMxResolverForTests } = await import("./disposable-mx");
  const t = scopedTranslation.scopedT(defaultLocale).t;
  const deliver = mock(async () => "fixture-msg-id");
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  setMxResolverForTests(async (domain) =>
    domain === "company.example"
      ? ["alt1.aspmx.l.google.com"]
      : ["route1.mx.cloudflare.net", "route2.mx.cloudflare.net"],
  );
  await pg.query("DELETE FROM signup_mail_attempts");
  let caller = 0;
  const ask = async (
    domain: string,
  ): ReturnType<typeof issueSignupChallenge> => {
    const leadId = randomUUID();
    caller += 1;
    await pg.query("INSERT INTO leads (id) VALUES ($1)", [leadId]);
    return await issueSignupChallenge(
      {
        leadId,
        email: `${leadId}@${domain}`,
        passwordHash: "fixture",
        privateName: "Fixture",
        publicName: "Fixture",
        subscribeToNewsletter: false,
        locale: defaultLocale,
      },
      null,
      `203.0.113.${caller}`,
      logger,
      t,
      deliver,
    );
  };
  try {
    const owner = randomUUID();
    await pg.query("INSERT INTO users (id, email) VALUES ($1, $2)", [
      owner,
      "owner@in-use.example",
    ]);
    await pg.query(
      "INSERT INTO chat_threads (user_id, created_at) VALUES ($1, now()), ($1, now() - interval '3 days')",
      [owner],
    );
    for (let i = 0; i < MAX_NEW_MAIL_DOMAINS_SENDS; i++) {
      expect((await ask(`wave-${i}.example`)).success).toBe(true);
      // Domains in use and mailbox providers do not count.
      if (i < 3) {
        expect((await ask("in-use.example")).success).toBe(true);
      }
    }
    const refused = await ask("wave-next.example");
    expect(refused.success).toBe(false);
    if (!refused.success) {
      expect(refused.message).toBe(
        t("confirmation.mailServiceFull", { domain: "wave-next.example" }),
      );
    }
    expect(warn).toHaveBeenLastCalledWith(
      "Signup confirmation send rate limited",
      expect.objectContaining({ limits: ["maildomains-hourly"] }),
    );
    expect((await ask("in-use.example")).success).toBe(true);
    expect((await ask("company.example")).success).toBe(true);

    await pg.query(
      "UPDATE signup_mail_attempts SET sent_at = sent_at - interval '61 minutes'",
    );
    expect((await ask("wave-next.example")).success).toBe(true);
  } finally {
    setMxResolverForTests(null);
    await pg.query("DELETE FROM signup_mail_attempts");
  }
});

it("sends a code to everybody on a throwaway mail service, whatever the number", async () => {
  const { issueSignupChallenge, MAX_MAIL_NETWORK_SENDS } =
    await import("./pending");
  const { setMxResolverForTests } = await import("./disposable-mx");
  const t = scopedTranslation.scopedT(defaultLocale).t;
  const deliver = mock(async () => "fixture-msg-id");
  setMxResolverForTests(async () => ["mx.smtp.is"]);
  try {
    for (let i = 0; i < MAX_MAIL_NETWORK_SENDS + 4; i++) {
      const leadId = randomUUID();
      await pg.query("INSERT INTO leads (id) VALUES ($1)", [leadId]);
      const sent = await issueSignupChallenge(
        {
          leadId,
          email: `${leadId}@rotating-${i % 2}.example`,
          passwordHash: "fixture",
          privateName: "Fixture",
          publicName: "Fixture",
          subscribeToNewsletter: false,
          locale: defaultLocale,
        },
        null,
        `192.0.2.${100 + i}`,
        createEndpointLogger(false, defaultLocale),
        t,
        deliver,
      );
      expect(sent.success).toBe(true);
    }
    expect(deliver).toHaveBeenCalledTimes(MAX_MAIL_NETWORK_SENDS + 4);
  } finally {
    setMxResolverForTests(null);
  }
});

it("throttles OTP sends per shared catch-all mail network across rotating domains, leads and IPs without affecting real users", async () => {
  // Prod 2026-12-20 04:00Z: 403 OTP mails to rotating .biz.id/.my.id/.web.id
  // domains over Cloudflare Email Routing filled hi@'s Mailcow outbound
  // ratelimit and queued real users' OTPs behind them.
  const { issueSignupChallenge, MAX_MAIL_NETWORK_SENDS } =
    await import("./pending");
  const { setMxResolverForTests } = await import("./disposable-mx");
  const t = scopedTranslation.scopedT(defaultLocale).t;
  const deliver = mock(async () => "fixture-msg-id");
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  setMxResolverForTests(async (domain) =>
    /\.(?:biz|my|web)\.id$/.test(domain)
      ? ["route1.mx.cloudflare.net", "route2.mx.cloudflare.net"]
      : ["alt1.aspmx.l.google.com"],
  );
  try {
    for (let i = 0; i < MAX_MAIL_NETWORK_SENDS; i++) {
      const leadId = randomUUID();
      await pg.query("INSERT INTO leads (id) VALUES ($1)", [leadId]);
      const res = await issueSignupChallenge(
        {
          leadId,
          email: `farm.${i}@domain-${i}.biz.id`,
          passwordHash: "fixture",
          privateName: "Fixture",
          publicName: "Fixture",
          subscribeToNewsletter: false,
          locale: defaultLocale,
        },
        null,
        `198.51.100.${10 + i}`,
        logger,
        t,
        deliver,
      );
      expect(res.success).toBe(true);
    }
    expect(deliver).toHaveBeenCalledTimes(MAX_MAIL_NETWORK_SENDS);

    // Next rotating domain + lead + IP on the same catch-all family is paced.
    const throttledLead = randomUUID();
    await pg.query("INSERT INTO leads (id) VALUES ($1)", [throttledLead]);
    const throttled = await issueSignupChallenge(
      {
        leadId: throttledLead,
        email: "farm.over@brand-new-domain.my.id",
        passwordHash: "fixture",
        privateName: "Fixture",
        publicName: "Fixture",
        subscribeToNewsletter: false,
        locale: defaultLocale,
      },
      null,
      "203.0.113.77",
      logger,
      t,
      deliver,
    );
    expect(throttled.success).toBe(false);
    expect(deliver).toHaveBeenCalledTimes(MAX_MAIL_NETWORK_SENDS);
    expect(warn).toHaveBeenLastCalledWith(
      "Signup confirmation send rate limited",
      expect.objectContaining({
        limits: ["mailnet-hourly"],
        mailNetworkAttempts: MAX_MAIL_NETWORK_SENDS,
        mailNetworkLimit: MAX_MAIL_NETWORK_SENDS,
        previousChallengeForAddress: false,
        previousRelayAccepted: false,
        previousDeliveryFailed: null,
      }),
    );

    // A real user on Gmail in the same minute is completely unaffected.
    const realLead = randomUUID();
    await pg.query("INSERT INTO leads (id) VALUES ($1)", [realLead]);
    const realUser = await issueSignupChallenge(
      {
        leadId: realLead,
        email: `real-${realLead}@gmail.com`,
        passwordHash: "fixture",
        privateName: "Fixture",
        publicName: "Fixture",
        subscribeToNewsletter: false,
        locale: defaultLocale,
      },
      null,
      "203.0.113.88",
      logger,
      t,
      deliver,
    );
    expect(realUser.success).toBe(true);
    expect(deliver).toHaveBeenCalledTimes(MAX_MAIL_NETWORK_SENDS + 1);
  } finally {
    setMxResolverForTests(null);
  }
});

it("defers a due reminder without charging the budget and sends once when it clears", async () => {
  const { SignupReminderRepository } =
    await import("../../signup-reminder/repository");
  const { scopedTranslation: reminderTranslation } =
    await import("../../signup-reminder/i18n");
  const { issueSignupChallenge } = await import("./pending");
  const leadId = randomUUID();
  await pg.query("INSERT INTO leads (id) VALUES ($1)", [leadId]);
  const input = {
    leadId,
    email: "reminder-budget@example.invalid",
    passwordHash: "fixture",
    privateName: "Fixture",
    publicName: "Fixture",
    subscribeToNewsletter: false,
    locale: defaultLocale,
  };
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation((): void => undefined);
  const info = spyOn(logger, "info").mockImplementation((): void => undefined);
  const first = await issueSignupChallenge(
    input,
    null,
    null,
    logger,
    scopedTranslation.scopedT(defaultLocale).t,
    async () => "first-fixture",
  );
  if (!first.success) {
    return expect.unreachable(first.message);
  }
  await pg.query(
    "UPDATE pending_signups SET sent_at = now() - interval '53 minutes' WHERE id = $1",
    [first.data.id],
  );
  const scope = `lead:${leadId}`;
  await pg.query(
    `INSERT INTO signup_mail_attempts (scope, sent_at)
     SELECT $1, now() - interval '8 minutes' + n * interval '1 minute'
     FROM generate_series(1, 4) AS n`,
    [scope],
  );
  const run = () =>
    SignupReminderRepository.sendDueReminders(
      { batchSize: 50, dryRun: false },
      logger,
      reminderTranslation.scopedT(defaultLocale).t,
      async () => "reachable",
    );
  sendSignupReminder.mockClear();

  expect(await run()).toMatchObject({
    success: true,
    data: { candidates: 1, skipped: 1, sent: 0, failed: 0 },
  });
  expect(warn).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.SIGNUP_REMINDER_DEFERRED,
    {
      pendingId: first.data.id,
      retryAt: expect.any(String),
      retryEligibleUntil: expect.any(String),
    },
  );
  expect(sendSignupReminder).not.toHaveBeenCalled();
  const afterDeferral = await pg.query<{
    mail_attempts: number;
    reminder_claims: number;
  }>(
    `SELECT
       (SELECT count(*)::int FROM signup_mail_attempts WHERE scope = $1) AS mail_attempts,
       (SELECT count(*)::int FROM signup_events WHERE pending_id = $2 AND dedupe_key IS NOT NULL) AS reminder_claims`,
    [scope, first.data.id],
  );
  expect(afterDeferral.rows).toEqual([
    { mail_attempts: 5, reminder_claims: 0 },
  ]);

  await pg.query(
    "UPDATE signup_mail_attempts SET sent_at = now() - interval '61 minutes' WHERE scope IN ($1, $2)",
    [scope, `email:${input.email}`],
  );
  expect(await run()).toMatchObject({
    success: true,
    data: { candidates: 1, skipped: 0, sent: 1, failed: 0 },
  });
  expect(await run()).toMatchObject({
    success: true,
    data: { candidates: 0, sent: 0 },
  });
  expect(sendSignupReminder).toHaveBeenCalledTimes(1);
});

it("replaces one undelivered confirmation mail once, whatever its age", async () => {
  const { SignupReminderRepository } =
    await import("../../signup-reminder/repository");
  const { scopedTranslation: reminderTranslation } =
    await import("../../signup-reminder/i18n");
  const { issueSignupChallenge } = await import("./pending");
  const logger = createEndpointLogger(false, defaultLocale);
  const leadId = randomUUID();
  await pg.query("INSERT INTO leads (id) VALUES ($1)", [leadId]);
  const issued = await issueSignupChallenge(
    {
      leadId,
      email: "undelivered@example.invalid",
      passwordHash: "fixture",
      privateName: "Fixture",
      publicName: "Fixture",
      subscribeToNewsletter: false,
      locale: defaultLocale,
    },
    null,
    null,
    logger,
    scopedTranslation.scopedT(defaultLocale).t,
    async () => "undelivered-fixture",
  );
  if (!issued.success) {
    return expect.unreachable(issued.message);
  }
  const pendingId = issued.data.id;
  const age = (failed: boolean) =>
    pg.query(
      "UPDATE pending_signups SET sent_at = now() - interval '44 hours', delivery_failed = $2 WHERE id = $1",
      [pendingId, failed],
    );
  await pg.query("DELETE FROM signup_mail_attempts");
  const run = () =>
    SignupReminderRepository.sendDueReminders(
      { batchSize: 50, dryRun: false, pendingId },
      logger,
      reminderTranslation.scopedT(defaultLocale).t,
      async () => "reachable",
    );
  sendSignupReminder.mockClear();

  await age(false);
  expect(await run()).toMatchObject({
    success: true,
    data: { candidates: 0, sent: 0 },
  });
  await age(true);
  expect(await run()).toMatchObject({
    success: true,
    data: { candidates: 1, sent: 1 },
  });
  await age(true);
  expect(await run()).toMatchObject({
    success: true,
    data: { candidates: 0, sent: 0 },
  });
  expect(sendSignupReminder).toHaveBeenCalledTimes(1);
  await pg.query("DELETE FROM pending_signups WHERE id = $1", [pendingId]);
});

it("skips reminders for a prior delivery report or unreachable MX and still issues a requested code", async () => {
  const { MessageChannel } = await import("@/messenger/accounts/enum");
  const { isSmtpRecipientFailure } =
    await import("@/messenger/messages/recipient-delivery");
  const { SignupReminderRepository } =
    await import("../../signup-reminder/repository");
  const { scopedTranslation: reminderTranslation } =
    await import("../../signup-reminder/i18n");
  const { recordOutgoingDeliveryFailures } =
    await import("./bounces/repository");
  const { issueSignupChallenge } = await import("./pending");
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const sendCode = mock(async () => "<new-code@example.com>");
  const mailbox = "sender@example.com";
  const delayedId = "<delivery-delayed@example.com>";
  const delayedAddress = "delayed@example.com";
  const unreachableAddress = "unreachable@example.com";
  const sentAt = new Date(Date.now() - 55 * 60_000);
  await pg.query(
    "INSERT INTO emails (recipient_email, sender_email, message_id, channel, sent_at) VALUES ($1, $2, $3, $4, $5)",
    [
      delayedAddress.toUpperCase(),
      mailbox.toUpperCase(),
      delayedId,
      MessageChannel.EMAIL,
      sentAt,
    ],
  );

  for (const email of [delayedAddress, unreachableAddress]) {
    const leadId = randomUUID();
    await pg.query("INSERT INTO leads (id) VALUES ($1)", [leadId]);
    const issued = await issueSignupChallenge(
      {
        leadId,
        email: email.toUpperCase(),
        passwordHash: "fixture",
        privateName: "Fixture",
        publicName: "Fixture",
        subscribeToNewsletter: false,
        locale: defaultLocale,
      },
      null,
      null,
      logger,
      t,
      sendCode,
    );
    expect(issued.success).toBe(true);
    if (!issued.success) {
      return;
    }
    await pg.query("UPDATE pending_signups SET sent_at = $1 WHERE id = $2", [
      sentAt,
      issued.data.id,
    ]);
  }
  expect(
    await recordOutgoingDeliveryFailures(
      {
        envelopeMessageId: delayedId,
        failures: [
          {
            recipient: "unknown@example.com",
            reason: SignupBounceReason.MAILBOX_FULL,
            temporary: true,
            delayed: true,
          },
          {
            recipient: delayedAddress.toUpperCase(),
            reason: SignupBounceReason.MAILBOX_FULL,
            temporary: true,
            delayed: true,
          },
        ],
      },
      new Date(),
      mailbox,
      false,
      logger,
    ),
  ).toBe(1);
  expect(
    (await pg.query("SELECT email FROM recipient_delivery_failures")).rows,
  ).toEqual([{ email: delayedAddress }]);

  expect(sendCode).toHaveBeenCalledTimes(2);
  sendSignupReminder.mockClear();
  const checkDomain = mock(async (): Promise<"unreachable"> => "unreachable");
  const run = (dryRun: boolean) =>
    SignupReminderRepository.sendDueReminders(
      { batchSize: 50, dryRun },
      logger,
      reminderTranslation.scopedT(defaultLocale).t,
      checkDomain,
    );
  for (const dryRun of [true, false]) {
    expect(await run(dryRun)).toMatchObject({
      success: true,
      data: { candidates: 2, skipped: 2, sent: 0, failed: 0 },
    });
  }
  expect(checkDomain.mock.calls).toHaveLength(2);
  expect(checkDomain).toHaveBeenCalledWith(unreachableAddress.toUpperCase());
  expect(sendSignupReminder).not.toHaveBeenCalled();
  await pg.query("DELETE FROM pending_signups WHERE lower(email) IN ($1, $2)", [
    delayedAddress,
    unreachableAddress,
  ]);

  for (const [command, responseCode, response, expected] of [
    ["RCPT TO", 452, "452 4.2.2 Mailbox full", true],
    ["RCPT TO", 550, "550 5.1.1 Mailbox missing", true],
    ["RCPT TO", 450, "450 4.7.1 Sender temporarily blocked", false],
    ["RCPT TO", 451, "451 4.3.0 Try again later", false],
    ["AUTH", 454, "454 Temporary authentication failure", false],
  ] as const) {
    expect(
      isSmtpRecipientFailure(
        Object.assign(new Error(response), { command, responseCode, response }),
      ),
    ).toBe(expected);
  }
});

it("preserves outbound delivery and suppression state when a report names two messages", async () => {
  const { MessageChannel } = await import("@/messenger/accounts/enum");
  const { recordOutgoingDeliveryFailures } =
    await import("./bounces/repository");
  const recipient = "conflicting-report@example.com";
  const mailbox = "sender@example.com";
  const first = "<conflicting-first@example.com>";
  const second = "<conflicting-second@example.com>";
  const receivedAt = new Date();
  await pg.query(
    `INSERT INTO emails (recipient_email, sender_email, message_id, channel, sent_at)
     VALUES ($1, $2, $3, $5, $6), ($1, $2, $4, $5, $6)`,
    [recipient, mailbox, first, second, MessageChannel.EMAIL, receivedAt],
  );
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  expect(
    await recordOutgoingDeliveryFailures(
      {
        envelopeMessageId: first,
        messageId: second,
        failures: [{ recipient, reason: SignupBounceReason.OTHER }],
      },
      receivedAt,
      mailbox,
      false,
      logger,
    ),
  ).toBe(0);
  expect(
    (
      await pg.query(
        "SELECT count(*)::int AS count FROM recipient_delivery_failures WHERE email = $1",
        [recipient],
      )
    ).rows,
  ).toEqual([{ count: 0 }]);
  expect(
    (
      await pg.query(
        "SELECT status, error FROM emails WHERE recipient_email = $1",
        [recipient],
      )
    ).rows,
  ).toEqual([
    { status: null, error: null },
    { status: null, error: null },
  ]);
});

it("matches a Gmail report to the googlemail.com address we mailed and suppresses that one", async () => {
  const { MessageChannel } = await import("@/messenger/accounts/enum");
  const { MessageStatus } = await import("@/messenger/messages/enum");
  const { parseDeliveryReport } = await import("./bounces/delivery-report");
  const { recordOutgoingDeliveryFailures, recordSignupDeliveryReport } =
    await import("./bounces/repository");
  const { issueSignupChallenge } = await import("./pending");
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const mailbox = "sender@example.com";
  const receivedAt = new Date();
  const fixture = await Bun.file(
    `${import.meta.dir}/bounces/fixtures/gmail-address-not-found.eml`,
  ).text();
  const googleReport = async (
    reported: string,
    messageId: string,
  ): Promise<NonNullable<Awaited<ReturnType<typeof parseDeliveryReport>>>> => {
    const report = await parseDeliveryReport(
      Buffer.from(
        fixture
          .replaceAll("missing@example.com", reported)
          .replaceAll("<signup-gmail@unbottled.ai>", messageId),
      ),
    );
    if (!report) {
      expect.unreachable("The Gmail fixture is a delivery report");
    }
    return { ...report, sender: mailbox };
  };
  const suppressed = async (local: string): Promise<string[]> => {
    const { rows } = await pg.query<{ email: string }>(
      "SELECT email FROM recipient_delivery_failures WHERE email LIKE $1",
      [`${local}@%`],
    );
    return rows.map((row) => row.email);
  };

  // The outbound ledger: newsletter and every other mail we sent.
  const messageId = "<newsletter-googlemail@example.com>";
  await pg.query(
    `INSERT INTO emails (recipient_email, sender_email, message_id, channel, sent_at, status)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      "first.reader+news@googlemail.com",
      mailbox,
      messageId,
      MessageChannel.EMAIL,
      new Date(receivedAt.getTime() - 60_000),
      MessageStatus.SENT,
    ],
  );
  for (const [reported, marked] of [
    // Google leaves dots and plus tags as mailed: another spelling is no match.
    ["firstreader+news@gmail.com", 0],
    ["first.reader+news@gmail.com", 1],
  ] as const) {
    expect(
      await recordOutgoingDeliveryFailures(
        await googleReport(reported, messageId),
        receivedAt,
        mailbox,
        false,
        logger,
      ),
    ).toBe(marked);
  }
  expect(await suppressed("first.reader+news")).toEqual([
    "first.reader+news@googlemail.com",
  ]);
  expect(await suppressed("firstreader+news")).toEqual([]);

  // The signup code.
  const signupMessageId = "<signup-googlemail@example.com>";
  const leadId = randomUUID();
  await pg.query("INSERT INTO leads (id) VALUES ($1)", [leadId]);
  const issued = await issueSignupChallenge(
    {
      leadId,
      email: "new.reader@googlemail.com",
      passwordHash: "fixture",
      privateName: "Fixture",
      publicName: "Fixture",
      subscribeToNewsletter: false,
      locale: defaultLocale,
    },
    null,
    null,
    logger,
    t,
    async () => signupMessageId,
  );
  expect(issued.success).toBe(true);
  expect(
    await recordSignupDeliveryReport(
      await googleReport("new.reader@gmail.com", signupMessageId),
      new Date(),
      mailbox,
    ),
  ).toBe(1);
  expect(await suppressed("new.reader")).toEqual(["new.reader@googlemail.com"]);
});

it("suppresses an unresolved domain only when this server finds no mail server either", async () => {
  const { MessageChannel } = await import("@/messenger/accounts/enum");
  const { MessageStatus } = await import("@/messenger/messages/enum");
  const { setMxResolverForTests } = await import("./disposable-mx");
  const { confirmUnresolvedDomains, recordOutgoingDeliveryFailures } =
    await import("./bounces/repository");
  const sender = "sender@example.com";
  const receivedAt = new Date("2026-12-28T18:16:00Z");
  const logger = createEndpointLogger(false, defaultLocale);
  const errors = spyOn(logger, "error");
  setMxResolverForTests(async (domain) =>
    domain === "relay-fault.example"
      ? ["mx.relay-fault.example"]
      : Promise.reject(new Error("queryMx ESERVFAIL")),
  );
  try {
    for (const [domain, suppressed] of [
      ["broken-dns.example", 1],
      ["relay-fault.example", 0],
    ] as const) {
      const recipient = `reader@${domain}`;
      const messageId = `<delivery-${domain}@example.com>`;
      await pg.query(
        `INSERT INTO emails (recipient_email, sender_email, message_id, channel, sent_at, status)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          recipient,
          sender,
          messageId,
          MessageChannel.EMAIL,
          new Date("2026-12-28T06:00:00Z"),
          MessageStatus.SENT,
        ],
      );
      const report = await confirmUnresolvedDomains({
        messageId,
        failures: [
          {
            recipient,
            reason: SignupBounceReason.OTHER,
            deliveryStatus: "4.4.3",
            temporary: true,
            domainUnresolved: true,
          },
        ],
      });
      expect(
        await recordOutgoingDeliveryFailures(
          report,
          receivedAt,
          sender,
          false,
          logger,
        ),
      ).toBe(1);
      const { rows } = await pg.query(
        "SELECT email FROM recipient_delivery_failures WHERE email = $1",
        [recipient],
      );
      expect(rows).toHaveLength(suppressed);
    }
    // The relay's own fault stays an error.
    expect(errors).toHaveBeenCalledTimes(1);
    expect(errors).toHaveBeenCalledWith(
      "SMTP delivery failed after relay acceptance",
      expect.objectContaining({ recipientDomain: "relay-fault.example" }),
    );
  } finally {
    setMxResolverForTests(null);
  }
});

it("keeps a relay delay separate from a terminal 4.4.1 on the same dispatch", async () => {
  const { MessageChannel } = await import("@/messenger/accounts/enum");
  const { MessageStatus } = await import("@/messenger/messages/enum");
  const { parseDeliveryReport } = await import("./bounces/delivery-report");
  const { recordOutgoingDeliveryFailures } =
    await import("./bounces/repository");
  const recipient = "queue-expiry@example.com";
  const mailbox = "sender@example.com";
  const messageId = "delivery-queue-expiry@example.com";
  const relayQueueId = "4dG6q76kLJz1234";
  const receivedAt = new Date("2026-11-18T22:25:00Z");
  const { rows } = await pg.query<{ id: string }>(
    `INSERT INTO emails (recipient_email, sender_email, message_id, channel, sent_at, status, metadata)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
    [
      recipient,
      mailbox,
      `<${messageId}>`,
      MessageChannel.EMAIL,
      new Date("2026-11-18T10:24:00Z"),
      MessageStatus.SENT,
      { campaignType: "system", smtpRelayQueueId: relayQueueId },
    ],
  );
  const logger = createEndpointLogger(false, defaultLocale);
  const errors = spyOn(logger, "error");
  const apply = async (action: "delayed" | "failed"): Promise<number> => {
    const report = await parseDeliveryReport(
      Buffer.from(
        [
          "From: Mail Delivery System <mailer-daemon@example.com>",
          "Date: Wed, 18 Nov 2026 22:24:00 +0000",
          'Content-Type: multipart/report; report-type=delivery-status; boundary="dsn"',
          "",
          "--dsn",
          "Content-Type: text/plain",
          "",
          "Delivery report",
          "--dsn",
          "Content-Type: message/delivery-status",
          "",
          "Reporting-MTA: dns; example.com",
          `Original-Envelope-Id: ${messageId}`,
          "",
          `Final-Recipient: rfc822; ${recipient}`,
          `Action: ${action}`,
          "Status: 4.4.1",
          "Diagnostic-Code: X-Postfix; connect to mx.example.net[203.0.113.8]:25:",
          " Connection timed out",
          "--dsn--",
          "",
        ].join("\r\n"),
      ),
    );
    if (!report) {
      return expect.unreachable("Expected a parsed delivery report");
    }
    return recordOutgoingDeliveryFailures(
      report,
      receivedAt,
      mailbox,
      false,
      logger,
    );
  };
  const read = async (): Promise<
    {
      status: string;
      delivered_at: Date | null;
      bounced_at: Date | null;
      metadata: Record<string, string | boolean>;
    }[]
  > =>
    (
      await pg.query<{
        status: string;
        delivered_at: Date | null;
        bounced_at: Date | null;
        metadata: Record<string, string | boolean>;
      }>(
        "SELECT status, delivered_at, bounced_at, metadata FROM emails WHERE recipient_email = $1",
        [recipient],
      )
    ).rows;

  expect(await apply("delayed")).toBe(1);
  expect(await read()).toEqual([
    {
      status: MessageStatus.SENT,
      delivered_at: null,
      bounced_at: null,
      metadata: {
        campaignType: "system",
        smtpDeliveryDelayed: true,
        smtpRelayQueueId: relayQueueId,
      },
    },
  ]);
  expect(await apply("failed")).toBe(1);
  expect(await apply("failed")).toBe(0);
  expect(await apply("delayed")).toBe(1);
  expect(await read()).toEqual([
    {
      status: MessageStatus.FAILED,
      delivered_at: null,
      bounced_at: null,
      metadata: { campaignType: "system", smtpRelayQueueId: relayQueueId },
    },
  ]);
  expect(errors).toHaveBeenCalledTimes(1);
  expect(errors).toHaveBeenCalledWith(
    "SMTP delivery failed after relay acceptance",
    expect.objectContaining({
      temporaryCause: true,
      deliveryStatus: "4.4.1",
      occurrenceEvidence: {
        dispatchId: rows[0]?.id,
        reportingMta: "example.com",
        relayQueueId,
        remoteMta: "mx.example.net",
        relayConnectFailure: "timeout",
        dispatchAgeMs: 43_260_000,
        reportMailboxLagMs: 60_000,
        remoteSmtpStatus: null,
        remoteEnhancedStatus: null,
        remoteGreetingRefusal: null,
        deliveryStatus: "4.4.1",
      },
    }),
  );
  expect(
    (
      await pg.query(
        "SELECT email FROM recipient_delivery_failures WHERE email = $1",
        [recipient],
      )
    ).rows,
  ).toEqual([]);

  // A mail two days earlier was given up as well: nobody is mailed on and on.
  await pg.query(
    `INSERT INTO emails SELECT (jsonb_populate_record(e, jsonb_build_object(
       'id', gen_random_uuid(), 'message_id', 'earlier-' || e.message_id,
       'sent_at', e.sent_at - interval '2 days'))).* FROM emails e WHERE recipient_email = $1`,
    [recipient],
  );
  await pg.query(
    "UPDATE emails SET status = $2, error = NULL WHERE recipient_email = $1 AND message_id NOT LIKE 'earlier-%'",
    [recipient, MessageStatus.SENT],
  );
  expect(await apply("failed")).toBe(1);
  expect(errors).toHaveBeenCalledTimes(1);
  expect(
    (
      await pg.query(
        "SELECT email FROM recipient_delivery_failures WHERE email = $1",
        [recipient],
      )
    ).rows,
  ).toEqual([{ email: recipient }]);
});

it("records only a matching final delivery receipt and applies it once", async () => {
  const { MessageChannel } = await import("@/messenger/accounts/enum");
  const { MessageStatus } = await import("@/messenger/messages/enum");
  const { parseDeliveryReport } = await import("./bounces/delivery-report");
  const { recordOutgoingDeliverySuccess } = await import("./bounces/repository");
  const recipient = "receipt@example.com";
  const sender = "sender@example.com";
  const messageId = "delivery-confirmed@example.com";
  const envelopeId = `${messageId}~0123456789abcdef0123456789abcdef`;
  const receivedAt = new Date("2026-11-18T22:25:00Z");
  await pg.query(
    `INSERT INTO emails (recipient_email, sender_email, message_id, channel, sent_at, status, metadata)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      recipient,
      sender,
      `<${messageId}>`,
      MessageChannel.EMAIL,
      new Date("2026-11-18T22:23:00Z"),
      MessageStatus.SENT,
      { smtpEnvelopeId: envelopeId, smtpDeliveryDelayed: true },
    ],
  );
  const parse = (action: string, address = recipient, reportEnvelopeId = envelopeId) =>
    parseDeliveryReport(Buffer.from([
      "From: Mail Delivery System <mailer-daemon@example.com>",
      "Date: Wed, 18 Nov 2026 22:24:00 +0000",
      'Content-Type: multipart/report; report-type=delivery-status; boundary="dsn"',
      "",
      "--dsn",
      "Content-Type: text/plain",
      "",
      "Delivery report",
      "--dsn",
      "Content-Type: message/delivery-status",
      "",
      "Reporting-MTA: dns; example.com",
      `Original-Envelope-Id: ${reportEnvelopeId}`,
      "",
      `Final-Recipient: rfc822; ${address}`,
      `Action: ${action}`,
      "Status: 2.0.0",
      "--dsn--",
      "",
    ].join("\r\n")));
  const logger = createEndpointLogger(false, defaultLocale);
  const apply = async (result: ReturnType<typeof parse>): Promise<number> => {
    const report = await result;
    return report ? recordOutgoingDeliverySuccess(report, receivedAt, sender, logger) : 0;
  };

  expect(await parse("relayed")).toBeNull();
  expect((await parse("delivered"))?.envelopeMessageId).toBe(`<${messageId}>`);
  expect(await apply(parse("delivered", "unmatched@example.com"))).toBe(0);
  expect(await apply(parse("delivered", recipient, messageId))).toBe(0);
  expect(await apply(parse("delivered"))).toBe(1);
  expect(await apply(parse("delivered"))).toBe(0);
  const { rows } = await pg.query(
    // The app writes UTC; a bare timestamp would be read as local time.
    `SELECT status, delivered_at AT TIME ZONE 'UTC' AS delivered_at,
       delivery_time_ms, metadata FROM emails WHERE recipient_email = $1`,
    [recipient],
  );
  expect(rows).toEqual([
    {
      status: MessageStatus.DELIVERED,
      delivered_at: new Date("2026-11-18T22:24:00Z"),
      delivery_time_ms: 60_000,
      metadata: { smtpEnvelopeId: envelopeId },
    },
  ]);
});

it("keeps an explicit sender block on the dispatch without adding recipient suppression", async () => {
  const { MessageChannel } = await import("@/messenger/accounts/enum");
  const { MessageStatus } = await import("@/messenger/messages/enum");
  const { readDeliveryPolicyReceipt } =
    await import("./bounces/provider-block");
  const { recordOutgoingDeliveryFailures, recordSignupDeliveryReport } =
    await import("./bounces/repository");
  const recipient = "sender-block-example@example.com";
  const mailbox = "sender@example.com";
  const messageId = "<sender-blocked@example.com>";
  const receivedAt = new Date();
  await pg.query(
    `INSERT INTO emails (recipient_email, sender_email, message_id, channel, sent_at)
     VALUES ($1, $2, $3, $4, $5)`,
    [recipient, mailbox, messageId, MessageChannel.EMAIL, receivedAt],
  );
  await pg.query(
    `INSERT INTO pending_signups (email, message_id, sent_at, bounced, delivery_failed)
     VALUES ($1, $2, $3, false, false)`,
    [recipient, messageId, receivedAt],
  );
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const report: import("./bounces/delivery-report").DeliveryReport = {
    messageId,
    failures: [
      {
        recipient,
        reason: SignupBounceReason.POLICY,
        policy: { status: "5.7.1", block: "sender-blocklisted" },
      },
    ],
  };
  expect(await recordSignupDeliveryReport(report, receivedAt, mailbox)).toBe(1);
  expect(
    (
      await pg.query(
        "SELECT bounced, delivery_failed FROM pending_signups WHERE email = $1",
        [recipient],
      )
    ).rows,
  ).toEqual([{ bounced: false, delivery_failed: true }]);
  expect(
    await recordOutgoingDeliveryFailures(
      report,
      receivedAt,
      mailbox,
      false,
      logger,
    ),
  ).toBe(1);
  expect(
    await readDeliveryPolicyReceipt(
      recipient,
      messageId,
      crypto.randomUUID(),
      logger,
    ),
  ).toEqual({
    provider: "example.com",
    smtpStatus: "5.7.1",
    block: "sender-blocklisted",
  });
  expect(
    (
      await pg.query("SELECT status FROM emails WHERE recipient_email = $1", [
        recipient,
      ])
    ).rows,
  ).toEqual([{ status: MessageStatus.BOUNCED }]);
  expect(
    (
      await pg.query(
        "SELECT count(*)::int AS count FROM recipient_delivery_failures WHERE email = $1",
        [recipient],
      )
    ).rows,
  ).toEqual([{ count: 0 }]);
});

it("logs a provider that refuses us in its greeting at the first delay and again when the mail is given up", async () => {
  await pg.query(
    "CREATE TABLE IF NOT EXISTS error_log_alert_state (id text PRIMARY KEY, last_attempt_at timestamp NOT NULL)",
  );
  const { MessageChannel } = await import("@/messenger/accounts/enum");
  const { AlertCasesRepository } =
    await import("@/messenger/alert-cases/repository");
  const { parseDeliveryReport } = await import("./bounces/delivery-report");
  const { recordOutgoingDeliveryFailures } =
    await import("./bounces/repository");
  const recipient = "greeting-refused@t-online.de";
  const mailbox = "sender@example.com";
  const messageId = "<greeting-refused@example.com>";
  const receivedAt = new Date();
  await pg.query(
    `INSERT INTO emails (recipient_email, sender_email, message_id, channel, status, sent_at)
     VALUES ($1, $2, $3, $4, 'enums.status.sent', $5)`,
    [recipient, mailbox, messageId, MessageChannel.EMAIL, receivedAt],
  );
  const fixture = await Bun.file(
    new URL("./bounces/fixtures/office365-policy.eml", import.meta.url),
  ).text();
  const logger = createEndpointLogger(false, defaultLocale);
  const error = spyOn(logger, "error").mockImplementation(
    (): void => undefined,
  );
  const raise = spyOn(AlertCasesRepository, "raise").mockResolvedValue("known");
  const receive = async (action: "delayed" | "failed"): Promise<void> => {
    const report = await parseDeliveryReport(
      Buffer.from(
        fixture
          .replaceAll("student@live.cvesd.org", recipient)
          .replace("Action: failed", `Action: ${action}`)
          .replace("Status: 5.7.1", "Status: 4.0.0")
          .replace(
            /Diagnostic-Code: smtp;[^\n]*\n [^\n]*/,
            "Diagnostic-Code: X-Postfix; host mx00.t-online.de[203.0.113.9] refused to talk to me:\n 554 IP=203.0.113.8 - None/bad reputation. Ask your postmaster for help. (NOWL)",
          ),
      ),
    );
    expect(report).not.toBeNull();
    if (report) {
      expect(
        await recordOutgoingDeliveryFailures(
          { failures: report.failures, messageId },
          receivedAt,
          mailbox,
          true,
          logger,
        ),
      ).toBe(1);
    }
  };
  try {
    await receive("delayed");
    expect(error).toHaveBeenCalledWith(
      "Email delivery blocked by t-online.de",
      expect.objectContaining({
        smtpPolicyBlock: "sender-blocklisted",
        reason: "4.0.0 sender-blocklisted",
      }),
    );
    expect(raise).toHaveBeenCalledTimes(1);
    expect(raise.mock.calls[0]?.[0]).toMatchObject({
      key: "mail:t-online.de",
      facts: { about: "mail", provider: "t-online.de", blocked: true },
    });
    await receive("failed");
    expect(error).toHaveBeenCalledWith(
      "SMTP delivery failed after relay acceptance",
      expect.objectContaining({
        recipientDomain: "t-online.de",
        smtpPolicyBlock: "sender-blocklisted",
        occurrenceEvidence: expect.objectContaining({
          remoteSmtpStatus: "554",
          remoteEnhancedStatus: null,
          remoteGreetingRefusal: true,
        }),
      }),
    );
  } finally {
    raise.mockRestore();
  }
});

it("learns a still-retrying signup delivery from its delay report without an outbound ledger row", async () => {
  const { parseDeliveryReport } = await import("./bounces/delivery-report");
  const { recordOutgoingDeliveryFailures, recordSignupDeliveryReport } =
    await import("./bounces/repository");
  const { issueSignupChallenge, pendingStatus } = await import("./pending");
  const { loadAutomatedMailSuppression } =
    await import("@/messenger/system-mailbox/suppression/automated-mail");
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const mailbox = "sender@example.com";
  const email = "retrying@example.com";
  const leadId = randomUUID();
  const messageId = "delivery-retrying@example.com";
  const receivedAt = new Date();
  const sentAt = new Date(receivedAt.getTime() - 25 * 60 * 60_000);
  const input = {
    leadId,
    email,
    passwordHash: "fixture",
    privateName: "Fixture",
    publicName: "Fixture",
    subscribeToNewsletter: false,
    locale: defaultLocale,
  };
  await pg.query("INSERT INTO leads (id) VALUES ($1)", [leadId]);
  const sendCode = mock(async () => `<${messageId}>`);
  const issued = await issueSignupChallenge(
    input,
    null,
    null,
    logger,
    t,
    sendCode,
  );
  expect(issued.success).toBe(true);
  if (!issued.success) {
    return;
  }
  await pg.query("UPDATE pending_signups SET sent_at = $1 WHERE id = $2", [
    sentAt,
    issued.data.id,
  ]);
  await pg.query(
    "UPDATE signup_mail_attempts SET sent_at = $1 WHERE scope = $2",
    [sentAt, `email:${email}`],
  );
  const report = await parseDeliveryReport(
    Buffer.from(
      [
        "From: Mail Delivery System <mailer-daemon@example.com>",
        'Content-Type: multipart/report; report-type=delivery-status; boundary="dsn"',
        "",
        "--dsn",
        "Content-Type: text/plain",
        "",
        "Delivery continues to be retried.",
        "--dsn",
        "Content-Type: message/delivery-status",
        "",
        "Reporting-MTA: dns; example.com",
        `Original-Envelope-Id: ${messageId}`,
        "",
        "Final-Recipient: rfc822; unrelated@example.com",
        "Action: delayed",
        "Status: 4.2.2",
        "Diagnostic-Code: smtp; 452 4.2.2 Mailbox full",
        "",
        `Final-Recipient: rfc822; ${email.toUpperCase()}`,
        "Action: delayed",
        "Status: 4.2.2",
        "Diagnostic-Code: smtp; 452 4.2.2 Mailbox full",
        "--dsn--",
        "",
      ].join("\r\n"),
    ),
  );
  expect(report).not.toBeNull();
  if (!report) {
    return;
  }
  expect(await recordSignupDeliveryReport(report, receivedAt, mailbox)).toBe(1);
  expect(await recordSignupDeliveryReport(report, receivedAt, mailbox)).toBe(0);
  expect(
    await recordOutgoingDeliveryFailures(
      report,
      receivedAt,
      mailbox,
      false,
      logger,
    ),
  ).toBe(1);
  expect(
    await loadAutomatedMailSuppression([email, "unrelated@example.com"]),
  ).toEqual(new Set([email]));
  expect(
    (
      await pg.query(
        "SELECT bounced, delivery_failed, bounce_reason FROM pending_signups WHERE id = $1",
        [issued.data.id],
      )
    ).rows,
  ).toEqual([
    {
      bounced: false,
      delivery_failed: false,
      bounce_reason: SignupBounceReason.MAILBOX_FULL,
    },
  ]);
  // What the open signup page reads on its next look.
  expect(
    pendingStatus(
      { ...issued.data, bounceReason: SignupBounceReason.MAILBOX_FULL },
      t,
      "code",
      true,
    ),
  ).toMatchObject({
    bounced: true,
    message: t("confirmation.bounceMailboxFull", { email }),
  });
  const denied = await issueSignupChallenge(
    input,
    null,
    null,
    logger,
    t,
    sendCode,
  );
  expect(denied).toMatchObject({
    success: false,
    message: t("confirmation.bounce", { email }),
    errorType: { errorCode: 400, errorKey: "errorTypes.validation_error" },
  });
  expect(sendCode).toHaveBeenCalledTimes(1);

  const { resolveSignupWelcomeEmail } = await import("./email");
  expect(
    await resolveSignupWelcomeEmail(
      { address: email, redirectTo: `/${defaultLocale}` },
      defaultLocale,
      logger,
    ),
  ).toMatchObject({ success: true, data: { skip: true } });

  const corrected = await issueSignupChallenge(
    { ...input, email: "corrected@example.com" },
    issued.data,
    null,
    logger,
    t,
    sendCode,
  );
  expect(corrected.success).toBe(true);
  expect(sendCode).toHaveBeenCalledTimes(2);
  await pg.query("DELETE FROM pending_signups WHERE lead_id = $1", [leadId]);
});

it("reopens a delivered code after the resend cooldown for the same lead and address", async () => {
  const { issueSignupChallenge, resumeSignupChallenge } =
    await import("./pending");
  const leadId = randomUUID();
  const otherLead = randomUUID();
  await pg.query("INSERT INTO leads (id) VALUES ($1), ($2)", [
    leadId,
    otherLead,
  ]);
  const input = {
    leadId,
    email: "resumed-signup@example.invalid",
    passwordHash: "fixture",
    privateName: "Before resubmitting",
    publicName: "Fixture",
    subscribeToNewsletter: false,
    locale: defaultLocale,
  };
  const deliver = mock(async () => "delivered-fixture");
  const issued = await issueSignupChallenge(
    input,
    null,
    null,
    createEndpointLogger(false, defaultLocale),
    scopedTranslation.scopedT(defaultLocale).t,
    deliver,
  );
  if (!issued.success) {
    return expect.unreachable("fixture challenge was not issued");
  }
  const sentAt = new Date(Date.now() - 3 * 60_000);
  await pg.query("UPDATE pending_signups SET sent_at = $1 WHERE id = $2", [
    sentAt,
    issued.data.id,
  ]);
  expect(
    await resumeSignupChallenge({ ...input, leadId: otherLead }),
  ).toBeUndefined();
  expect(
    await resumeSignupChallenge({
      ...input,
      email: "different@example.invalid",
    }),
  ).toBeUndefined();
  const resumed = await resumeSignupChallenge({
    ...input,
    privateName: "After resubmitting",
  });
  expect(resumed).toMatchObject({
    id: issued.data.id,
    expiresAt: issued.data.expiresAt,
    codeHash: issued.data.codeHash,
    tokenHash: issued.data.tokenHash,
    privateName: "After resubmitting",
    sentAt,
  });
  for (const [field, value, restore] of [
    ["delivery_failed", true, false],
    ["bounced", true, false],
    ["attempts", 5, 0],
    ["message_id", null, issued.data.messageId],
    ["expires_at", sentAt, issued.data.expiresAt],
  ]) {
    await pg.query(`UPDATE pending_signups SET ${field} = $1 WHERE id = $2`, [
      value,
      issued.data.id,
    ]);
    expect(await resumeSignupChallenge(input)).toBeUndefined();
    await pg.query(`UPDATE pending_signups SET ${field} = $1 WHERE id = $2`, [
      restore,
      issued.data.id,
    ]);
  }
  expect(deliver).toHaveBeenCalledTimes(1);
});

it("reports completed signup status only to the original lead and sends no second confirmation", async () => {
  const { default: endpoints } = await import("./definition");
  const { SignupRepository } = await import("./repository");
  const pendingId = randomUUID();
  const originalLead = randomUUID();
  const otherLead = randomUUID();
  await pg.query("INSERT INTO leads (id) VALUES ($1), ($2)", [
    originalLead,
    otherLead,
  ]);
  await pg.query(
    "INSERT INTO signup_events (lead_id, pending_id, type, occurred_at) VALUES ($1, $2, $3, now())",
    [originalLead, pendingId, SignupEventType.CONFIRMED],
  );
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation((): void => undefined);
  const info = spyOn(logger, "info").mockImplementation((): void => undefined);
  const deliver = mock(async () => "fixture");
  const confirm = (
    data: SignupPatchRequestOutput,
    leadId: string = originalLead,
  ): Promise<ResponseType<SignupPatchResponseOutput>> =>
    SignupRepository.confirmation(
      endpoints.PATCH.requestSchema.parse({ pendingId, ...data }),
      { isPublic: true, roles: [UserPermissionRole.PUBLIC], leadId },
      defaultLocale,
      logger,
      Platform.NEXT_API,
      t,
      undefined,
      deliver,
    );
  const [status, resend, legacy, unrelated] = await Promise.all([
    confirm({ includeConfirmedStatus: true }),
    confirm({ includeConfirmedStatus: true, resend: true }),
    confirm({}),
    confirm({ includeConfirmedStatus: true }, otherLead),
  ]);
  expect(
    status.success && endpoints.PATCH.responseSchema.parse(status.data),
  ).toEqual({
    address: "",
    alreadyConfirmed: true,
    message: t("confirmation.alreadyConfirmed"),
  });
  expect(resend).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.CONFLICT,
  });
  expect(legacy).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.CONFLICT,
  });
  expect(unrelated).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
  expect(info).toHaveBeenCalledWith(
    "Signup status reports confirmation completed elsewhere",
    expect.objectContaining({
      lastPendingEvent: SignupEventType.CONFIRMED,
      lastPendingEventAgeMs: expect.any(Number),
    }),
  );
  expect(warn).toHaveBeenCalledTimes(3);
  expect(warn).toHaveBeenCalledWith(
    "Signup confirmation has no pending signup for this lead",
    expect.objectContaining({
      lastPendingEvent: SignupEventType.CONFIRMED,
      pendingLookup: "missing-pending-row",
      resend: true,
    }),
  );
  expect(deliver).not.toHaveBeenCalled();
});

it("offers sign-in when the signup form submits a code for a consumed challenge", async () => {
  const { consumeSignupChallenge, issueSignupChallenge } =
    await import("./pending");
  const { SignupRepository } = await import("./repository");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const leadId = randomUUID();
  const otherLeadId = randomUUID();
  await pg.query("INSERT INTO leads (id) VALUES ($1), ($2)", [
    leadId,
    otherLeadId,
  ]);
  const logger = createEndpointLogger(false, defaultLocale);
  let code = "";
  const issued = await issueSignupChallenge(
    {
      leadId,
      email: "replayed-code@example.test",
      passwordHash: "fixture",
      privateName: "Fixture",
      publicName: "Fixture",
      subscribeToNewsletter: false,
      locale: defaultLocale,
    },
    null,
    null,
    logger,
    t,
    async (_pending, challenge) => {
      code = challenge.code;
      return "replayed-code-fixture";
    },
  );
  if (!issued.success) {
    return expect.unreachable(issued.message);
  }
  const proof = { pendingId: issued.data.id, code };
  expect((await consumeSignupChallenge(proof, leadId, t, logger)).success).toBe(
    true,
  );

  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const origin = "http://localhost:3100";
  const request = new NextRequest(
    `${origin}/api/${defaultLocale}/user/public/signup`,
    {
      method: "PATCH",
      headers: {
        accept: "application/json",
        referer: `${origin}/${defaultLocale}/user/signup`,
        "sec-fetch-site": "same-origin",
      },
    },
  );
  const replay = (payload: typeof proof, actor: string, browser: boolean) =>
    SignupRepository.confirmation(
      payload,
      { isPublic: true, roles: [UserPermissionRole.PUBLIC], leadId: actor },
      defaultLocale,
      logger,
      Platform.NEXT_API,
      t,
      browser ? request : undefined,
    );
  const confirmed = await replay(proof, leadId, true);
  expect(confirmed).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.CONFLICT,
    message: t("confirmation.alreadyConfirmed"),
  });
  expect(!confirmed.success && hasReportedHttpRefusal(confirmed)).toBe(true);
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.SIGNUP_CODE_ALREADY_CONFIRMED,
  );
  expect(warn).not.toHaveBeenCalled();

  for (const result of [
    await replay(proof, otherLeadId, true),
    await replay({ ...proof, pendingId: randomUUID() }, leadId, true),
  ]) {
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
      message: t("confirmation.expired"),
    });
    expect(!result.success && hasReportedHttpRefusal(result)).toBe(true);
  }
  const direct = await replay(proof, leadId, false);
  expect(direct).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.INVALID_TOKEN_ERROR,
    message: t("confirmation.invalid"),
  });
  expect(!direct.success && hasReportedHttpRefusal(direct)).toBe(true);
  expect(info).toHaveBeenCalledTimes(1);
  expect(warn).toHaveBeenCalledTimes(3);
});

it("sends no account mail while delivery to the domain is deferred", async () => {
  const { resolveSignupWelcomeEmail } = await import("./email");
  expect(
    await resolveSignupWelcomeEmail(
      {
        address: "deferred-welcome@outlook.com",
        redirectTo: `/${defaultLocale}`,
      },
      defaultLocale,
      createEndpointLogger(false, defaultLocale),
    ),
  ).toMatchObject({
    success: true,
    data: { skip: true, reason: "Signup email delivery deferred for domain" },
  });
});
