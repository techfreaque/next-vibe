import { describe, expect, it, spyOn } from "bun:test";

import { makeHeadlessContext } from "../../core/execution-context";
import { defaultLocale } from "../../core/i18n/core/config";
import { ErrorResponseTypes } from "../../core/route/response.schema";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import { scopedTranslation } from "../../platforms/ai/i18n";
import { Platform } from "../../platforms/platforms";
import { RemoteConnectionRepository } from "../../remote-connection/repository";
import { CallbackMode } from "../constants";
import { RemoteDispatch } from "./remote";
import { validateRemoteCliInput } from "./remote-cli-validate";

const adminUser: JwtPrivatePayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  roles: [UserPermissionRole.ADMIN],
};

describe("validateRemoteCliInput", () => {
  it("rejects unknown CLI flags when every key is unknown (error-logs --page / --pageSize)", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const warnSpy = spyOn(logger, "warn").mockImplementation(() => undefined);
    const errorSpy = spyOn(logger, "error").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT(defaultLocale);

    try {
      const pageResult = await validateRemoteCliInput({
        ctx: { locale: defaultLocale, logger, platform: Platform.CLI, t },
        toolName: "error-logs",
        input: { page: 1 },
      });
      expect(pageResult?.success).toBe(false);
      expect(pageResult?.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
      expect(pageResult?.message).toContain("page");
      expect(pageResult?.message).toContain("limit");

      const pageSizeResult = await validateRemoteCliInput({
        ctx: { locale: defaultLocale, logger, platform: Platform.CLI, t },
        toolName: "error-logs",
        input: { pageSize: 100 },
      });
      expect(pageSizeResult?.success).toBe(false);
      expect(pageSizeResult?.message).toContain("pageSize");

      expect(warnSpy).not.toHaveBeenCalled();
      expect(errorSpy).not.toHaveBeenCalled();
    } finally {
      warnSpy.mockRestore();
      errorSpy.mockRestore();
    }
  });

  it("rejects partially unknown CLI flags before a remote call drops them (grant-credits --userId)", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const { t } = scopedTranslation.scopedT(defaultLocale);

    const result = await validateRemoteCliInput({
      ctx: { locale: defaultLocale, logger, platform: Platform.CLI, t },
      toolName: "grant-credits",
      input: {
        amount: 800,
        reason: "enums.grantReason.feedback",
        userId: "00000000-0000-4000-8000-000000000010",
      },
    });

    expect(result?.success).toBe(false);
    expect(result?.errorType).toBe(ErrorResponseTypes.VALIDATION_ERROR);
    expect(result?.message).toContain("userId");
    expect(result?.message).toContain("targetUserId");
  });

  it("rejects invalid CLI field formats locally before contacting the peer (graphs trigger --rangeTo=now)", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const lookupSpy = spyOn(
      RemoteConnectionRepository,
      "getConnectionTransportForInstance",
    );
    const { t } = scopedTranslation.scopedT(defaultLocale);

    try {
      const phase = await RemoteDispatch.dispatch({
        ctx: {
          user: adminUser,
          toolName: "vibe_dataflow_graphs_id_trigger_POST",
          locale: defaultLocale,
          logger,
          t,
          toolExecutionContext: makeHeadlessContext(
            new AbortController().signal,
            undefined,
            "UTC",
          ),
          resolvedModelId: null,
          platform: Platform.CLI,
        },
        data: {
          toolName: "vibe_dataflow_graphs_id_trigger_POST",
          callbackMode: CallbackMode.WAIT,
          input: {
            id: "00000000-0000-4000-8000-000000000099",
            rangeFrom: "2025-11-01T00:00:00Z",
            rangeTo: "now",
          },
        },
        input: {
          id: "00000000-0000-4000-8000-000000000099",
          rangeFrom: "2025-11-01T00:00:00Z",
          rangeTo: "now",
        },
        instanceId: "remote-peer",
      });

      expect(phase.kind).toBe("return");
      if (phase.kind === "return") {
        expect(phase.value.success).toBe(false);
        if (!phase.value.success) {
          expect(phase.value.errorType).toBe(
            ErrorResponseTypes.VALIDATION_ERROR,
          );
        }
      }
      expect(lookupSpy).not.toHaveBeenCalled();
    } finally {
      lookupSpy.mockRestore();
    }
  });

  it("accepts valid CLI inputs and skips non-CLI platforms and unknown remote tools", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const { t } = scopedTranslation.scopedT(defaultLocale);

    expect(
      await validateRemoteCliInput({
        ctx: { locale: defaultLocale, logger, platform: Platform.CLI, t },
        toolName: "error-logs",
        input: { limit: 10 },
      }),
    ).toBeNull();

    expect(
      await validateRemoteCliInput({
        ctx: { locale: defaultLocale, logger, platform: Platform.CLI, t },
        toolName: "vibe_dataflow_graphs_id_trigger_POST",
        input: {
          id: "00000000-0000-4000-8000-000000000099",
          rangeFrom: "2025-11-01T00:00:00Z",
          rangeTo: "2026-12-07T01:00:00Z",
        },
      }),
    ).toBeNull();

    expect(
      await validateRemoteCliInput({
        ctx: { locale: defaultLocale, logger, platform: Platform.NEXT_API, t },
        toolName: "error-logs",
        input: { page: 1 },
      }),
    ).toBeNull();

    expect(
      await validateRemoteCliInput({
        ctx: { locale: defaultLocale, logger, platform: Platform.CLI, t },
        toolName: "remote-only-unregistered-tool",
        input: { anything: true },
      }),
    ).toBeNull();
  });
});
