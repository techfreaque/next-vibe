import { createHash } from "node:crypto";

import { expect, it, spyOn } from "bun:test";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { httpFailureSource, setHttpSecurityContext } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";

import { RUN_CODE_LIMITS } from "./constants";
import { scopedTranslation } from "./i18n";
import { RunCodeRepository } from "./repository";
import * as sandbox from "./sandbox/pool";

it("keeps the active Python limit and observed runtime on the HTTP refusal", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const wallMs = RUN_CODE_LIMITS.wallSeconds * 1_000;
  const stopped = spyOn(sandbox, "runInSandbox").mockResolvedValue({
    ok: false,
    kind: "wall-limit",
    detail: "internal sandbox diagnostic",
    cpuSeconds: 1.5,
    peakMemoryMb: 14,
    wallMs,
    timing: { assetsMs: 21, slotWaitMs: 120, bootMs: 300 },
  });
  const currentToolMessageId = "fixture-python-tool";
  const request = new NextRequest("https://example.test/api/en-US/vibe/agent/run-code");
  setHttpSecurityContext(logger, request.headers, undefined, request);
  try {
    const result = await RunCodeRepository.run({
      code: "print(1)",
      files: [],
      user: {
        id: "11111111-1111-4111-8111-111111111111",
        leadId: "22222222-2222-4222-8222-222222222222",
        isPublic: false,
        roles: [UserPermissionRole.CUSTOMER],
      },
      locale: defaultLocale,
      logger,
      t: scopedTranslation.scopedT(defaultLocale).t,
      platform: Platform.NEXT_API,
      toolExecutionContext: {
        ...makeHeadlessContext(undefined, undefined, "UTC"),
        currentToolMessageId,
      },
    });
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.BAD_REQUEST,
    });
    if (!result.success) {
      expect(result.message).not.toContain("internal sandbox diagnostic");
      expect(httpFailureSource(result)).toMatchObject({
        stage: "handler-result",
        evidence: {
          kind: "wall-limit",
          wallMs,
          wallLimitSeconds: RUN_CODE_LIMITS.wallSeconds,
          mountMs: expect.any(Number),
          sandboxTiming: { assetsMs: 21, slotWaitMs: 120, bootMs: 300 },
        },
      });
    }
    expect(warn).toHaveBeenCalledWith(
      "[RunCode] Run stopped",
      expect.objectContaining({
        kind: "wall-limit",
        refusalDetail: expect.objectContaining({
          toolMessageTag: createHash("sha256")
            .update(currentToolMessageId)
            .digest("base64url")
            .slice(0, 12),
        }),
      }),
    );
  } finally {
    stopped.mockRestore();
    warn.mockRestore();
  }
});
