/**
 * An add-on that removes the Cookie header leaves `document.cookie` working.
 * The page and the server together have to notice it: one round trip, no
 * guest created, no refused call repeated.
 */
import { afterEach, expect, it, spyOn } from "bun:test";
import * as cookies from "next-vibe/ui/lib/cookies";
import * as location from "next-vibe/ui/lib/location";
import { NextRequest } from "next-vibe/ui/lib/request";

import { proxy } from "@/proxy";

import { coreClientEnv } from "../../core/env-client";
import {
  GUEST_COOKIE_PROBE,
  GUEST_RENEWAL_DOCUMENT_HEADER,
  GUEST_RENEWAL_WITH_PROBE,
  readDocumentLeadTiming,
} from "../../logger/document-lead-timing";
import { createEndpointLogger } from "../../logger/server";
import * as leadOps from "../lead/middleware-ops";
import { explainLostIdentity, renewGuestIdentity } from "./lost-identity";

const DOCUMENT = "/en-US/threads/incognito/new";
const logger = createEndpointLogger(false, "en-US");
const originalFetch = globalThis.fetch;
const spies: { mockRestore: () => void }[] = [];

afterEach(() => {
  globalThis.fetch = originalFetch;
  for (const spy of spies.splice(0)) {
    spy.mockRestore();
  }
});

it("names blocked cookies when the browser keeps them but sends none", async () => {
  const jar = new Map<string, string>();
  const createLead = spyOn(leadOps, "createAnonymousLead");
  spies.push(
    createLead,
    spyOn(location, "getCurrentPathname").mockReturnValue(DOCUMENT),
    spyOn(cookies, "getCookie").mockImplementation(async (name) =>
      Promise.resolve(jar.get(name) ?? null),
    ),
    spyOn(cookies, "setCookie").mockImplementation(async (name, value) => {
      jar.set(name, value);
      await Promise.resolve();
    }),
    spyOn(cookies, "deleteCookie").mockImplementation(async (name) => {
      jar.delete(name);
      await Promise.resolve();
    }),
  );
  const answers: Response[] = [];
  globalThis.fetch = Object.assign(
    async (
      ...[, init]: [string | URL | Request, RequestInit?]
    ): Promise<Response> => {
      // The real server answers a request whose Cookie header was removed.
      const headers = new Headers(init?.headers);
      headers.set("sec-fetch-site", "same-origin");
      const answer = await proxy(
        new NextRequest(new URL(DOCUMENT, coreClientEnv.NEXT_PUBLIC_APP_URL), {
          headers,
        }),
      );
      answers.push(answer);
      return answer;
    },
    { preconnect: originalFetch.preconnect },
  );

  expect(jar.has(GUEST_COOKIE_PROBE)).toBe(false);
  expect(await renewGuestIdentity(logger)).toBe(false);
  expect(explainLostIdentity()).toBe("cookies-blocked");
  // The page remembers it: later calls ask for nothing more.
  expect(await renewGuestIdentity(logger)).toBe(false);

  expect(answers).toHaveLength(1);
  expect(answers[0]?.status).toBe(204);
  expect(answers[0]?.headers.getSetCookie()).toEqual([]);
  expect(createLead).not.toHaveBeenCalled();
});

it("answers a page whose probe arrives, and one of an older build, with a document", async () => {
  spies.push(
    spyOn(leadOps, "createAnonymousLead").mockResolvedValue(
      "00000000-0000-4000-8000-000000000001",
    ),
  );
  const ask = async (value: string, cookie?: string): Promise<string | null> =>
    readDocumentLeadTiming(
      (
        await proxy(
          new NextRequest(
            new URL(DOCUMENT, coreClientEnv.NEXT_PUBLIC_APP_URL),
            {
              headers: {
                [GUEST_RENEWAL_DOCUMENT_HEADER]: value,
                "sec-fetch-site": "same-origin",
                ...(cookie ? { cookie } : {}),
              },
            },
          ),
        )
      ).headers.get("server-timing"),
    );
  expect(
    await ask(GUEST_RENEWAL_WITH_PROBE, `${GUEST_COOKIE_PROBE}=1`),
  ).not.toBe("cookies-not-sent");
  expect(await ask("1")).not.toBe("cookies-not-sent");
});
