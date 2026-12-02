/**
 * Credit-priced endpoints (web search, fetch-url) bill only a successful
 * result. The generic handler used to deduct before the handler ran, so a
 * search where every provider failed (or a timeout) still cost the caller.
 */

import "server-only";

import { afterEach, describe, expect, it, spyOn } from "bun:test";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { scopedTranslation as sharedScopedTranslation } from "next-vibe/core/i18n/shared";
import { createGenericHandler } from "next-vibe/core/route/handler";
import {
  ErrorResponseTypes,
  fail,
  type HandlerResponse,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";

import { CreditRepository } from "@/credits/repository";
import { FEATURE_COSTS } from "@/products/repository-client";

import fetchUrlDefinitions from "../../agent/fetch-url-content/definition";

const endpoint = fetchUrlDefinitions.GET;
const sharedT = sharedScopedTranslation.scopedT(defaultLocale).t;

const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  error: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  vibe: () => undefined,
};

const customer: JwtPayloadType = {
  isPublic: false,
  id: "6f1d8a52-6b4c-4a35-9a0e-0d6c3c0f7a12",
  leadId: "0b8a4f3e-1c2d-4e5f-8a9b-7c6d5e4f3a22",
  roles: [UserPermissionRole.CUSTOMER],
};

const call = {
  data: { url: "https://example.com" },
  urlPathParams: {},
  locale: defaultLocale,
  logger,
  platform: Platform.CLI,
  user: customer,
  toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
};

function succeeded<T>(result: HandlerResponse<T>): boolean {
  return "success" in result && result.success === true;
}

const restores: Array<() => void> = [];
const deductCalls: Array<Parameters<typeof CreditRepository.deductCreditsForFeature>> = [];
afterEach(() => {
  for (const restore of restores.splice(0)) {
    restore();
  }
  deductCalls.length = 0;
});

/** Wallet stub: balance check answers `sufficientBalance`, deductions are recorded. */
function mockWallet(sufficientBalance: boolean): void {
  const sufficient = spyOn(CreditRepository, "hasSufficientCredits").mockResolvedValue(
    sufficientBalance,
  );
  const deduct = spyOn(CreditRepository, "deductCreditsForFeature").mockImplementation(
    (...args) => {
      deductCalls.push(args);
      return Promise.resolve(success({}));
    },
  );
  restores.push(
    () => sufficient.mockRestore(),
    () => deduct.mockRestore(),
  );
}

describe("generic handler credit billing", () => {
  it("bills nothing when the handler fails", async () => {
    mockWallet(true);
    const handler = createGenericHandler<CreateApiEndpointAny>({
      endpoint,
      handler: () =>
        fail({
          message: sharedT("errorTypes.internal_error"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        }),
    });
    const result = await handler({ ...call });
    expect(succeeded(result)).toBe(false);
    expect(deductCalls).toHaveLength(0);
  });

  it("bills nothing when the handler throws", async () => {
    mockWallet(true);
    const handler = createGenericHandler<CreateApiEndpointAny>({
      endpoint,
      handler: () => Promise.reject(new Error("upstream exploded")),
    });
    const result = await handler({ ...call });
    expect(succeeded(result)).toBe(false);
    expect(deductCalls).toHaveLength(0);
  });

  it("bills nothing for a success that fails response validation", async () => {
    mockWallet(true);
    const handler = createGenericHandler<CreateApiEndpointAny>({
      endpoint,
      handler: () => success({ message: 42 }),
    });
    const result = await handler({ ...call });
    expect(succeeded(result)).toBe(false);
    expect(deductCalls).toHaveLength(0);
  });

  it("preserves the fetch result and does not bill a verified site refusal", async () => {
    mockWallet(true);
    const refusal = {
      message: "The site could not find this page. Check the link.",
      fetchedUrl: call.data.url,
      content: "",
      statusCode: 404,
    };
    const handler = createGenericHandler<CreateApiEndpointAny>({
      endpoint,
      handler: () => success(refusal, { isErrorResponse: true }),
    });
    expect(await handler({ ...call })).toMatchObject({
      success: true,
      isErrorResponse: true,
      data: refusal,
    });
    expect(deductCalls).toHaveLength(0);
  });

  it("bills the endpoint price once for a delivered result", async () => {
    mockWallet(true);
    const handler = createGenericHandler<CreateApiEndpointAny>({
      endpoint,
      handler: () => success(endpoint.examples.responses.default),
    });
    const result = await handler({ ...call });
    expect(succeeded(result)).toBe(true);
    expect(deductCalls).toHaveLength(1);
    expect(deductCalls[0]?.[1]).toBe(FEATURE_COSTS.FETCH_URL_CONTENT);
  });

  it("refuses up front when the wallet cannot cover the price", async () => {
    mockWallet(false);
    let ran = false;
    const handler = createGenericHandler<CreateApiEndpointAny>({
      endpoint,
      handler: () => {
        ran = true;
        return success(endpoint.examples.responses.default);
      },
    });
    const result = await handler({ ...call });
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    });
    expect(ran).toBe(false);
    expect(deductCalls).toHaveLength(0);
  });
});
