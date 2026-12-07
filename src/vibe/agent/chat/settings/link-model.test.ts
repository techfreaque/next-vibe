import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";

import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import * as chunkReload from "next-vibe/logger/chunk-reload";
import type { EndpointLogger } from "next-vibe/logger/types";
import { apiClient } from "next-vibe/unified-ui/hooks/store";

import { ChatModelId } from "../../ai-stream/models";
import { buildPrefillUrl } from "../../ai-stream/stream/hooks/use-query-prefill";
import { applyLinkedChatModel } from "./link-model";

// oxlint-disable-next-line restricted/restricted-syntax -- test fixture text
const chunkFailMessage = "Failed to save settings — Loading chunk 111787 failed." as TranslatedKeyType;
// oxlint-disable-next-line restricted/restricted-syntax -- test fixture text
const serverFailMessage = "Failed to save settings — internal error" as TranslatedKeyType;

const testUser: JwtPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-000000000002",
  roles: [],
};

function makeLogger(): {
  logger: EndpointLogger;
  error: ReturnType<typeof mock>;
} {
  const error = mock(() => undefined);
  return {
    error,
    logger: {
      isDebugEnabled: false,
      error,
      warn: () => undefined,
      info: () => undefined,
      debug: () => undefined,
      vibe: () => undefined,
    },
  };
}

describe("applyLinkedChatModel & buildPrefillUrl", () => {
  const spies: Array<{ mockRestore: () => void }> = [];

  afterEach(() => {
    while (spies.length > 0) {
      spies.pop()?.mockRestore();
    }
  });

  it("returns reloading without duplicate error log or refetch when a chunk reload is pending (prod Gebn-z72wz5ZcBHo)", async () => {
    const { logger, error } = makeLogger();
    const updateSpy = spyOn(apiClient, "updateEndpointData").mockImplementation(
      () => undefined,
    );
    const mutateSpy = spyOn(apiClient, "mutate").mockResolvedValue(
      fail({
        message: chunkFailMessage,
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      }),
    );
    const refetchSpy = spyOn(apiClient, "refetchEndpoint").mockResolvedValue(
      undefined,
    );
    const reloadSpy = spyOn(
      chunkReload,
      "isChunkReloadPending",
    ).mockReturnValue(true);
    spies.push(updateSpy, mutateSpy, refetchSpy, reloadSpy);

    const outcome = await applyLinkedChatModel({
      modelId: ChatModelId.GPT_5_MINI,
      fallbackSettings: null,
      user: testUser,
      logger,
      locale: "en-GLOBAL",
    });

    expect(outcome).toBe("reloading");
    expect(error).not.toHaveBeenCalled();
    expect(refetchSpy).not.toHaveBeenCalled();
  });

  it("logs and refetches on a genuine non-reload settings failure", async () => {
    const { logger, error } = makeLogger();
    const updateSpy = spyOn(apiClient, "updateEndpointData").mockImplementation(
      () => undefined,
    );
    const mutateSpy = spyOn(apiClient, "mutate").mockResolvedValue(
      fail({
        message: serverFailMessage,
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      }),
    );
    const refetchSpy = spyOn(apiClient, "refetchEndpoint").mockResolvedValue(
      undefined,
    );
    const reloadSpy = spyOn(
      chunkReload,
      "isChunkReloadPending",
    ).mockReturnValue(false);
    spies.push(updateSpy, mutateSpy, refetchSpy, reloadSpy);

    const outcome = await applyLinkedChatModel({
      modelId: ChatModelId.GPT_5_MINI,
      fallbackSettings: null,
      user: testUser,
      logger,
      locale: "en-GLOBAL",
    });

    expect(outcome).toBe("failed");
    expect(error).toHaveBeenCalledWith(
      "Failed to apply linked chat model",
      expect.objectContaining({
        modelId: ChatModelId.GPT_5_MINI,
        message: serverFailMessage,
      }),
    );
    expect(refetchSpy).toHaveBeenCalledTimes(1);
  });

  it("returns applied and re-seeds cache when settings save succeeds", async () => {
    const { logger, error } = makeLogger();
    const updateSpy = spyOn(apiClient, "updateEndpointData").mockImplementation(
      () => undefined,
    );
    const mutateSpy = spyOn(apiClient, "mutate").mockResolvedValue(
      success({}),
    );
    spies.push(updateSpy, mutateSpy);

    const outcome = await applyLinkedChatModel({
      modelId: ChatModelId.GPT_5_MINI,
      fallbackSettings: null,
      user: testUser,
      logger,
      locale: "en-GLOBAL",
    });

    expect(outcome).toBe("applied");
    expect(error).not.toHaveBeenCalled();
    expect(updateSpy).toHaveBeenCalledTimes(2);
  });

  it("preserves ?model= while stripping other prefill params when preserveModel is true", () => {
    expect(
      buildPrefillUrl(
        "/en-GLOBAL/threads/incognito/new",
        "?q=hello&model=gpt-5-mini&skill=coder&ref=abc&keep=1",
        { preserveModel: true },
      ),
    ).toBe("/en-GLOBAL/threads/incognito/new?model=gpt-5-mini&keep=1");

    expect(
      buildPrefillUrl(
        "/en-GLOBAL/threads/incognito/new",
        "?model=gpt-5-mini&keep=1",
      ),
    ).toBe("/en-GLOBAL/threads/incognito/new?keep=1");
  });
});
