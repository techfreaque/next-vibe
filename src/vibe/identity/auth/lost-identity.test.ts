/**
 * A page whose cookies are gone repeats a refused call once, and only a call
 * the server refused before any handler ran: nothing is sent or charged twice.
 */
import { afterEach, beforeEach, describe, expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import * as cookies from "next-vibe/ui/lib/cookies";
import * as location from "next-vibe/ui/lib/location";

import aiStream from "../../agent/ai-stream/stream/definition";
import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import { coreClientEnv, platform } from "../../core/env-client";
import { IDEMPOTENCY_KEY_HEADER_NAME } from "../../core/route/idempotency/constants";
import {
  DOCUMENT_LEAD_TIMING_METRIC,
  GUEST_RENEWAL_DOCUMENT_HEADER,
  IDENTITY_RENEWED_HEADER,
  LOST_IDENTITY_HEADER,
} from "../../logger/document-lead-timing";
import { createEndpointLogger } from "../../logger/server";
import { callApi } from "../../unified-ui/hooks/call-api";
import { onGuestLeadRecovered } from "./tab-sync";

const DOCUMENT = "/en-US/threads/incognito/new";
const OLD_LEAD = "00000000-0000-4000-8000-000000000003";
const guest: JwtPayloadType = { isPublic: true, leadId: OLD_LEAD, roles: [] };
const logger = createEndpointLogger(false, defaultLocale);

const envelope = {
  success: false,
  message: "Authentication error",
  errorType: { errorKey: "errorTypes.auth_error", errorCode: 401 },
};
const lostIdentity = (): Response =>
  Response.json({ ...envelope, error: "invalid_identity" }, { status: 401 });

interface Sent {
  url: string;
  headers: Headers;
  body: RequestInit["body"];
}

describe("a page that lost its identity", () => {
  const originalFetch = globalThis.fetch;
  const originalIsBrowser = platform.isBrowser;
  const spies: { mockRestore: () => void }[] = [];
  let sent: Sent[] = [];
  let answers: (Response | Error)[] = [];
  let storesCookies = true;
  let documentTiming: string | undefined;

  const documents = (): Sent[] => sent.filter(({ url }) => url === DOCUMENT);
  const calls = (): Sent[] => sent.filter(({ url }) => url !== DOCUMENT);
  const write = (user: JwtPayloadType = guest): ReturnType<typeof callApi> =>
    callApi<CreateApiEndpointAny>(
      aiStream.POST,
      logger,
      user,
      "en-US",
      {},
      undefined,
    );

  beforeEach(() => {
    sent = [];
    answers = [];
    storesCookies = true;
    documentTiming = undefined;
    platform.isBrowser = true;
    const jar = new Map<string, string>();
    spies.push(
      spyOn(location, "getCurrentOrigin").mockReturnValue(
        new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).origin,
      ),
      spyOn(location, "getCurrentPathname").mockReturnValue(DOCUMENT),
      spyOn(cookies, "getCookie").mockImplementation(async (name) =>
        Promise.resolve(jar.get(name) ?? null),
      ),
      spyOn(cookies, "setCookie").mockImplementation(async (name, value) => {
        if (storesCookies) {
          jar.set(name, value);
        }
        await Promise.resolve();
      }),
      spyOn(cookies, "deleteCookie").mockImplementation(async (name) => {
        jar.delete(name);
        await Promise.resolve();
      }),
    );
    globalThis.fetch = Object.assign(
      async (
        ...[input, init]: [string | URL | Request, RequestInit?]
      ): Promise<Response> => {
        const url = input instanceof Request ? input.url : String(input);
        sent.push({ url, headers: new Headers(init?.headers), body: init?.body });
        if (url === DOCUMENT) {
          return new Response("<html></html>", {
            headers: documentTiming ? { "Server-Timing": documentTiming } : {},
          });
        }
        const answer = answers.shift() ?? lostIdentity();
        return answer instanceof Error ? Promise.reject(answer) : answer;
      },
      { preconnect: originalFetch.preconnect },
    );
  });

  afterEach(() => {
    for (const spy of spies.splice(0)) {
      spy.mockRestore();
    }
    globalThis.fetch = originalFetch;
    platform.isBrowser = originalIsBrowser;
  });

  it("repeats the refused write once, as the same request", async () => {
    let recovered = 0;
    const stop = onGuestLeadRecovered(() => {
      recovered += 1;
    });
    answers = [
      lostIdentity(),
      Response.json({ ...envelope, message: "Handler answer" }, { status: 400 }),
    ];
    const result = await write();
    stop();
    expect<string | null>(result.success ? null : result.message).toBe("Handler answer");
    expect(sent.map(({ url }) => url === DOCUMENT)).toEqual([
      false,
      true,
      false,
    ]);
    const [first, second] = calls();
    expect(second?.body).toEqual(first?.body);
    for (const name of ["x-request-id", IDEMPOTENCY_KEY_HEADER_NAME]) {
      expect(second?.headers.get(name)).toBe(first?.headers.get(name) ?? null);
    }
    expect(first?.headers.has(IDENTITY_RENEWED_HEADER)).toBe(false);
    expect(second?.headers.get(IDENTITY_RENEWED_HEADER)).toBe("1");
    expect(recovered).toBe(1);
  });

  it("never names the old guest when it asks for a new identity", async () => {
    await write();
    const [document] = documents();
    expect(document?.url).toBe(DOCUMENT);
    expect(document?.body).toBeUndefined();
    expect(JSON.stringify([...(document?.headers ?? [])])).not.toContain(
      OLD_LEAD,
    );
  });

  it("stops after one repeat that is refused again", async () => {
    documentTiming = `${DOCUMENT_LEAD_TIMING_METRIC};desc="cookie-set"`;
    const result = await write();
    expect(calls()).toHaveLength(2);
    expect(documents()).toHaveLength(1);
    expect(calls()[1]?.headers.get(IDENTITY_RENEWED_HEADER)).toBe("cookie-set");
    expect<string | null>(result.success ? null : result.message).toBe("Authentication error");
  });

  it("keeps a document without an identity from retrying a refused call", async () => {
    for (const state of ["degraded", "no-cookie"]) {
      sent = [];
      documentTiming = `edge;dur=2, ${DOCUMENT_LEAD_TIMING_METRIC};desc="${state}"`;
      expect((await write()).success).toBe(false);
      expect(calls()).toHaveLength(1);
      expect(documents()).toHaveLength(1);
      expect(documents()[0]?.headers.get(GUEST_RENEWAL_DOCUMENT_HEADER)).toBe("probe");
    }
  });

  it("repeats nothing a handler may have seen", async () => {
    const answered: (Response | Error)[] = [
      // A 401 of a handler has no `invalid_identity`.
      Response.json(envelope, { status: 401 }),
      Response.json({ ...envelope, error: "invalid_identity" }, { status: 403 }),
      Response.json({ ...envelope, error: "invalid_identity" }, { status: 500 }),
    ];
    for (const answer of answered) {
      sent = [];
      answers = [answer];
      expect((await write()).success).toBe(false);
      expect(sent).toHaveLength(1);
    }
  });

  it("does not repeat an account's write as a guest", async () => {
    const result = await write({
      isPublic: false,
      id: "00000000-0000-4000-8000-000000000004",
      leadId: OLD_LEAD,
      roles: [],
    });
    expect(sent).toHaveLength(1);
    expect(result.success ? null : result.message).toContain("sign in again");
    // Its error report is refused as well: the next call says why.
    await write();
    expect(calls()[1]?.headers.get(LOST_IDENTITY_HEADER)).toBe("signed-out");
  });

  it("asks for one document when several calls are refused together", async () => {
    await Promise.all([write(), write(), write()]);
    expect(documents()).toHaveLength(1);
    expect(calls()).toHaveLength(6);
  });

  // Last: the page remembers that its browser stores no cookies.
  it("says that cookies are blocked and stops asking for documents", async () => {
    storesCookies = false;
    const blocked = await write();
    expect(blocked.success ? null : blocked.message).toContain("cookies");
    expect(calls()).toHaveLength(1);
    await write();
    expect(calls()).toHaveLength(2);
    expect(documents()).toHaveLength(0);
  });
});
