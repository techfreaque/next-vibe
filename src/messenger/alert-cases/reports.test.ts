import "server-only";

import { describe, expect, it, spyOn } from "bun:test";
import { ApiProvider } from "next-vibe/agent/models/models";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import type { SystemAlertFacts } from "next-vibe/logger/error-monitor/alert/facts";
import * as errorState from "next-vibe/logger/error-monitor/alert/state";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { ModelAlertFacts } from "@/analytics/api-reliability/provider-cap-alert/facts";
import type { LockedAccountFacts } from "@/api-keys/unlock/alert/facts";
import type { SignupAlertFacts } from "@/credits/anti-farming/alert/facts";
import * as waves from "@/credits/anti-farming/signup-waves/facts";

import { AlertKind, type AlertKindValue } from "./enum";
import { alertComposer } from "./kinds";
import type { AlertReport } from "./report";

const LOCALES: readonly CountryLanguage[] = [
  defaultLocale,
  "de-DE",
  "pl-PL",
  "es-ES",
  "fr-FR",
  "it-IT",
  "sk-SK",
  "hi-IN",
  "id-ID",
  "pt-BR",
];
const at = "2026-12-29T14:05:00.000Z";

spyOn(waves, "signupWaveFacts").mockResolvedValue({
  accounts: 16,
  freeCredits: 212.4,
  costUsd: 1.31,
  signupsThatDay: 980,
  signupsNormalDay: 720,
});
spyOn(errorState, "countOpenErrors").mockResolvedValue(12);

type Facts =
  | SystemAlertFacts
  | ModelAlertFacts
  | SignupAlertFacts
  | LockedAccountFacts;

const LOCKED: LockedAccountFacts = {
  userId: "11000000-0000-4000-8000-000000000001",
  about: "allowance",
  remaining: 0,
  windowCredits: 300,
  unlocksAt: at,
  lockedSince: null,
  rejected: false,
};

const CASES: Record<string, [typeof AlertKindValue, Facts]> = {
  lockedCap: [AlertKind.API_ACCESS, LOCKED],
  lockedShort: [
    AlertKind.API_ACCESS,
    { ...LOCKED, remaining: 5, unlocksAt: null, rejected: true },
  ],
  lockedRefund: [
    AlertKind.API_ACCESS,
    { ...LOCKED, about: "refund", unlocksAt: null, lockedSince: at },
  ],
  errors: [
    AlertKind.SYSTEM,
    {
      about: "errors",
      calmBelow: 80,
      open: 104,
      hits: 812,
      fresh: 31,
      freshBefore: 9,
      top: [
        {
          message: "[NanoGPT] Private customer sentence",
          fingerprint: "fixture-1",
          hits: 300,
          firstSeen: at,
          lastSeen: at,
        },
      ],
    },
  ],
  recovery: [
    AlertKind.SYSTEM,
    {
      about: "recovery",
      hour: at,
      startedAt: at,
      repairs: [{ name: OperationalOutcome.CHUNK_RELOAD, count: 44, perHour: 3 }],
    },
  ],
  connections: [
    AlertKind.SYSTEM,
    {
      about: "connections",
      hour: at,
      opened: 809,
      pages: 41,
      lost: [
        { cause: "silent-drop", side: "line", count: 30 },
        { cause: "subscriptions-unanswered", side: "ours", count: 12 },
        { cause: "cut-together", side: "ours", count: 6 },
        { cause: "server-restart", side: "release", count: 4 },
        { cause: "device-suspended", side: "visitor", count: 9 },
        { cause: "unsaid", side: "unknown", count: 2 },
      ],
    },
  ],
  connectionsOutside: [
    AlertKind.SYSTEM,
    {
      about: "connections",
      hour: at,
      opened: 809,
      pages: 12,
      lost: [{ cause: "silent-drop", side: "line", count: 60 }],
    },
  ],
  scheduler: [
    AlertKind.SYSTEM,
    {
      about: "scheduler",
      lastStart: at,
      startedAt: "2026-12-29T14:08:00.000Z",
      standbyStart: null,
      at: "2026-12-29T14:11:00.000Z",
    },
  ],
  covered: [
    AlertKind.SYSTEM,
    {
      about: "scheduler",
      lastStart: at,
      startedAt: at,
      standbyStart: "2026-12-29T14:09:00.000Z",
      at: "2026-12-29T14:11:00.000Z",
    },
  ],
  missed: [
    AlertKind.SYSTEM,
    { about: "missed", tasks: [{ taskId: "price-update", due: at }] },
  ],
  mail: [
    AlertKind.SYSTEM,
    {
      about: "mail",
      provider: "outlook.com",
      code: "550 5.7.1",
      blocked: true,
      people: 7,
      since: at,
    },
  ],
  wave: [
    AlertKind.SIGNUPS,
    {
      about: "wave",
      wave: "wave:2026-12-29:unopened",
      label: "our app never ran",
      accounts: 14,
    },
  ],
  limits: [
    AlertKind.SIGNUPS,
    {
      about: "limits",
      signals: 31,
      networks: 2,
      top: [
        { kind: "subnet_signup_limit", network: "203.0.113.0/24", events: 30 },
        { kind: "related_pool_link", network: null, events: 1 },
      ],
    },
  ],
  outage: [
    AlertKind.MODEL,
    {
      about: "outage",
      provider: ApiProvider.UNCENSORED_AI,
      model: "uncensored-lm-v1.2",
      failures: 9,
      reason: "concurrency",
      answered: false,
    },
  ],
  status: [
    AlertKind.MODEL,
    {
      about: "outage",
      provider: ApiProvider.OPENROUTER,
      model: "fixture-model",
      failures: 9,
      reason: "503",
      answered: true,
    },
  ],
  near: [
    AlertKind.MODEL,
    {
      about: "cap",
      provider: ApiProvider.NANO_GPT,
      spentUsd: 25,
      capUsd: 30,
      hit: false,
    },
  ],
  cap: [
    AlertKind.MODEL,
    {
      about: "cap",
      provider: ApiProvider.NANO_GPT,
      spentUsd: 12,
      capUsd: null,
      hit: true,
    },
  ],
  empty: [
    AlertKind.MODEL,
    { about: "empty", provider: ApiProvider.COMPUTE_CHEAP },
  ],
};

async function compose(
  [kind, facts]: [typeof AlertKindValue, Facts],
  locale: CountryLanguage,
  solvedAt: Date | null = null,
): Promise<AlertReport> {
  const report = await (
    await alertComposer(kind)
  ).compose(facts, {
    caseId: "00000000-0000-4000-8000-000000000001",
    logger: createEndpointLogger(false, defaultLocale),
    locale,
    appUrl: "https://example.com",
    openedAt: new Date(at),
    solvedAt,
  });
  if (!report) {
    return expect.unreachable("The facts do not fit their schema");
  }
  return report;
}

describe("the reports of one case", () => {
  it.each(Object.entries(CASES))(
    "say what %s means and what to do, in every language",
    async (_name, found) => {
      for (const locale of LOCALES) {
        const report = await compose(found, locale);
        expect(JSON.stringify(report)).not.toMatch(
          /\{\{|undefined|NaN|"(cases|steps|cause|over)\.|Private/,
        );
        expect(report.subject).not.toBe("");
        expect(report.summary).not.toBe("");
        expect(report.cause.text).not.toBe("");
        expect(report.ifNothing).not.toBe("");
        expect(report.steps.length).toBeGreaterThan(0);
        expect(report.steps.length).toBeLessThanOrEqual(3);

        const end = await compose(found, locale, new Date(at));
        expect(JSON.stringify(end)).not.toMatch(/\{\{|undefined|NaN/);
        expect(end.subject).not.toBe("");
      }
    },
    30_000,
  );

  it("says what broke live connections on our side, never that it is normal", async () => {
    const report = await compose(CASES.connections, defaultLocale);
    expect(report.subject).toBe(
      "18 live connections broke on our side in one hour",
    );
    expect(report.summary).toContain("63 broke (7.8%) on 41 pages, 18 of them");
    expect(report.cause.text).toContain("did not answer the page (12)");
    expect(report.effects.map(({ value }) => value).slice(0, -1)).toEqual([
      "12 (1.5%)",
      "6 (0.7%)",
      "4 (0.5%)",
      "30 (3.7%)",
      "9 (1.1%)",
      "2 (0.2%)",
    ]);
    const outside = await compose(CASES.connectionsOutside, defaultLocale);
    expect(outside.subject).toContain("7.4% of live connections broke");
    expect(outside.cause.counted).toBe(true);
    for (const mail of [
      report,
      outside,
      await compose(CASES.recovery, defaultLocale),
    ]) {
      expect(JSON.stringify(mail).toLowerCase()).not.toContain("normal");
    }
  });

  it("offers a way back for a wave that is people", async () => {
    const { steps } = await compose(CASES.wave, defaultLocale);
    expect(steps[0]?.done).toBe(true);
    expect(steps.at(-1)?.command).toBe(
      "vibe --hermes --thea signup-waves --undo=wave:2026-12-29:unopened --dryRun=false",
    );
  });
});
