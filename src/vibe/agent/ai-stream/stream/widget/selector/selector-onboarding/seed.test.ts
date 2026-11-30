import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { scopedTranslation as hooksTranslation } from "next-vibe/unified-ui/hooks/i18n";
import { apiClient } from "next-vibe/unified-ui/hooks/store";

import { ModelSelectionType } from "../../../../../skills/enum";
import { addSkillFavorites } from "./seed";

const user: JwtPayloadType = {
  id: "bc4be5c8-d096-4a01-a2d8-17ca7dc9d83a",
  leadId: "8b1a8172-6df3-480c-bc1b-54118f161d99",
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
};

const networkLoss = fail({
  message: hooksTranslation
    .scopedT(defaultLocale)
    .t("apiUtils.errors.requestFailed", {
      path: "vibe/agent/skills/favorites/create",
      error: "Failed to fetch",
    }),
  errorType: ErrorResponseTypes.INTERNAL_ERROR,
});

const variant = {
  id: "conservative",
  isDefault: true,
  modelSelection: { selectionType: ModelSelectionType.FILTERS },
};

function captureLogger(): {
  logger: ReturnType<typeof createEndpointLogger>;
  error: ReturnType<typeof mock>;
  info: ReturnType<typeof mock>;
} {
  const error = mock();
  const info = mock();
  return {
    logger: { ...createEndpointLogger(false, defaultLocale), error, info },
    error,
    info,
  };
}

describe("addSkillFavorites retry", () => {
  afterEach(() => {
    mock.restore();
  });

  it("retries a create that never got an answer and logs no error", async () => {
    const mutate = spyOn(apiClient, "mutate")
      .mockResolvedValueOnce(networkLoss)
      .mockResolvedValueOnce(success({ id: "uncensored-2" }));
    spyOn(apiClient, "fetch").mockResolvedValue(success({ favorites: [] }));
    const { logger, error, info } = captureLogger();

    const created = await addSkillFavorites({
      skillId: "uncensored",
      icon: null,
      variants: [variant],
      deps: { user, logger, locale: defaultLocale },
    });

    expect(created).toEqual([
      { id: "uncensored-2", skillId: "uncensored__conservative" },
    ]);
    expect(mutate).toHaveBeenCalledTimes(2);
    expect(error).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      "Onboarding: favorite added on retry",
      expect.objectContaining({ skillId: "uncensored__conservative" }),
    );
  });

  it("uses the favorite a lost response already stored instead of duplicating it", async () => {
    const mutate = spyOn(apiClient, "mutate").mockResolvedValue(networkLoss);
    spyOn(apiClient, "fetch").mockResolvedValue(
      success({
        favorites: [{ id: "uncensored", skillId: "uncensored__conservative" }],
      }),
    );
    const { logger, error } = captureLogger();

    const created = await addSkillFavorites({
      skillId: "uncensored",
      icon: null,
      variants: [variant],
      deps: { user, logger, locale: defaultLocale },
    });

    expect(created).toEqual([
      { id: "uncensored", skillId: "uncensored__conservative" },
    ]);
    expect(mutate).toHaveBeenCalledTimes(1);
    expect(error).not.toHaveBeenCalled();
  });

  it("reports attempts and online state when the retry fails too", async () => {
    spyOn(apiClient, "mutate").mockResolvedValue(networkLoss);
    spyOn(apiClient, "fetch").mockResolvedValue(success({ favorites: [] }));
    const { logger, error } = captureLogger();

    const created = await addSkillFavorites({
      skillId: "uncensored",
      icon: null,
      variants: [variant],
      deps: { user, logger, locale: defaultLocale },
    });

    expect(created).toEqual([]);
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "Onboarding: failed to add favorite",
      expect.objectContaining({
        attempts: 2,
        retried: true,
        errorCode: ErrorResponseTypes.INTERNAL_ERROR.errorCode,
      }),
    );
  });

  it("does not retry a refusal that would fail the same way", async () => {
    const mutate = spyOn(apiClient, "mutate").mockResolvedValue(
      fail({
        message: hooksTranslation
          .scopedT(defaultLocale)
          .t("apiUtils.errors.requestFailed", {
            path: "vibe/agent/skills/favorites/create",
            error: "Forbidden",
          }),
        errorType: ErrorResponseTypes.FORBIDDEN,
      }),
    );
    const { logger, error } = captureLogger();

    await addSkillFavorites({
      skillId: "uncensored",
      icon: null,
      variants: [variant],
      deps: { user, logger, locale: defaultLocale },
    });

    expect(mutate).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "Onboarding: failed to add favorite",
      expect.objectContaining({ attempts: 1, retried: false }),
    );
  });
});
