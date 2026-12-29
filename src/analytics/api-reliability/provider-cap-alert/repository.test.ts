import type { PGlite } from "@electric-sql/pglite";
import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";
import {
  afterAll,
  beforeAll,
  beforeEach,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import * as quotaRoutes from "next-vibe/agent/ai-stream/providers/routing/quota-routes";
import { ApiProvider } from "next-vibe/agent/models/models";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import * as realDatabase from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { CRON_SCHEDULE_HELPERS } from "next-vibe/tasks/constants";
import type { Task } from "next-vibe/tasks/unified-runner/types";

import * as environment from "@/credits/public-cap/alert/environment";
import { CreditTransactionType } from "@/credits/enum";
import type { PlatformMailInput } from "@/messenger/system-mailbox/platform-send";

import { PROVIDER_DAILY_CAPS } from "./config";
import type { ProviderCapAlertRepository as Repository } from "./repository";

let pg: PGlite;
const walletId = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);
const send = mock(async (_mail: PlatformMailInput) => ({
  ok: true,
  detail: "sent",
}));
void mock.module("@/messenger/system-mailbox/platform-send", () => ({
  PLATFORM_SENDER: "hi@unbottled.ai",
  sendViaPlatformMailer: send,
}));

let ProviderCapAlertRepository: typeof Repository;
let tasks: Task[] = [];
const enabled = spyOn(environment, "isTheaQuotaAlertEnabled");
const now = new Date("2026-12-03T17:00:00.000Z");
const nextDay = new Date("2026-12-04T00:10:00.000Z");
const caps = [{ apiProvider: ApiProvider.NANO_GPT, capUsd: 30 }];

beforeAll(async () => {
  pg = await createTestDatabase();
  void mock.module("next-vibe/database", () => ({
    ...realDatabase,
    db: drizzle(pg),
  }));
  // Imported after the mocks so the repository binds the PGlite db.
  ({ ProviderCapAlertRepository } = await import("./repository"));
  ({ tasks } = await import("./task"));
  await pg.query("INSERT INTO credit_wallets (id) VALUES ($1)", [walletId]);
});

beforeEach(async () => {
  enabled.mockReturnValue(true);
  send.mockClear();
  await pg.exec(
    "DELETE FROM credit_transactions; DELETE FROM provider_generation_attempts; DELETE FROM provider_cap_alert_state",
  );
});

afterAll(async () => {
  enabled.mockRestore();
  await pg.close();
});

async function spendUsd(
  usd: number,
  at = "2026-12-03 12:00",
  apiProvider: string = ApiProvider.NANO_GPT,
): Promise<void> {
  await pg.query(
    "INSERT INTO credit_transactions (amount, created_at, metadata, wallet_id, type, balance_after) VALUES ($1, $2, $3, $4, $5, 0)",
    [
      -1,
      at,
      JSON.stringify({ apiProvider, upstreamCostUsd: usd }),
      walletId,
      CreditTransactionType.USAGE,
    ],
  );
}

it("runs every 15 minutes, disabled outside production", async () => {
  expect(tasks[0]).toMatchObject({
    type: "cron",
    id: "provider-cap-alert",
    schedule: CRON_SCHEDULE_HELPERS.everyMinutesFrom(15, 9),
    enabled: false,
  });
  enabled.mockReturnValue(false);
  await spendUsd(29);
  expect(
    await ProviderCapAlertRepository.check(logger, defaultLocale, now, caps),
  ).toMatchObject({ success: true, data: { alertsSent: 0 } });
  await ProviderCapAlertRepository.notifyExhausted(
    ApiProvider.NANO_GPT,
    logger,
    now,
  );
  expect(send).toHaveBeenCalledTimes(0);
});

it("has no self-imposed NanoGPT cap", async () => {
  expect(
    PROVIDER_DAILY_CAPS.some((cap) => cap.apiProvider === ApiProvider.NANO_GPT),
  ).toBe(false);
  await spendUsd(500);
  expect(
    await ProviderCapAlertRepository.check(logger, defaultLocale, now),
  ).toMatchObject({ success: true, data: { alertsSent: 0 } });
  expect(send).toHaveBeenCalledTimes(0);
});

const outageModel = "uncensored-lm-v1.2";

async function providerFailure(
  at: string,
  status = 400,
  reason = "429 rate_limit_exceeded: Concurrent request limit reached.",
  finishReason: string | null = null,
): Promise<void> {
  await pg.query(
    `INSERT INTO provider_generation_attempts (
       id, api_provider, model_id, http_status, ended_by,
       last_lookup_failure, started_at, created_at, finish_reason
     ) VALUES ($1, $2, $3, $4, 'http-error', $5, $6, $6, $7)`,
    [crypto.randomUUID(), ApiProvider.UNCENSORED_AI, outageModel, status, reason, at, finishReason],
  );
}

it("alerts once for a sustained outage across midnight and rearms after a completion", async () => {
  await providerFailure("2026-12-03 21:14");
  await providerFailure("2026-12-03 22:55");
  await providerFailure("2026-12-03 23:40");
  const firstCheck = new Date("2026-12-03T23:55:00Z");
  await Promise.all([
    ProviderCapAlertRepository.check(logger, defaultLocale, firstCheck),
    ProviderCapAlertRepository.check(logger, defaultLocale, firstCheck),
  ]);
  expect(send).toHaveBeenCalledTimes(1);
  expect(send.mock.calls[0]?.[0].subject).toContain(outageModel);
  expect(send.mock.calls[0]?.[0].subject).toContain("Uncensored.ai");
  expect(send.mock.calls[0]?.[0].text).toContain("429");

  await ProviderCapAlertRepository.check(logger, defaultLocale, nextDay);
  expect(send).toHaveBeenCalledTimes(1);

  await pg.query(
    `INSERT INTO credit_transactions
       (amount, created_at, metadata, wallet_id, type, balance_after, model_id)
     VALUES (-1, '2026-12-04 00:15', $1, $2, $3, 0, $4)`,
    [
      JSON.stringify({
        apiProvider: ApiProvider.UNCENSORED_AI,
        turnTiming: { attempts: [{ endReason: "completed" }] },
      }),
      walletId,
      CreditTransactionType.USAGE,
      outageModel,
    ],
  );
  await ProviderCapAlertRepository.check(
    logger, defaultLocale, new Date("2026-12-04T00:25:00Z"),
  );
  expect(send).toHaveBeenCalledTimes(1);
  await providerFailure("2026-12-04 02:05", 200, "premature stream EOF");
  await providerFailure("2026-12-04 02:50", 200, "premature stream EOF");
  await providerFailure("2026-12-04 03:20", 200, "premature stream EOF");
  await ProviderCapAlertRepository.check(
    logger, defaultLocale, new Date("2026-12-04T03:30:00Z"),
  );
  expect(send).toHaveBeenCalledTimes(2);
});

it("ignores a short cluster of capacity and validation errors", async () => {
  await providerFailure("2026-12-03 16:00", 400, "maximum context length is 32768 tokens");
  await providerFailure("2026-12-03 16:08", 400, "invalid parameter");
  await providerFailure("2026-12-03 16:10");
  await providerFailure("2026-12-03 16:12");
  await providerFailure("2026-12-03 16:18");
  await ProviderCapAlertRepository.check(logger, defaultLocale, now);
  expect(send).toHaveBeenCalledTimes(0);
});

it("alerts when every recorded request has a context-window 400", async () => {
  for (const at of ["14:40", "15:30", "16:20"]) {
    await providerFailure(
      `2026-12-03 ${at}`,
      400,
      "maximum context length is 32768 tokens",
    );
  }
  await ProviderCapAlertRepository.check(logger, defaultLocale, now);
  expect(send).toHaveBeenCalledTimes(1);
  expect(send.mock.calls[0]?.[0].text).toContain("400");
});

it("keeps explicit policy refusals outside outage counts and still alerts on unexplained 400s", async () => {
  const first = "2026-12-03 14:40";
  const later = ["2026-12-03 15:30", "2026-12-03 16:20"];
  for (const at of [first, ...later]) {
    await providerFailure(at, 400, "contentPolicy", "content_filter");
  }
  await providerFailure(first, 400, "unclassified rejection");
  await ProviderCapAlertRepository.check(logger, defaultLocale, now);
  expect(send).toHaveBeenCalledTimes(0);

  for (const at of later) {
    await providerFailure(at, 400, "unclassified rejection");
  }
  await ProviderCapAlertRepository.check(logger, defaultLocale, now);
  expect(send).toHaveBeenCalledTimes(1);
  expect(send.mock.calls[0]?.[0].text).toContain("400");
});

it("counts only today's spend of that provider and alerts once at 80%", async () => {
  await spendUsd(20, "2026-12-02 23:59");
  await spendUsd(20, "2026-12-03 10:00", ApiProvider.OPENUNCENSORED);
  await spendUsd(23.9);
  await ProviderCapAlertRepository.check(logger, defaultLocale, now, caps);
  expect(send).toHaveBeenCalledTimes(0);

  await spendUsd(0.1);
  await Promise.all([
    ProviderCapAlertRepository.check(logger, defaultLocale, now, caps),
    ProviderCapAlertRepository.check(logger, defaultLocale, now, caps),
  ]);
  expect(send).toHaveBeenCalledTimes(1);
  expect(send.mock.calls[0]?.[0]).toMatchObject({
    to: "hi@unbottled.ai",
    ccEmail: "thea@unbottled.ai",
    subject: "[unbottled] NanoGPT key at 80% of its $30.00 daily cap",
  });

  await spendUsd(6);
  await ProviderCapAlertRepository.check(logger, defaultLocale, now, caps);
  await ProviderCapAlertRepository.check(logger, defaultLocale, now, caps);
  expect(send).toHaveBeenCalledTimes(2);
  expect(send.mock.calls[1]?.[0].subject).toContain("100%");
});

it("mails a cap 429 once per provider and UTC day and shares the 100% claim", async () => {
  await spendUsd(12);
  await ProviderCapAlertRepository.notifyExhausted(
    ApiProvider.NANO_GPT,
    logger,
    now,
  );
  await ProviderCapAlertRepository.notifyExhausted(
    ApiProvider.NANO_GPT,
    logger,
    now,
  );
  expect(send).toHaveBeenCalledTimes(1);
  expect(send.mock.calls[0]?.[0].subject).toBe(
    "[unbottled] NanoGPT key hit its daily cap",
  );
  expect(send.mock.calls[0]?.[0].text).toContain("$12.00");

  // Ledger reaching 100% later the same day sends nothing new.
  await spendUsd(20);
  await ProviderCapAlertRepository.check(logger, defaultLocale, now, caps);
  expect(send).toHaveBeenCalledTimes(1);

  await ProviderCapAlertRepository.notifyExhausted(
    ApiProvider.NANO_GPT,
    logger,
    nextDay,
  );
  expect(send).toHaveBeenCalledTimes(2);
});

it("reports Gab's authorization, current balance split and recorded quota credits", async () => {
  const account = spyOn(quotaRoutes, "readGabAccountCredits").mockResolvedValue(
    {
      plan: 42.6,
      purchased: 35,
      total: 77.6,
    },
  );
  try {
    await spendUsd(0, "2026-12-03 10:00", ApiProvider.GAB_AI);
    await pg.query(
      "INSERT INTO credit_transactions (amount, created_at, metadata, wallet_id, type, balance_after) VALUES ($1, $2, $3, $4, $5, 0)",
      [
        -1,
        "2026-12-03 11:00",
        JSON.stringify({
          apiProvider: ApiProvider.GAB_AI,
          upstreamCostUsd: 0,
          gabQuotaCredits: [0.25, 0.125],
        }),
        walletId,
        CreditTransactionType.USAGE,
      ],
    );
    await ProviderCapAlertRepository.notifyExhausted(
      ApiProvider.GAB_AI,
      logger,
      now,
      "insufficient-balance",
      { availableBalance: "42 credits", requiredBalance: "43 credits" },
    );
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0]?.[0].subject).toBe(
      "[unbottled] Gab AI balance could not cover a request",
    );
    const email = send.mock.calls[0]?.[0].text;
    expect(email).toContain("/tools/finance-status");
    expect(email).toContain(
      "Reported Gab AI balance: 42 credits available (request required up to 43 credits).",
    );
    expect(email).toContain("77.60 total (42.60 monthly + 35.00 purchased)");
    expect(email).toContain("Recorded Gab quota use today: 0.38 credits.");
    expect(email).not.toContain("Ledger spend");
  } finally {
    account.mockRestore();
  }
});

it("never throws from the fire-and-forget path", async () => {
  const errors = spyOn(logger, "error").mockImplementation(() => undefined);
  await pg.exec("ALTER TABLE provider_cap_alert_state RENAME TO gone_state");
  try {
    await ProviderCapAlertRepository.notifyExhausted(
      ApiProvider.NANO_GPT,
      logger,
      now,
    );
    expect(errors.mock.calls[0]?.[0]).toBe(
      "Provider cap exhausted alert failed",
    );
    expect(send).toHaveBeenCalledTimes(0);
  } finally {
    await pg.exec("ALTER TABLE gone_state RENAME TO provider_cap_alert_state");
    errors.mockRestore();
  }
});
