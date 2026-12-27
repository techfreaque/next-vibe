import { describe, expect, it, spyOn } from "bun:test";

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  hasReportedHttpRefusal,
  httpFailureSource,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { CortexProtectionMode } from "../enum";
import protectEndpoint from "./definition";
import { scopedTranslation } from "./i18n";
import { CortexProtectRepository } from "./repository";

describe("CortexProtect", () => {
  it("excludes AI tool callers in the endpoint definition", () => {
    expect(protectEndpoint.POST.allowedRoles).toContain(UserRole.AI_TOOL_OFF);
  });

  it("tags AI caller refusals with a typed denial code and marks the HTTP refusal reported", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT(defaultLocale);
    try {
      const result = await CortexProtectRepository.setProtection({
        userId: "user-1",
        locale: defaultLocale,
        path: "/memories/protected",
        protectionMode: CortexProtectionMode.CONFIRM,
        platform: Platform.AI,
        logger,
        t,
      });

      expect(result.success).toBe(false);
      if (result.success) {
        return;
      }
      expect(result.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
      expect(httpFailureSource(result)).toEqual({
        stage: "handler-result",
        denialCode: "cortex-protect-ai-forbidden",
      });
      expect(hasReportedHttpRefusal(result)).toBe(true);
      expect(warn).toHaveBeenCalledWith(
        "[CortexProtect] AI caller attempted to modify protection",
        {
          path: "/memories/protected",
          protectionMode: CortexProtectionMode.CONFIRM,
        },
      );
    } finally {
      warn.mockRestore();
    }
  });

  it("tags invalid paths with a typed denial code", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const { t } = scopedTranslation.scopedT(defaultLocale);

    const result = await CortexProtectRepository.setProtection({
      userId: "user-1",
      locale: defaultLocale,
      path: "/",
      protectionMode: CortexProtectionMode.BLOCK,
      platform: Platform.NEXT_API,
      logger,
      t,
    });

    expect(result.success).toBe(false);
    if (result.success) {
      return;
    }
    expect(result.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    expect(httpFailureSource(result)).toEqual({
      stage: "handler-result",
      denialCode: "cortex-protect-invalid-path",
    });
  });
});
