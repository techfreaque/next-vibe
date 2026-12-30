/**
 * Creating an API key requires accepting the model providers' usage policies
 * (terms of service section "provider-policies"). The acceptance is stored on
 * the key row with the terms version.
 */

import { and, eq } from "drizzle-orm";
import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import { validateData } from "next-vibe/core/core-utils/validation";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { API_KEY_PROVIDER_POLICIES_VERSION } from "./constants";
import { userApiKeys } from "./db";
import apiKeysEndpoints from "./definition";
import { scopedTranslation } from "./i18n";
import { ApiKeysRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

describe("API key provider policies acceptance", () => {
  let owner: E2ECreditUser;

  beforeAll(async () => {
    owner = await createE2ECreditUser("api-key-provider-policies", 500);
  }, 60_000);

  afterAll(async () => {
    await db.delete(userApiKeys).where(eq(userApiKeys.userId, owner.user.id));
    await owner?.remove();
  }, 60_000);

  async function keyCount(): Promise<number> {
    const rows = await db
      .select({ id: userApiKeys.id })
      .from(userApiKeys)
      .where(eq(userApiKeys.userId, owner.user.id));
    return rows.length;
  }

  it("refuses to create a key when the policies are not accepted", async () => {
    const res = await sendTestRequest({
      endpoint: apiKeysEndpoints.POST,
      data: { name: "policies-declined", acceptProviderPolicies: false },
      user: owner.user,
      toolExecutionContext: undefined,
    });
    expect(res.success).toBe(false);

    const direct = await ApiKeysRepository.create(
      owner.user,
      "policies-declined-direct",
      null,
      false,
      defaultLocale,
      logger,
      undefined,
      t,
    );
    expect(direct.success).toBe(false);
    if (!direct.success) {
      expect(direct.message).toBe(
        t("create.form.acceptProviderPoliciesRequired"),
      );
    }
    expect(await keyCount()).toBe(0);
  });

  it("names the policies when a script leaves the acceptance out", () => {
    const refused = validateData(
      { name: "policies-missing" },
      apiKeysEndpoints.POST.requestSchema,
      logger,
      Platform.CLI,
      "api-keys/POST",
      defaultLocale,
      apiKeysEndpoints.POST,
    );
    expect(JSON.stringify(refused)).toContain(
      t("create.form.acceptProviderPoliciesRequired"),
    );
  });

  it("creates the key and stores when and which terms were accepted", async () => {
    const before = Date.now();
    const res = await sendTestRequest({
      endpoint: apiKeysEndpoints.POST,
      data: { name: "policies-accepted", acceptProviderPolicies: true },
      user: owner.user,
      toolExecutionContext: undefined,
    });
    expect(res.success, JSON.stringify(res)).toBe(true);
    if (!res.success) {
      return;
    }
    const [row] = await db
      .select({
        acceptedAt: userApiKeys.providerPoliciesAcceptedAt,
        version: userApiKeys.providerPoliciesVersion,
      })
      .from(userApiKeys)
      .where(
        and(
          eq(userApiKeys.id, res.data.id),
          eq(userApiKeys.userId, owner.user.id),
        ),
      );
    expect(row?.version).toBe(API_KEY_PROVIDER_POLICIES_VERSION);
    expect(row?.acceptedAt).toBeInstanceOf(Date);
    expect(row?.acceptedAt?.getTime() ?? 0).toBeGreaterThanOrEqual(
      before - 5_000,
    );
  });

  it("keeps the failed entitlement gate in private refusal evidence", async () => {
    const free = await createE2ECreditUser("api-key-free", 0);
    try {
      const result = await ApiKeysRepository.create(
        free.user, "free-account", null, true, defaultLocale, logger, undefined, t,
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errorType.errorCode).toBe(402);
        expect(httpFailureSource(result)).toMatchObject({
          stage: "handler-result",
          denialCode: "api-key-no-qualifying-entitlement",
          evidence: { keyCreationGate: "no-qualifying-entitlement" },
        });
        expect(JSON.stringify(result)).not.toContain("keyCreationGate");
      }
    } finally {
      await free.remove();
    }
  });
});
