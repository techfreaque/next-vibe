/** The server half of private reads (core/definition/private-read.ts). */

import { afterAll, describe, expect, it, spyOn } from "bun:test";
import { coreEnv } from "next-vibe/core/env";
import { NextRequest } from "next-vibe/ui/lib/request";

import contact from "@/contact/definition";
import { ContactRepository } from "@/contact/repository";
import { POST as contactPost } from "@/contact/route";
import {
  CSRF_TOKEN_COOKIE_NAME,
  CSRF_TOKEN_HEADER_NAME,
  LEAD_ID_COOKIE_NAME,
} from "@/env/constants";
import loginOptions from "@/user/public/login/options/definition";

import { AuthRepository } from "../../identity/auth/repository";
import { UserPermissionRole } from "../../identity/roles/enum";
import { Methods } from "../definition/enums";
import {
  READ_IN_BODY_CONTENT_TYPE,
  READ_IN_BODY_HEADER,
  TAKES_READ_IN_BODY_HEADER,
} from "../definition/private-read";
import type { WidgetData } from "../utils/json";
import { endpointsHandler } from "./multi";
import { success } from "./response.schema";

const TEXT = "someone@example.com";
const LOCALE = "en-GLOBAL";
const guest = {
  isPublic: true as const,
  leadId: "00000000-0000-4000-8000-000000000001",
  roles: [UserPermissionRole.PUBLIC],
};

const auth = spyOn(AuthRepository, "getAuthMinimalUser").mockResolvedValue(
  guest,
);
afterAll(() => {
  auth.mockRestore();
});

/** The route of a public read with an e-mail field, and what reached it. */
function loginOptionsRoute(): {
  received: WidgetData[];
  call: (request: NextRequest) => Promise<Response>;
} {
  const received: WidgetData[] = [];
  const { GET } = endpointsHandler({
    endpoint: loginOptions,
    [Methods.GET]: {
      handler: ({ data }) => {
        received.push(data);
        return Promise.resolve(
          success(loginOptions.GET.examples.responses.default),
        );
      },
    },
  });
  return {
    received,
    call: (request) =>
      GET(request, { params: Promise.resolve({ locale: LOCALE }) }),
  };
}

const ADDRESS = "https://example.test/api/en-GLOBAL/x";
const FIELDS = `email=${encodeURIComponent(TEXT)}`;

describe("a read with private fields", () => {
  it("is answered the same from the query and from the body", async () => {
    const { received, call } = loginOptionsRoute();
    const query = await call(new NextRequest(`${ADDRESS}?${FIELDS}`));
    const body = await call(
      new NextRequest(ADDRESS, {
        method: "POST",
        headers: {
          "content-type": READ_IN_BODY_CONTENT_TYPE,
          [READ_IN_BODY_HEADER]: Methods.GET,
        },
        body: FIELDS,
      }),
    );
    expect([query.status, body.status]).toEqual([200, 200]);
    expect(query.headers.get(TAKES_READ_IN_BODY_HEADER)).toBe("1");
    expect(received).toHaveLength(2);
    expect(received[0]).toMatchObject({ email: TEXT });
    expect(received[1]).toEqual(received[0]);
    expect(await body.json()).toEqual(await query.json());
  });

  it("is refused as a POST that does not say it is a read", async () => {
    const { received, call } = loginOptionsRoute();
    const refused = await call(
      new NextRequest(ADDRESS, {
        method: "POST",
        headers: { "content-type": READ_IN_BODY_CONTENT_TYPE },
        body: FIELDS,
      }),
    );
    expect(refused.status).toBe(405);
    expect(refused.headers.get("allow")).toBe("GET");
    expect(received).toEqual([]);
  });
});

describe("a write that claims to be a read", () => {
  const appUrl = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;
  const submit = spyOn(
    ContactRepository,
    "submitContactForm",
  ).mockImplementation((_data, _user, _locale, _logger, t) =>
    Promise.resolve(success({ success: t("response.success") })),
  );
  afterAll(() => {
    submit.mockRestore();
  });

  /** The contact form's own route, called by a browser that has a session. */
  async function send(
    headers: Record<string, string>,
    body = JSON.stringify(contact.POST.examples.requests.default),
  ): Promise<{ status: number; written: number }> {
    submit.mockClear();
    const response = await contactPost(
      new NextRequest(`${appUrl}/api/en-GLOBAL/contact`, {
        method: "POST",
        headers: {
          cookie: `${CSRF_TOKEN_COOKIE_NAME}=secret; ${LEAD_ID_COOKIE_NAME}=${guest.leadId}`,
          ...headers,
        },
        body,
      }),
      { params: Promise.resolve({ locale: LOCALE }) },
    );
    return { status: response.status, written: submit.mock.calls.length };
  }
  const json = { "content-type": "application/json" };
  const marked = { [READ_IN_BODY_HEADER]: Methods.GET };
  const token = { [CSRF_TOKEN_HEADER_NAME]: "secret" };

  it("is written once as usual when the session proves itself", async () => {
    const written = { status: 200, written: 1 };
    expect(await send({ ...json, ...token })).toEqual(written);
    expect(await send({ ...json, ...token, ...marked })).toEqual(written);
  });

  it("skips no check: other sites and missing tokens are refused", async () => {
    const refused = { status: 403, written: 0 };
    const foreign = {
      origin: "https://other.test",
      "sec-fetch-site": "cross-site",
      "sec-fetch-mode": "cors",
    };
    expect(await send(json)).toEqual(refused);
    expect(await send({ ...json, ...marked })).toEqual(refused);
    expect(await send({ ...json, ...marked, ...foreign })).toEqual(refused);
  });

  it("is never written when it looks like a read to the proxies", async () => {
    const read = { "content-type": READ_IN_BODY_CONTENT_TYPE, ...marked };
    expect(await send({ ...read, ...token }, FIELDS)).toEqual({
      status: 405,
      written: 0,
    });
  });
});
