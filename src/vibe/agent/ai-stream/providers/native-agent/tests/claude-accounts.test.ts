import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "bun:test";

import { defaultSourcePacing } from "../../../../usage-policy/pacing";
import {
  finishClaudeSignIn,
  removeClaudeAccount,
  startClaudeSignIn,
} from "../accounts/sign-in";
import {
  claudeAccountEnv,
  listClaudeAccounts,
  usableClaudeAccounts,
} from "../claude/accounts";
import { claudeQuotaKey, recordClaudeQuota } from "../quota/claude-meter";
import {
  chooseClaudeAccount,
  type ClaudeAccountEntry,
  currentQuotaWindows,
  summarizeClaudeAccounts,
} from "../quota/repository";
import { QuotaProvider, type QuotaWindow } from "../quota/schema";
import { normalizeWindow, WEEKLY_MINUTES } from "../quota/snapshots";
import { readQuotaSnapshot } from "../runtime/state-store";

const nowMs = Date.parse("2026-12-05T12:00:00Z");
const policy = { pacing: defaultSourcePacing, override: null };
const HOUR = 3_600_000;

function measured(
  id: string,
  usedPercent: number,
  hoursLeft: number,
  extra: { fiveHour?: number; stale?: boolean } = {},
): ClaudeAccountEntry {
  return {
    account: {
      id,
      configDir: undefined,
      email: `${id}@example.com`,
      subscription: id,
      signedIn: true,
    },
    entry: {
      provider: QuotaProvider.CLAUDE_CODE,
      capturedAt: new Date(nowMs).toISOString(),
      snapshotAgeHours: 0,
      stale: extra.stale ?? false,
      weekly: {
        usedPercent,
        resetsAt: new Date(nowMs + hoursLeft * HOUR).toISOString(),
        targetPercent: null,
      },
      fiveHour:
        extra.fiveHour === undefined
          ? null
          : {
              usedPercent: extra.fiveHour,
              resetsAt: new Date(nowMs + HOUR).toISOString(),
              targetPercent: null,
            },
    },
  };
}

const pick = (
  accounts: ClaudeAccountEntry[],
  preferred?: string,
): string | undefined =>
  chooseClaudeAccount(accounts, policy, nowMs, preferred)?.account.id;

describe("choosing a Claude account", () => {
  it("takes the account with the most room under its weekly pace", () => {
    // 24 h before its reset b is far under its pace, a is ahead of it.
    expect(pick([measured("a", 10, 160), measured("b", 30, 24)])).toBe("b");
  });

  it("skips an account whose five-hour window is used up", () => {
    expect(
      pick([measured("a", 5, 24, { fiveHour: 100 }), measured("b", 2, 160)]),
    ).toBe("b");
  });

  it("keeps a warm conversation on its account until that account is over pace", () => {
    expect(pick([measured("a", 10, 24), measured("b", 1, 150)], "b")).toBe("b");
    expect(pick([measured("a", 10, 24), measured("b", 50, 150)], "b")).toBe(
      "a",
    );
  });

  it("prefers a measured account to an unmeasured one and never drops the last", () => {
    expect(
      pick([measured("a", 1, 24, { stale: true }), measured("b", 1, 160)]),
    ).toBe("b");
    // Better an old measurement than an account that is over its pace.
    expect(
      pick([measured("a", 1, 24, { stale: true }), measured("b", 90, 160)]),
    ).toBe("a");
    expect(pick([measured("a", 100, 24)])).toBe("a");
  });

  it("moves to an account whose week reset since its last reading", () => {
    const now = nowMs / 1000;
    const window = (used: number, resetsAt: number): QuotaWindow | null =>
      normalizeWindow(
        { used_percentage: used, resets_at: resetsAt },
        WEEKLY_MINUTES,
        now,
      );
    const over = measured("2", 100, 1);
    over.entry.weekly = window(100, now - 420);
    expect(over.entry.weekly).toEqual({
      usedPercent: 0,
      resetsAt: null,
      targetPercent: null,
      resetUnmeasured: true,
    });
    const main = measured("main", 53, 127);
    expect(pick([main, over])).toBe("2");
    // Also while the reading is more than an hour old.
    over.entry.stale = true;
    expect(pick([main, over])).toBe("2");
    expect(currentQuotaWindows(over.entry, nowMs).weekly?.usedPercent).toBe(0);
  });

  for (const size of [2, 3, 5]) {
    it(`uses up ${size} accounts with different resets by the end of each week`, () => {
      const week = 168;
      // Each account starts at another point of its week, on its even pace.
      const state = Array.from({ length: size }, (unused, index) => ({
        id: index === 0 ? "main" : String(index + 1),
        left: week - (index * week) / size,
        used: (100 * index) / size,
        cycles: 0,
      }));
      const ends: { id: string; used: number }[] = [];
      // Demand a little above what the accounts hold together. 0.25% a run.
      const runsPerHour = Math.ceil(((100 / week) * size * 1.1) / 0.25);
      for (let hour = 0; hour < week * 3; hour++) {
        for (let run = 0; run < runsPerHour; run++) {
          const accounts = state.map(({ id, used, left }) =>
            measured(id, used, left),
          );
          const usage = summarizeClaudeAccounts(accounts, policy, nowMs);
          const next = usage.find((account) => account.next);
          const chosen = state.find(({ id }) => id === next?.id);
          if (chosen && next?.reason === null) {
            chosen.used = Math.min(100, chosen.used + 0.25);
          }
        }
        for (const account of state) {
          account.left -= 1;
          if (account.left <= 0) {
            ends.push({ id: account.id, used: account.used });
            account.left = week;
            account.used = 0;
          }
        }
      }
      expect(ends.length).toBe(size * 3);
      // Only the main account keeps the owner's last percent.
      expect(
        Math.min(
          ...ends.filter(({ id }) => id !== "main").map(({ used }) => used),
        ),
      ).toBe(100);
      expect(Math.min(...ends.map(({ used }) => used))).toBeGreaterThanOrEqual(
        99,
      );
    });
  }
});

const FAKE_CLAUDE = `#!/bin/sh
dir="$CLAUDE_CONFIG_DIR"
if [ "$2" = "logout" ]; then exit 0; fi
echo "If the browser didn't open, visit:"
echo "https://claude.ai/oauth/authorize?state=abc"
printf "Paste code here if prompted > "
read code
case "$code" in
  good-*) printf '{"oauthAccount":{"accountUuid":"%s","emailAddress":"%s@example.com"}}' "$code" "$code" > "$dir/.claude.json"; echo "Login successful.";;
  *) echo "That code wasn't accepted."; exit 1;;
esac
`;

describe.skipIf(process.platform === "win32")("Claude sign-in", () => {
  const saved = {
    PATH: process.env.PATH,
    CLAUDE_CONFIG_DIR: process.env.CLAUDE_CONFIG_DIR,
    PCV_CLAUDE_ACCOUNTS_DIR: process.env.PCV_CLAUDE_ACCOUNTS_DIR,
    PCV_SUBAGENTS_HOME: process.env.PCV_SUBAGENTS_HOME,
  };
  let dir = "";

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "claude-accounts-"));
    const bin = join(dir, "bin");
    const main = join(dir, "main");
    mkdirSync(bin);
    mkdirSync(main);
    writeFileSync(join(bin, "claude"), FAKE_CLAUDE);
    chmodSync(join(bin, "claude"), 0o755);
    writeFileSync(
      join(main, ".claude.json"),
      JSON.stringify({
        oauthAccount: {
          accountUuid: "good-main",
          emailAddress: "main@example.com",
        },
      }),
    );
    process.env.PATH = `${bin}${delimiter}${saved.PATH}`;
    process.env.CLAUDE_CONFIG_DIR = main;
    process.env.PCV_CLAUDE_ACCOUNTS_DIR = join(dir, "accounts");
    process.env.PCV_SUBAGENTS_HOME = join(dir, "state");
  });

  afterEach(() => {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    rmSync(dir, { recursive: true, force: true });
  });

  async function signIn(code: string): ReturnType<typeof finishClaudeSignIn> {
    const started = await startClaudeSignIn(undefined);
    expect(started).toMatchObject({
      url: "https://claude.ai/oauth/authorize?state=abc",
    });
    return finishClaudeSignIn("id" in started ? started.id : undefined, code);
  }

  it("adds accounts, keeps the others signed in and separates their logins", async () => {
    expect(usableClaudeAccounts().map(({ id }) => id)).toEqual(["main"]);
    expect(await signIn("good-b")).toMatchObject({ id: "2", signedIn: true });
    expect(await signIn("good-c")).toMatchObject({ id: "3", signedIn: true });
    expect(usableClaudeAccounts().map(({ email }) => email)).toEqual([
      "main@example.com",
      "good-b@example.com",
      "good-c@example.com",
    ]);
    expect(claudeAccountEnv("3").CLAUDE_CONFIG_DIR).toBe(
      join(dir, "accounts", "3"),
    );
    // A command started inside a run of account 2 still knows the main account.
    process.env.CLAUDE_CONFIG_DIR = join(dir, "accounts", "2");
    expect(claudeAccountEnv("main").CLAUDE_CONFIG_DIR).toBeUndefined();
  });

  it("reports a wrong code and reuses the unfinished account", async () => {
    expect(await signIn("wrong")).toEqual({
      failure: "rejected",
      detail: "That code wasn't accepted.",
    });
    expect(await finishClaudeSignIn(undefined, "good-b")).toEqual({
      failure: "expired",
    });
    expect(usableClaudeAccounts()).toHaveLength(1);
    expect(await signIn("good-b")).toMatchObject({ id: "2" });
  });

  it("refuses a subscription that is already signed in", async () => {
    expect(await signIn("good-main")).toEqual({
      failure: "duplicate",
      email: "good-main@example.com",
    });
    expect(listClaudeAccounts().map(({ id }) => id)).toEqual(["main"]);
  });

  it("removes only added accounts", async () => {
    await signIn("good-b");
    expect(await removeClaudeAccount("main")).toBe(false);
    expect(await removeClaudeAccount("../main")).toBe(false);
    expect(await removeClaudeAccount("2")).toBe(true);
    expect(existsSync(join(dir, "accounts", "2"))).toBe(false);
  });

  it("keeps one quota meter per account from the run's own events", () => {
    const event = (utilization: number, window: string): string =>
      JSON.stringify({
        type: "rate_limit_event",
        rate_limit_info: {
          rateLimitType: window,
          utilization,
          resetsAt: Math.round(Date.now() / 1000) + 3600,
          status: "allowed",
        },
      });
    const meter = (account: string): string | undefined =>
      readQuotaSnapshot(join(dir, "state"), claudeQuotaKey(account));
    recordClaudeQuota("main", event(0.2, "seven_day"));
    recordClaudeQuota("2", event(0.6, "seven_day"));
    // A lone five-hour event must not erase the weekly reading.
    recordClaudeQuota("2", event(0.9, "five_hour"));
    expect(meter("main")).toContain('"used_percentage":20');
    expect(meter("2")).toContain('"used_percentage":60');
  });
});
