/**
 * E2E: reset-token validation. The reset page validates server-side (its
 * live and dead link states are covered by reset-confirm.e2e) and the
 * endpoint serves guests only (signed-out visitors get a sign-in hub at
 * /tools), so its contract is exercised from a guest's browser against the
 * running server.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { E2EFixtures } from "next-vibe/tooling/testing/e2e/harness";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { VisitorResponse } from "next-vibe/tooling/testing/e2e/visitor-request";
import { visitorRequest } from "next-vibe/tooling/testing/e2e/visitor-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";
import { z } from "zod";

import { scopedTranslation } from "../i18n";
import { PasswordRepository } from "../repository";
import resetValidateEndpoints from "./definition";

const endpoint = resetValidateEndpoints.GET;
const { t } = scopedTranslation.scopedT(defaultLocale);

const okResponse = z.object({
  success: z.literal(true),
  data: endpoint.responseSchema,
});
const failedResponse = z.object({
  success: z.literal(false),
  message: z.string(),
});

/** GET the endpoint from this test's anonymous visitor's browser. */
function validateToken(
  { page, baseUrl }: Pick<E2EFixtures, "page" | "baseUrl">,
  token: string,
): Promise<VisitorResponse> {
  return visitorRequest(
    page,
    baseUrl,
    endpoint,
    { tokenInput: { token } },
    "/user/reset-password",
  );
}

describe("E2E: reset password token validation", () => {
  const e2e = useE2E("user/public/reset-password/validate");

  e2e.it("confirms a live reset token", async (fixtures) => {
    const email = fixtures.uniqueEmail("reset-validate");
    const created = await createTestUser(email);
    expect(created.success, JSON.stringify(created)).toBe(true);
    if (!created.success) return;
    fixtures.cleanup(() => deleteTestUser(created.data.user.id));
    const token = await PasswordRepository.createResetToken(
      email,
      defaultLocale,
      createEndpointLogger(false, defaultLocale),
      t,
    );
    expect(token.success).toBe(true);
    if (!token.success || token.data === null) return;

    const live = await validateToken(fixtures, token.data);
    expect(live.status, JSON.stringify(live.body)).toBe(200);
    const { response } = okResponse.parse(live.body).data;
    expect(response.valid).toBe(true);
    expect(response.message).toBe(t("validate.success.description"));
  });

  e2e.it("rejects an unknown token", async (fixtures) => {
    const unknown = await validateToken(fixtures, "not-a-real-token");
    expect(unknown.status, JSON.stringify(unknown.body)).not.toBe(200);
    // A caller without our page headers also gets a pointer to the API docs.
    expect(failedResponse.parse(unknown.body).message).toContain(
      t("errors.tokenInvalid"),
    );
  });

  e2e.it("rejects an empty token on the server", async (fixtures) => {
    const empty = await validateToken(fixtures, "");
    expect(empty.status, JSON.stringify(empty.body)).toBe(400);
    failedResponse.parse(empty.body);
  });
});
