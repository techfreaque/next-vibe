import { createHash } from "node:crypto";

import { expect, it, spyOn } from "bun:test";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes, success } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { httpFailureSource, setHttpSecurityContext } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";

import { CreditRepository } from "@/credits/repository";

import { RUN_CODE_LIMITS } from "./constants";
import * as mounts from "./cortex-mount";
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
    runnerPhase: "code",
    loadedPackages: ["pandas"],
    cpuAtPhaseStartMs: { files: 9, packages: 20, code: 350 },
    timing: { assetsMs: 21, slotWaitMs: 120, bootMs: 300 },
  });
  const currentToolMessageId = "fixture-python-tool";
  const request = new NextRequest("https://example.test/api/en-US/vibe/agent/run-code");
  setHttpSecurityContext(logger, request.headers, undefined, request);
  const cap = spyOn(CreditRepository, "gateFreeTierCap").mockResolvedValue(success(null));
  const hold = spyOn(CreditRepository, "reserveModelRequest").mockResolvedValue(success({
    holdId: "test-overtime-hold",
    granted: 2,
    available: 2,
    reserved: 0,
    spendable: 2,
  }));
  const release = spyOn(CreditRepository, "releaseCreditHolds").mockResolvedValue(undefined);
  try {
    const result = await RunCodeRepository.run({
      code: "import pandas as pd\nimport client_secret_module\nprint(1)",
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
        denialCode: "run-code-wall-limit",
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
        occurrenceEvidence: {
          kind: "wall-limit",
          cpuSeconds: 1.5,
          peakMemoryMb: 14,
          wallMs,
          inputFiles: 0,
          inputBytes: 0,
          runnerPhase: "code",
          cpuAtFilesStartMs: 9,
          cpuAtPackagesStartMs: 20,
          cpuAtCodeStartMs: 350,
          cpuAtCollectionStartMs: null,
        },
        refusalDetail: expect.objectContaining({
          toolMessageTag: createHash("sha256")
            .update(currentToolMessageId)
            .digest("base64url")
            .slice(0, 12),
          // Structure only (prod X7QHrD5LbE_lfTEI): the phase, the loaded
          // packages, known imports by name, others only counted.
          runnerPhase: "code",
          loadedPackages: ["pandas"],
          inputExtensions: {},
          imports: { knownModules: ["pandas"], otherModuleCount: 1 },
        }),
      }),
    );
    expect(JSON.stringify(warn.mock.calls)).not.toContain(
      "client_secret_module",
    );
  } finally {
    release.mockRestore();
    hold.mockRestore();
    cap.mockRestore();
    stopped.mockRestore();
    warn.mockRestore();
  }
});

it("refuses unfunded overtime before starting the sandbox or debiting credits", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const cap = spyOn(CreditRepository, "gateFreeTierCap").mockResolvedValue(success(null));
  const hold = spyOn(CreditRepository, "reserveModelRequest").mockResolvedValue(success({
    holdId: null,
    granted: 0,
    available: 0,
    reserved: 0.5,
    spendable: 0.5,
  }));
  const run = spyOn(sandbox, "runInSandbox");
  const debit = spyOn(CreditRepository, "deductCreditsForFeature");
  try {
    const result = await RunCodeRepository.run({
      code: "print(1)",
      files: [],
      user: {
        id: crypto.randomUUID(),
        leadId: crypto.randomUUID(),
        isPublic: false,
        roles: [UserPermissionRole.CUSTOMER],
      },
      locale: defaultLocale,
      logger,
      t: scopedTranslation.scopedT(defaultLocale).t,
      platform: Platform.NEXT_API,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    });
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    });
    expect(hold).toHaveBeenCalledTimes(1);
    expect(run).not.toHaveBeenCalled();
    expect(debit).not.toHaveBeenCalled();
  } finally {
    debit.mockRestore();
    run.mockRestore();
    hold.mockRestore();
    cap.mockRestore();
  }
});

it.each([true, false])(
  "reports an existing missing file with or without a recorded mount refusal (%s)",
  async (sizeRefused) => {
    const path = "/documents/report.pdf";
    const logger = createEndpointLogger(false, defaultLocale);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const mount = spyOn(mounts, "planMounts").mockResolvedValue({
      files: [],
      mounted: [],
      refused: sizeRefused ? [{ source: path, reason: "too-large" }] : [],
      notLoaded: [path],
      overCount: 0,
      totalBytes: 0,
      timing: {
        workspaceIndexMs: 0,
        workspaceTextMs: 0,
        nativePathsMs: 0,
        virtualPathsMs: 0,
        storageUrlsMs: 0,
      },
    });
    const run = spyOn(sandbox, "runInSandbox").mockResolvedValue({
      ok: true,
      result: {
        type: "result",
        ok: false,
        stdout: "",
        stderr: "",
        stdoutTruncated: false,
        stderrTruncated: false,
        error: `FileNotFoundError: [Errno 2] No such file or directory: '${path}'`,
        skipped: [],
        discarded: [],
        packages: [],
        runMs: 0,
        files: [],
      },
      cpuSeconds: 0,
      peakMemoryMb: 0,
      wallMs: 0,
      warmStart: true,
      timing: {},
    });
    const { t } = scopedTranslation.scopedT(defaultLocale);
    try {
      const result = await RunCodeRepository.run({
        code: "open(path)",
        files: undefined,
        user: {
          id: crypto.randomUUID(),
          leadId: crypto.randomUUID(),
          isPublic: false,
          roles: [UserPermissionRole.ADMIN],
        },
        locale: defaultLocale,
        logger,
        t,
        platform: Platform.NEXT_API,
        toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      });
      expect(result).toMatchObject({
        success: true,
        data: {
          ok: false,
          notes: [
            sizeRefused
              ? t("post.notes.inputTooLarge", {
                  source: path,
                  limit: RUN_CODE_LIMITS.inputTotalBytes / (1024 * 1024),
                })
              : t("post.notes.existsNotLoaded", { path }),
          ],
        },
      });
      expect(error).toHaveBeenCalledWith(
        "[RunCode] An existing file was missing in the sandbox",
        expect.objectContaining({
          occurrenceEvidence: {
            mountRefusal: sizeRefused ? "too-large" : null,
            candidatesOverFileLimit: 0,
            remainingInputBytes: RUN_CODE_LIMITS.inputTotalBytes,
            platform: Platform.NEXT_API,
          },
        }),
      );
      expect(JSON.stringify(error.mock.calls)).not.toContain(path);
    } finally {
      run.mockRestore();
      mount.mockRestore();
      error.mockRestore();
    }
  },
);

it("tells the caller what to do instead when the sandbox lacks something", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  try {
    const result = await RunCodeRepository.run({
      code: 'import subprocess\nsubprocess.run(["ls"])',
      files: undefined,
      user: {
        id: crypto.randomUUID(),
        leadId: crypto.randomUUID(),
        isPublic: false,
        roles: [UserPermissionRole.ADMIN],
      },
      locale: defaultLocale,
      logger,
      t,
      platform: Platform.NEXT_API,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    });
    expect(result).toMatchObject({
      success: true,
      data: { ok: false, notes: [t("post.notes.gap.process")] },
    });
  } finally {
    error.mockRestore();
  }
}, 60_000);
