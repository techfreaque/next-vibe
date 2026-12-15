/**
 * Brave dashboard reader: fixtures are trimmed copies of the live pages
 * (captured 2026-11-28, tokens and csrf shortened). No network, no mailbox.
 */

import { beforeEach, describe, expect, it } from "bun:test";

import { FinanceSource } from "../enum";
import {
  argon2Hasher,
  braveReadingToResult,
  type BraveDeps,
  parseChallenge,
  parseCsrf,
  parseDashboard,
  parseVerificationCode,
  readBraveDashboard,
  resetBraveSessionCache,
  solveChallenge,
  type WebRequest,
  type WebResponse,
} from "./brave-dashboard";
import { createBraveAdapter } from "./providers";

const CHALLENGE = `{set_token:"c96507e3",tokens:["9973d3a65b41","781b490fcbe1","5b92e39ceb18"],zero_count:1,hash_function_params:{iterations:2,memory_size:512,hash_length:32,parallelism:1},solution_limit:5000}`;

const LOGIN_PAGE = `<form method="POST"><input type="hidden" name="csrf" value="csrf-login.sig"/><input type="hidden" name="captchaSolution" value=""/></form><script>data={challengeSet:${CHALLENGE},captchaEnabled:true,csrf:"x"}</script>`;
const OTP_PAGE = `<form action="./verify-otp?/verify"><input type="hidden" name="csrf" value="csrf-otp.sig"/><input id="otp" name="otp"/></form>`;
const DASHBOARD_PAGE = `<script>__sveltekit.resolve(1, () => [{subscriptionUsages:[{name:"Pro",planId:"a",monthlyLimit:0,isPublic:true,usageLimitAmount:null,billingModel:"metered_postpaid",prepaidConsumedCents:0,prepaidRemainingCents:null,cancelledAt:null,previousMonthUsage:{requests:0,tokensIn:0,queries:0,quotaUsedPrc:0,cost:0},currentMonthUsage:{requests:0,tokensIn:0,queries:0,quotaUsedPrc:0,cost:0}},{name:"Pro AI",planId:"b",monthlyLimit:0,isPublic:true,usageLimitAmount:null,billingModel:"metered_postpaid",prepaidConsumedCents:0,prepaidRemainingCents:null,cancelledAt:null,previousMonthUsage:{requests:116,tokensIn:0,queries:0,quotaUsedPrc:0,cost:.58},currentMonthUsage:{requests:947,tokensIn:0,queries:0,quotaUsedPrc:0,cost:4.74}}]}])</script>`;
const MAIL_HTML = `<style>.x{color:red}</style><h1>Brave Search API - Your Verification Code</h1><p>Hi Someone, Here is your verification code to complete the sign-in process:</p><p><strong>841923</strong></p><p>This verification code will expire in 15 minutes.</p>`;

const page = (text: string, extra: Partial<WebResponse> = {}): WebResponse => ({
  status: 200,
  text,
  setCookies: [],
  location: null,
  ...extra,
});

interface Script {
  posts: WebRequest[];
  gets: string[];
  dashboardSignedOut: number;
  deps: BraveDeps;
}

function script(overrides: Partial<BraveDeps> = {}): Script {
  const state: Script = {
    posts: [],
    gets: [],
    dashboardSignedOut: 0,
    deps: {
      web: (request) => {
        const path = new URL(request.url).pathname + new URL(request.url).search;
        if (request.method === "GET") {
          state.gets.push(path);
          if (path === "/login") {
            return Promise.resolve(page(LOGIN_PAGE, { setCookies: ["sid=1; Path=/"] }));
          }
          if (path === "/verify-otp") {
            return Promise.resolve(page(OTP_PAGE));
          }
          if (state.dashboardSignedOut > 0) {
            state.dashboardSignedOut -= 1;
            return Promise.resolve(page("", { status: 303, location: "/login" }));
          }
          return Promise.resolve(page(DASHBOARD_PAGE));
        }
        state.posts.push(request);
        if (path === "/login") {
          return Promise.resolve(
            page('{"type":"redirect","status":303,"location":"/verify-otp"}', {
              setCookies: ["search_api_users_auth=tok; Path=/"],
            }),
          );
        }
        return Promise.resolve(
          page('{"type":"redirect","status":303,"location":"/app/dashboard"}'),
        );
      },
      fetchCodeMail: () => Promise.resolve(MAIL_HTML),
      hasher: argon2Hasher,
      now: () => 0,
      sleep: () => Promise.resolve(),
      ...overrides,
    },
  };
  return state;
}

const credentials = { email: "a@example.com", password: "pw" };

beforeEach(() => {
  resetBraveSessionCache();
});

describe("Brave page parsing", () => {
  it("reads the challenge, csrf and code", () => {
    expect(parseChallenge(LOGIN_PAGE)).toMatchObject({
      setToken: "c96507e3",
      tokens: ["9973d3a65b41", "781b490fcbe1", "5b92e39ceb18"],
      zeroCount: 1,
      iterations: 2,
      memorySizeKib: 512,
      hashLength: 32,
      parallelism: 1,
      solutionLimit: 5000,
    });
    expect(parseChallenge(OTP_PAGE)).toBeNull();
    expect(parseCsrf(LOGIN_PAGE)).toBe("csrf-login.sig");
    expect(parseVerificationCode(MAIL_HTML)).toBe("841923");
    expect(parseVerificationCode("no code here 12345")).toBeNull();
  });

  it("reads month-to-date cost from the JS-literal dashboard data", () => {
    const reading = parseDashboard(DASHBOARD_PAGE);
    expect(reading).toMatchObject({
      monthCostUsd: 4.74,
      monthRequests: 947,
      previousMonthCostUsd: 0.58,
      prepaidBalanceUsd: null,
      plans: ["Pro", "Pro AI"],
    });
    expect(parseDashboard("<html></html>")).toBeNull();
    expect(
      parseDashboard(
        DASHBOARD_PAGE.replace("prepaidRemainingCents:null,cancelledAt:null,previousMonthUsage:{requests:116", "prepaidRemainingCents:1250,cancelledAt:null,previousMonthUsage:{requests:116"),
      )?.prepaidBalanceUsd,
    ).toBe(12.5);
  });

  it("maps a reading to a USD provider result without a postpaid balance", () => {
    const result = braveReadingToResult({
      monthCostUsd: 4.74,
      monthRequests: 947,
      previousMonthCostUsd: 0.58,
      prepaidBalanceUsd: null,
      plans: ["Pro AI"],
    });
    expect(result).toMatchObject({
      status: "ok",
      balanceUsd: null,
      cumulativeUsageUsd: 4.74,
      unit: "usd",
    });
  });
});

describe("Brave proof-of-work", () => {
  it("finds a salt per token whose argon2id digest starts with a zero digit", async () => {
    const challenge = parseChallenge(LOGIN_PAGE);
    expect(challenge).not.toBeNull();
    if (!challenge) {
      return;
    }
    const solution = await solveChallenge(challenge);
    expect(solution).not.toBeNull();
    const parsed: { set_token: string; solutions: Record<string, string>; taken_time: number } = JSON.parse(solution ?? "{}");
    expect(parsed.set_token).toBe("c96507e3");
    expect(Object.keys(parsed.solutions)).toEqual(challenge.tokens);
    for (const [token, salt] of Object.entries(parsed.solutions)) {
      expect(salt).toMatch(/^[0-9a-f]{32}$/);
      const digest = await argon2Hasher(token, salt, challenge);
      expect(digest.length).toBe(32);
      expect(digest.toString("hex").startsWith("0")).toBe(true);
    }
  });

  it("gives up when no salt satisfies the target within the limit", async () => {
    const challenge = parseChallenge(LOGIN_PAGE);
    if (!challenge) {
      throw new Error("fixture");
    }
    const never = await solveChallenge(
      { ...challenge, solutionLimit: 3 },
      () => Promise.resolve(Buffer.from("ff".repeat(32), "hex")),
    );
    expect(never).toBeNull();
  });
});

describe("Brave sign-in flow", () => {
  it("logs in with the solved captcha, submits the emailed code and reads the dashboard", async () => {
    const run = script();
    const result = await readBraveDashboard(run.deps, credentials);
    expect(result).toMatchObject({
      status: "ok",
      reading: { monthCostUsd: 4.74 },
    });
    const [login, otp] = run.posts;
    expect(login?.form).toMatchObject({
      csrf: "csrf-login.sig",
      username: "a@example.com",
      password: "pw",
    });
    const captcha: { set_token: string; solutions: Record<string, string> } =
      JSON.parse(login?.form?.captchaSolution ?? "{}");
    expect(Object.keys(captcha.solutions)).toHaveLength(3);
    expect(otp?.url).toContain("/verify-otp?/verify");
    expect(otp?.form).toMatchObject({ csrf: "csrf-otp.sig", otp: "841923", captchaSolution: "" });
  });

  it("reuses the session: a second read signs in again only after the dashboard bounces to /login", async () => {
    const run = script();
    await readBraveDashboard(run.deps, credentials);
    await readBraveDashboard(run.deps, credentials);
    expect(run.posts).toHaveLength(2);
    run.dashboardSignedOut = 1;
    const third = await readBraveDashboard(run.deps, credentials);
    expect(third.status).toBe("ok");
    expect(run.posts).toHaveLength(4);
  });

  it("fails soft and pauses when the code mail never arrives", async () => {
    const run = script({
      fetchCodeMail: () => Promise.resolve(null),
      // A deadline-sized sleep ends the poll loop immediately.
      sleep: () => new Promise((resolve) => setTimeout(resolve, 0)),
    });
    const realNow = Date.now;
    let ticks = 0;
    Date.now = () => realNow() + (ticks++ > 3 ? 200_000 : 0);
    try {
      const failed = await readBraveDashboard(run.deps, credentials);
      expect(failed).toMatchObject({ status: "failed" });
      expect(failed.status === "failed" ? failed.reason : "").toContain("code mail");
    } finally {
      Date.now = realNow;
    }
    const paused = await readBraveDashboard(run.deps, credentials);
    expect(paused.status === "failed" ? paused.reason : "").toContain("paused");
  });

  it("names the cause when reading the code mail fails", async () => {
    const run = script({
      fetchCodeMail: () => Promise.reject(new Error("IMAP connection refused")),
    });
    const failed = await readBraveDashboard(run.deps, credentials);
    expect(failed.status).toBe("failed");
    expect(failed.status === "failed" ? failed.reason : "").toContain(
      "IMAP connection refused",
    );
  });

  it("reports rejected credentials without leaking them", async () => {
    const run = script({
      web: (request) =>
        Promise.resolve(
          request.method === "GET"
            ? page(LOGIN_PAGE)
            : page('{"type":"failure","status":400}'),
        ),
    });
    const result = await readBraveDashboard(run.deps, credentials);
    expect(result.status).toBe("failed");
    expect(JSON.stringify(result)).not.toContain("pw");
  });
});

describe("Brave adapter", () => {
  const unusedLedger = {
    billedCalls: () => Promise.resolve(0),
    usageBreakdown: () => Promise.reject(new Error("unused")),
  };
  const http = () => Promise.reject(new Error("no http"));

  it("falls back to the prepaid snapshot (skipped) without dashboard credentials", async () => {
    const adapter = createBraveAdapter({ credentials: () => null, deps: () => null });
    expect(adapter.source).toBe(FinanceSource.BRAVE);
    expect(await adapter.fetchBalance(http, "k", unusedLedger)).toMatchObject({
      status: "skipped",
    });
  });

  it("skips cleanly when the sign-in mailbox is not configured", async () => {
    const adapter = createBraveAdapter({ credentials: () => credentials, deps: () => null });
    const result = await adapter.fetchBalance(http, "k", unusedLedger);
    expect(result.status).toBe("skipped");
  });

  it("reads real spend through the dashboard", async () => {
    const run = script();
    const adapter = createBraveAdapter({ credentials: () => credentials, deps: () => run.deps });
    expect(await adapter.fetchBalance(http, "k", unusedLedger)).toMatchObject({
      status: "ok",
      cumulativeUsageUsd: 4.74,
      balanceUsd: null,
    });
  });
});
