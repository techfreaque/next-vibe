import { expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { SessionRepository } from "next-vibe/identity/session/repository";
import { NextRequest } from "next-vibe/ui/lib/request";

import {
  AUTH_TOKEN_COOKIE_NAME,
  LEAD_ID_COOKIE_NAME,
} from "@/env/constants";
import { proxy } from "@/proxy";

import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
} from "../../agent/chat/testing/e2e-seed";
import { coreEnv } from "../../core/env";
import { AuthRepository } from "../../identity/auth/repository";
import { leads } from "../../identity/lead/db";
import { createEndpointLogger } from "../../logger/server";
import { authenticateWsRequest } from "../../realtime/server/ws-channel-auth";
import { frameExchangeTokens } from "./db";
import {
  applyFrameIdentity,
  FRAME_AUTH_TOKEN_COOKIE_NAME,
  FRAME_LEAD_ID_COOKIE_NAME,
} from "./frame-identity";

const appUrl = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;
const framePage = `${appUrl}/en-GLOBAL/frame/contact/POST`;
const logger = createEndpointLogger(false, "en-GLOBAL");
const mainLead = "0b8a4f3e-1c2d-4e5f-8a9b-7c6d5e4f3a21";
const mainCookies = `${LEAD_ID_COOKIE_NAME}=${mainLead}; ${AUTH_TOKEN_COOKIE_NAME}=main-session`;

it("uses the external HTTPS origin only for browser-proven same-origin frame calls", () => {
  const frameCookie = [
    `${FRAME_LEAD_ID_COOKIE_NAME}=${mainLead}`,
    `${FRAME_AUTH_TOKEN_COOKIE_NAME}=frame-session`,
  ].join("; ");
  const pathname = "/api/en-GLOBAL/vibe/agent/chat/settings";
  const headers = new Headers({
    cookie: frameCookie,
    host: "127.0.0.1:3100",
    referer: "https://chat.example.test/en-GLOBAL/frame/contact/POST",
    "x-forwarded-host": "chat.example.test",
    "x-forwarded-proto": "https",
    "sec-fetch-site": "cross-site",
  });
  expect(applyFrameIdentity(headers, pathname)).toBe(false);
  expect(headers.get("cookie")).toBe(frameCookie);
  headers.set("sec-fetch-site", "same-origin");
  headers.set("x-forwarded-proto", "http");
  expect(applyFrameIdentity(headers, pathname)).toBe(false);
  headers.set("x-forwarded-proto", "https");
  expect(applyFrameIdentity(headers, pathname)).toBe(true);
  expect(headers.get("cookie")?.split("; ")).toContain(
    `${LEAD_ID_COOKIE_NAME}=${mainLead}`,
  );
  expect(headers.get("cookie")?.split("; ")).toContain(
    `${AUTH_TOKEN_COOKIE_NAME}=frame-session`,
  );
});

/** Cookies the handlers behind the proxy receive for this request. */
async function forwardedCookies(
  url: string,
  headers: Record<string, string>,
): Promise<{ cookies: Map<string, string>; set: string[]; status: number }> {
  const response = await proxy(new NextRequest(url, { headers }));
  const header = response.headers.get("x-middleware-request-cookie") ?? "";
  return {
    status: response.status,
    set: response.headers.getSetCookie(),
    cookies: new Map(
      header
        .split("; ")
        .filter(Boolean)
        .map((pair): [string, string] => [
          pair.slice(0, pair.indexOf("=")),
          pair.slice(pair.indexOf("=") + 1),
        ]),
    ),
  };
}

async function withAccounts(
  run: (host: E2EAccount, visitor: E2EAccount) => Promise<void>,
): Promise<void> {
  const accounts: E2EAccount[] = [];
  try {
    for (const name of ["host", "visitor"]) {
      accounts.push(
        await createE2EUser(
          `frame-${name}-${crypto.randomUUID()}@example.invalid`,
        ),
      );
    }
    await run(accounts[0], accounts[1]);
  } finally {
    for (const account of accounts) {
      await deleteE2EUser(account);
    }
  }
}

async function mintToken(
  leadId: string | null,
  authToken: string | null,
): Promise<string> {
  const token = crypto.randomUUID();
  await db.insert(frameExchangeTokens).values({
    token,
    leadId,
    authToken,
    expiresAt: new Date(Date.now() + 30_000),
  });
  return token;
}

it("an embed signs in without replacing the visitor's own session", async () => {
  await withAccounts(async (host) => {
    const token = await mintToken(host.user.leadId, "host-session");
    const page = await forwardedCookies(`${framePage}?et=${token}`, {
      cookie: mainCookies,
      "sec-fetch-site": "cross-site",
    });
    expect(page.status).toBe(200);
    // The frame renders with the host's identity.
    expect(page.cookies.get(LEAD_ID_COOKIE_NAME)).toBe(host.user.leadId);
    expect(page.cookies.get(AUTH_TOKEN_COOKIE_NAME)).toBe("host-session");
    // The browser stores it apart from the main cookies.
    const names = page.set.map((cookie) => cookie.split("=", 1)[0]);
    expect(names).toContain(FRAME_LEAD_ID_COOKIE_NAME);
    expect(names).toContain(FRAME_AUTH_TOKEN_COOKIE_NAME);
    expect(names).not.toContain(LEAD_ID_COOKIE_NAME);
    expect(names).not.toContain(AUTH_TOKEN_COOKIE_NAME);
    for (const cookie of page.set.filter((entry) =>
      entry.startsWith("frame_"),
    )) {
      expect(cookie).toMatch(/; Secure/);
      expect(cookie).toMatch(/; Partitioned/);
      expect(cookie).toMatch(/samesite=none/i);
    }
  });
}, 60_000);

it("a guest embed never falls back to the visitor's session", async () => {
  await withAccounts(async (host) => {
    const token = await mintToken(host.user.leadId, null);
    const page = await forwardedCookies(`${framePage}?et=${token}`, {
      cookie: mainCookies,
    });
    expect(page.cookies.get(LEAD_ID_COOKIE_NAME)).toBe(host.user.leadId);
    expect(page.cookies.has(AUTH_TOKEN_COOKIE_NAME)).toBe(false);
  });
}, 60_000);

it("only a frame's own calls use the frame identity", async () => {
  await withAccounts(async (host, visitor) => {
    const cookie = [
      `${LEAD_ID_COOKIE_NAME}=${visitor.user.leadId}`,
      `${FRAME_LEAD_ID_COOKIE_NAME}=${host.user.leadId}`,
    ].join("; ");
    const api = `${appUrl}/api/en-GLOBAL/vibe/agent/chat/settings`;
    const leadFor = async (referer: string): Promise<string | undefined> =>
      (await forwardedCookies(api, { cookie, referer })).cookies.get(
        LEAD_ID_COOKIE_NAME,
      );
    expect(await leadFor(framePage)).toBe(host.user.leadId);
    expect(await leadFor(`${appUrl}/en-GLOBAL/threads`)).toBe(
      visitor.user.leadId,
    );
    expect(await leadFor("https://other.example/en-GLOBAL/frame/x")).toBe(
      visitor.user.leadId,
    );
    // A cross-site frame whose browser sends no Referer.
    const bare = await forwardedCookies(api, {
      cookie: `${FRAME_LEAD_ID_COOKIE_NAME}=${host.user.leadId}`,
      "sec-fetch-site": "same-origin",
    });
    expect(bare.cookies.get(LEAD_ID_COOKIE_NAME)).toBe(host.user.leadId);
  });
}, 60_000);

it("an embed opened before the change keeps its main cookies", async () => {
  await withAccounts(async (host) => {
    const api = await forwardedCookies(
      `${appUrl}/api/en-GLOBAL/vibe/agent/chat/settings`,
      {
        cookie: `${LEAD_ID_COOKIE_NAME}=${host.user.leadId}`,
        referer: framePage,
      },
    );
    expect(api.status).toBe(200);
    expect(api.cookies.get(LEAD_ID_COOKIE_NAME)).toBe(host.user.leadId);
  });
}, 60_000);

it("a frame without a token gets a guest lead it can keep", async () => {
  const page = await forwardedCookies(framePage, {
    "sec-fetch-site": "cross-site",
  });
  const leadId = page.cookies.get(LEAD_ID_COOKIE_NAME) ?? "";
  try {
    expect(leadId).not.toBe("");
    expect(
      page.set.some((entry) =>
        entry.startsWith(`${FRAME_LEAD_ID_COOKIE_NAME}=${leadId}`),
      ),
    ).toBe(true);
  } finally {
    await db.delete(leads).where(eq(leads.id, leadId));
  }
}, 60_000);

it("a frame's socket uses the frame identity", async () => {
  await withAccounts(async (host, visitor) => {
    const cookie = [
      `${LEAD_ID_COOKIE_NAME}=${visitor.user.leadId}`,
      `${FRAME_LEAD_ID_COOKIE_NAME}=${host.user.leadId}`,
    ].join("; ");
    const connect = async (query: string): Promise<string | undefined> => {
      const auth = await authenticateWsRequest(
        new Request(`${appUrl}/ws?${query}`, {
          headers: { cookie, "sec-fetch-site": "same-origin" },
        }),
        logger,
      );
      return auth?.user.leadId;
    };
    expect(await connect("frame=1")).toBe(host.user.leadId);
    expect(await connect("requestId=x")).toBe(visitor.user.leadId);
  });
}, 60_000);

it("a signed-in browser with a removed lead gets the account's lead", async () => {
  await withAccounts(async (host) => {
    const signed = await AuthRepository.signJwt(
      host.user,
      logger,
      "en-GLOBAL",
    );
    expect(signed.success).toBe(true);
    if (!signed.success) {
      return;
    }
    await SessionRepository.create(
      {
        userId: host.user.id,
        token: signed.data,
        expiresAt: new Date(Date.now() + 60_000),
      },
      "en-GLOBAL",
    );
    const page = await forwardedCookies(`${appUrl}/en-GLOBAL/threads`, {
      cookie: `${LEAD_ID_COOKIE_NAME}=${crypto.randomUUID()}; ${AUTH_TOKEN_COOKIE_NAME}=${signed.data}`,
    });
    expect(
      page.set.some((entry) =>
        entry.startsWith(`${LEAD_ID_COOKIE_NAME}=${host.user.leadId}`),
      ),
    ).toBe(true);
  });
}, 60_000);
