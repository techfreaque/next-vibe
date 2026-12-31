import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import * as media from "next-vibe/ui/lib/media";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_CHAT_MODEL_ID } from "../../ai-stream/constants";
import { ChatModelId } from "../../ai-stream/models";
import uncensoredConsentEndpoints from "./definition";
import {
  canSendWithModel,
  checkUncensoredConsentBeforeSend,
  markUncensoredConsentMissing,
  resolveUncensoredConsent,
  submitUncensoredConsent,
  useUncensoredConsentGate,
} from "./hooks";
import { scopedTranslation } from "./i18n";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

afterEach(() => {
  vi.restoreAllMocks();
  useUncensoredConsentGate.getState().close();
});

it("keeps the public rules decision when model consent is refused", () => {
  const publicRulesAcceptedAt = new Date("2026-01-01T00:00:00Z");
  apiClient.updateEndpointData(uncensoredConsentEndpoints.GET, logger, () =>
    success({
      consented: true,
      consentedAt: publicRulesAcceptedAt,
      version: 1,
      publicRulesAcceptedAt,
      publicRulesVersion: 1,
    }),
  );

  markUncensoredConsentMissing(logger);

  expect(apiClient.getEndpointData(uncensoredConsentEndpoints.GET, logger)).toEqual(
    success({
      consented: false,
      consentedAt: null,
      version: null,
      publicRulesAcceptedAt,
      publicRulesVersion: 1,
    }),
  );
});

describe("submitUncensoredConsent", () => {
  const user = {
    isPublic: true,
    leadId: "00000000-0000-4000-8000-000000000001",
    roles: [UserPermissionRole.PUBLIC],
  } satisfies Parameters<typeof submitUncensoredConsent>[0];
  const rejected = fail({
    message: t("errors.saveFailed"),
    errorType: ErrorResponseTypes.INTERNAL_ERROR,
  });
  const lostResponse = { ...rejected, noHttpResponse: true } as const;
  const lostBody = { ...rejected, interruptedWriteResponse: true } as const;
  const mockInterruptedWrite = (response: typeof lostResponse | typeof lostBody) =>
    vi.spyOn(apiClient, "mutate").mockImplementation(async (...args) => {
      await args[6]?.confirmLostWrite?.("consent-request");
      return response;
    });
  const pending = {
    consented: false,
    consentedAt: null,
    version: null,
  };
  const awaitingDecision = success(pending);
  const accepted = success({
    consented: true,
    consentedAt: new Date("2026-01-01T00:00:00.000Z"),
    version: 1,
  });

  beforeEach(() => {
    vi.spyOn(media, "isOnline").mockReturnValue(true);
  });

  it.each([lostResponse, lostBody])("completes a decision already confirmed by the server after an interrupted response %#", async (response) => {
    const mutate = mockInterruptedWrite(response);
    const fetch = vi.spyOn(apiClient, "fetch").mockResolvedValue(accepted);

    expect(await submitUncensoredConsent(user, logger, defaultLocale))
      .toEqual(accepted);
    expect(mutate).toHaveBeenCalledTimes(1);
    expect(mutate.mock.calls[0]?.[6]).toEqual({
      retryPreRequestTransport: { idempotent: false },
      confirmLostWrite: expect.any(Function),
    });
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0]?.[0]).toBe(uncensoredConsentEndpoints.GET);
  });

  it("keeps the original failure when the fresh read does not confirm the decision", async () => {
    const mutate = mockInterruptedWrite(lostResponse);
    const fetch = vi.spyOn(apiClient, "fetch")
      .mockResolvedValueOnce(awaitingDecision)
      .mockResolvedValueOnce(rejected);

    for (let attempt = 0; attempt < 2; attempt++) {
      expect(await submitUncensoredConsent(user, logger, defaultLocale))
        .toEqual(lostResponse);
    }
    expect(mutate).toHaveBeenCalledTimes(2);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("preserves a received error without reading consent or repeating the write", async () => {
    const mutate = vi.spyOn(apiClient, "mutate").mockResolvedValue(rejected);
    const fetch = vi.spyOn(apiClient, "fetch");

    expect(await submitUncensoredConsent(user, logger, defaultLocale))
      .toEqual(rejected);
    expect(mutate).toHaveBeenCalledTimes(1);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("keeps the transport error and skips the read while offline", async () => {
    vi.spyOn(media, "isOnline").mockReturnValue(false);
    const mutate = mockInterruptedWrite(lostResponse);
    const fetch = vi.spyOn(apiClient, "fetch");

    expect(await submitUncensoredConsent(user, logger, defaultLocale))
      .toEqual(lostResponse);
    expect(mutate).toHaveBeenCalledTimes(1);
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("canSendWithModel", () => {
  it("allows callers to hold an uncensored send without automatic resend", () => {
    apiClient.updateEndpointData(uncensoredConsentEndpoints.GET, logger, () =>
      success({
        consented: false,
        consentedAt: null,
        version: null,
      }),
    );

    const allowed = canSendWithModel(ChatModelId.UNCENSORED_LM_V1_2, logger, false);
    const gate = useUncensoredConsentGate.getState();

    expect(allowed).toBe(false);
    expect(gate.open).toBe(true);
    expect(gate.prompt).toBe("send");
    expect(gate.resendOnAgree).toBe(false);
    expect(gate.modelName).toBeTruthy();
  });

  it("opens the composer gate with resend enabled when consent is missing", () => {
    apiClient.updateEndpointData(uncensoredConsentEndpoints.GET, logger, () =>
      success({
        consented: false,
        consentedAt: null,
        version: null,
      }),
    );

    const allowed = canSendWithModel(ChatModelId.UNCENSORED_LM_V1_2, logger);
    const gate = useUncensoredConsentGate.getState();

    expect(allowed).toBe(false);
    expect(gate.open).toBe(true);
    expect(gate.prompt).toBe("send");
    expect(gate.resendOnAgree).toBe(true);
  });

  it("allows mainstream models when consent is missing", () => {
    apiClient.updateEndpointData(uncensoredConsentEndpoints.GET, logger, () =>
      success({
        consented: false,
        consentedAt: null,
        version: null,
      }),
    );

    const allowed = canSendWithModel(DEFAULT_CHAT_MODEL_ID, logger);
    expect(allowed).toBe(true);
    expect(useUncensoredConsentGate.getState().open).toBe(false);
  });
});

describe("checkUncensoredConsentBeforeSend", () => {
  const user = {
    isPublic: true,
    leadId: "00000000-0000-4000-8000-000000000001",
    roles: [UserPermissionRole.PUBLIC],
  } satisfies Parameters<typeof checkUncensoredConsentBeforeSend>[1];
  const declined = { consented: false, consentedAt: null, version: null };
  const accepted = {
    consented: true,
    consentedAt: new Date("2026-01-01T00:00:00Z"),
    version: 1,
  };

  it.each([
    { cached: accepted, current: declined },
    { cached: declined, current: accepted },
  ])("reads the current visitor's consent after identity invalidation %#", async ({
    cached,
    current,
  }) => {
    apiClient.updateEndpointData(uncensoredConsentEndpoints.GET, logger, () =>
      success(cached),
    );
    await apiClient.refetchEndpointVariants(uncensoredConsentEndpoints.GET, logger);
    const fetch = vi.spyOn(apiClient, "fetch").mockResolvedValue(success(current));

    expect(await checkUncensoredConsentBeforeSend(
      ChatModelId.UNCENSORED_LM_V1_2,
      user,
      logger,
      defaultLocale,
    )).toBe(current.consented);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(useUncensoredConsentGate.getState().resendOnAgree).toBe(!current.consented);
  });
});

// Prod b0fmFi52G0aUaC-b 12-31: a send with an unknown status was refused.
describe("resolveUncensoredConsent", () => {
  const user = {
    isPublic: true,
    leadId: "00000000-0000-4000-8000-000000000001",
    roles: [UserPermissionRole.PUBLIC],
  } satisfies Parameters<typeof resolveUncensoredConsent>[0];
  const declined = { consented: false, consentedAt: null, version: null };
  const forget = async (): Promise<void> => {
    apiClient.updateEndpointData(uncensoredConsentEndpoints.GET, logger, () =>
      success(declined),
    );
    await apiClient.refetchEndpointVariants(
      uncensoredConsentEndpoints.GET,
      logger,
    );
  };

  it("asks when the status is unknown, and only then", async () => {
    await forget();
    const fetch = vi
      .spyOn(apiClient, "fetch")
      .mockResolvedValue(success(declined));
    expect(await resolveUncensoredConsent(user, logger, defaultLocale)).toBe(
      false,
    );
    expect(await resolveUncensoredConsent(user, logger, defaultLocale)).toBe(
      false,
    );
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("leaves the decision to the server when nobody answers", async () => {
    await forget();
    vi.spyOn(apiClient, "fetch").mockResolvedValue(
      fail({
        message: t("errors.saveFailed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      }),
    );
    expect(
      await resolveUncensoredConsent(user, logger, defaultLocale),
    ).toBeNull();
  });
});
