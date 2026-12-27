import { describe, expect, it } from "bun:test";

import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserPermissionRole, UserRole } from "next-vibe/identity/roles/enum";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { CortexProtectionMode } from "../enum";
import protectEndpoint from "./definition";
import { scopedTranslation } from "./i18n";
import { CortexProtectRepository } from "./repository";

describe("CortexProtect", () => {
  // store.test.ts proves that the assistant can only add protection.
  it("lets the assistant lock a file when the user asks for it", () => {
    expect(protectEndpoint.POST.allowedRoles).not.toContain(
      UserRole.AI_TOOL_OFF,
    );
  });

  it("tags invalid paths with a typed denial code", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const { t } = scopedTranslation.scopedT(defaultLocale);

    const result = await CortexProtectRepository.setProtection({
      user: {
        id: "c8d910af-b361-4b3d-9374-e894d0a17929",
        leadId: "bc23e53d-cfb2-4023-b73e-92c384f90e2e",
        isPublic: false,
        roles: [UserPermissionRole.CUSTOMER],
      },
      toolExecutionContext: rootlessToolExecutionContext(),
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
