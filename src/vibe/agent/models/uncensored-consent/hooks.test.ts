import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { afterEach, describe, expect, it } from "vitest";

import { DEFAULT_CHAT_MODEL_ID } from "../../ai-stream/constants";
import { ChatModelId } from "../../ai-stream/models";
import uncensoredConsentEndpoints from "./definition";
import { canSendWithModel, useUncensoredConsentGate } from "./hooks";

const logger = createEndpointLogger(false, defaultLocale);

afterEach(() => {
  useUncensoredConsentGate.getState().close();
});

describe("canSendWithModel", () => {
  it("opens the composer gate without resend when an under-18 user tries to send on an uncensored model", () => {
    apiClient.updateEndpointData(uncensoredConsentEndpoints.GET, logger, () =>
      success({
        consented: false,
        consentedAt: null,
        version: null,
        underage: true,
      }),
    );

    const allowed = canSendWithModel(ChatModelId.UNCENSORED_LM_V1_2, logger);
    const gate = useUncensoredConsentGate.getState();

    expect(allowed).toBe(false);
    expect(gate.open).toBe(true);
    expect(gate.prompt).toBe("send");
    expect(gate.resendOnAgree).toBe(false);
    expect(gate.modelName).toBeTruthy();
  });

  it("opens the composer gate with resend enabled when an adult has not consented yet", () => {
    apiClient.updateEndpointData(uncensoredConsentEndpoints.GET, logger, () =>
      success({
        consented: false,
        consentedAt: null,
        version: null,
        underage: false,
      }),
    );

    const allowed = canSendWithModel(ChatModelId.UNCENSORED_LM_V1_2, logger);
    const gate = useUncensoredConsentGate.getState();

    expect(allowed).toBe(false);
    expect(gate.open).toBe(true);
    expect(gate.prompt).toBe("send");
    expect(gate.resendOnAgree).toBe(true);
  });

  it("allows mainstream models even when the user declared under 18", () => {
    apiClient.updateEndpointData(uncensoredConsentEndpoints.GET, logger, () =>
      success({
        consented: false,
        consentedAt: null,
        version: null,
        underage: true,
      }),
    );

    const allowed = canSendWithModel(DEFAULT_CHAT_MODEL_ID, logger);
    expect(allowed).toBe(true);
    expect(useUncensoredConsentGate.getState().open).toBe(false);
  });
});
