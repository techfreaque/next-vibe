/**
 * E2E: login options. No customer page mounts the endpoint and it serves
 * guests only (signed-out visitors get a sign-in hub at /tools), so its
 * contract is exercised from a guest's browser against the running server;
 * the login page proves no fake social buttons reach the customer.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { identityEnv } from "next-vibe/identity/env";
import type { E2EFixtures } from "next-vibe/tooling/testing/e2e/harness";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { VisitorResponse } from "next-vibe/tooling/testing/e2e/visitor-request";
import { visitorRequest } from "next-vibe/tooling/testing/e2e/visitor-request";
import { describe, expect } from "vitest";
import { z } from "zod";

import { scopedTranslation as loginScopedTranslation } from "../i18n";
import loginOptionsEndpoints from "./definition";

const endpoint = loginOptionsEndpoints.GET;
const loginT = loginScopedTranslation.scopedT(defaultLocale).t;

const okResponse = z.object({
  success: z.literal(true),
  data: endpoint.responseSchema,
});
const failedResponse = z.object({
  success: z.literal(false),
  message: z.string(),
});

/** GET the endpoint from this test's anonymous visitor's browser. */
function requestOptions(
  { page, baseUrl }: Pick<E2EFixtures, "page" | "baseUrl">,
  email?: string,
): Promise<VisitorResponse> {
  return visitorRequest(page, baseUrl, endpoint, email === undefined ? {} : { email }, "/user/login");
}

describe("E2E: login options", () => {
  const e2e = useE2E("user/public/login/options");

  e2e.it("returns personalised options for a known email", async (fixtures) => {
    // Without an email: the general options
    const general = await requestOptions(fixtures);
    expect(general.status, JSON.stringify(general.body)).toBe(200);
    okResponse.parse(general.body);

    const known = await requestOptions(fixtures, identityEnv.VIBE_ADMIN_USER_EMAIL);
    expect(known.status, JSON.stringify(known.body)).toBe(200);
    const { response } = okResponse.parse(known.body).data;
    expect(response.forUser).toBe(identityEnv.VIBE_ADMIN_USER_EMAIL);
    expect(response.loginMethods.password.enabled).toBe(true);
    // No user OAuth exists — no provider may be advertised
    expect(response.loginMethods.social.enabled).toBe(false);
    expect(response.loginMethods.social.providers).toEqual([]);

    // No fake social buttons reach the customer on the login page
    const { gotoReady, page } = fixtures;
    await gotoReady("/user/login", () =>
      page.locator("[data-hydrated]").first().waitFor(),
    );
    for (const key of [
      "enums.socialProviders.google",
      "enums.socialProviders.github",
      "enums.socialProviders.facebook",
    ] as const) {
      expect(
        await page.getByText(loginT(key), { exact: true }).count(),
      ).toBe(0);
    }
  });

  e2e.it("answers an unknown email like a known one (no account probing)", async (fixtures) => {
    const unknown = await requestOptions(fixtures, fixtures.uniqueEmail("nobody"));
    expect(unknown.status, JSON.stringify(unknown.body)).toBe(200);
    okResponse.parse(unknown.body);
  });

  e2e.it("rejects a malformed email on the server", async (fixtures) => {
    const malformed = await requestOptions(fixtures, "not-an-email");
    expect(malformed.status, JSON.stringify(malformed.body)).toBe(400);
    failedResponse.parse(malformed.body);
  });
});
