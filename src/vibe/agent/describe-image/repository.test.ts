import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { coreEnv } from "next-vibe/core/env";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { wrapErrorResponse } from "next-vibe/core/route/next-response";
import { ErrorResponseTypes, success } from "next-vibe/core/route/response.schema";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";
import * as inferenceState from "next-vibe/remote-connection/inference-state";

import { CreditRepository } from "@/credits/repository";

import { ProviderFactory } from "../ai-stream/repository/core/infra";
import { ModalityResolver } from "../ai-stream/repository/core/modality-resolver";
import { imageVisionModelOptions } from "../ai-stream/vision-models";
import { buildStorageFilePath } from "../chat/storage/storage-url";
import { ChatFileRepository } from "../chat/threads/files/[threadId]/[filename]/repository";
import * as downloads from "../shared/fixture-download";
import endpoints from "./definition";
import { scopedTranslation } from "./i18n";
import { DescribeImageRepository } from "./repository";

afterEach(() => mock.restore());

it("keeps an authorized PDF out of vision and returns localized guidance", async () => {
  const locale = "de-DE";
  const { t } = scopedTranslation.scopedT(locale);
  const logger = createEndpointLogger(false, locale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const getBalance = spyOn(CreditRepository, "getBalance");
  const getProvider = spyOn(ProviderFactory, "getProviderForModel");
  const user: JWTPublicPayloadType = {
    isPublic: true,
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.PUBLIC],
  };
  const fileUrl = buildStorageFilePath(crypto.randomUUID(), "document.pdf");
  const read = spyOn(ChatFileRepository, "getFile").mockResolvedValue({
    buffer: Buffer.from("%PDF-1.7"),
    contentType: "application/pdf",
  });

  const result = await DescribeImageRepository.describeImage(
    { fileUrl },
    user,
    locale,
    logger,
    t,
    undefined,
    rootlessToolExecutionContext(),
  );

  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
  });
  if (!result.success) {
    expect(result.message).toContain("Hänge die PDF im Chat an");
    const response = wrapErrorResponse(result, logger, locale, endpoints.POST);
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
      message: expect.stringContaining("Hänge die PDF im Chat an"),
    });
  }
  expect(read).toHaveBeenCalledTimes(1);
  expect(getProvider).not.toHaveBeenCalled();
  expect(getBalance).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.PDF_IMAGE_TOOL_REJECTED,
    {
      tool: "describe-image",
    },
  );
});

it.each([
  { path: "/en-US/example", status: 404, handled: true },
  { path: "/api/en-US/example", status: 404, handled: false },
  { path: "/en-US/example", status: 502, handled: false },
])("classifies a remote $status for $path before vision dispatch", async ({ path, status, handled }) => {
  const locale = "de-DE";
  const { t } = scopedTranslation.scopedT(locale);
  const logger = createEndpointLogger(false, locale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const dispatch = spyOn(ProviderFactory, "getProviderForModel");
  const deduct = spyOn(CreditRepository, "deductCreditsForModelUsage");
  spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
    hasSystem: false,
    forceSystem: false,
  });
  spyOn(ModalityResolver, "resolveImageVisionModel").mockReturnValue(
    imageVisionModelOptions[0] ?? null,
  );
  spyOn(CreditRepository, "getBalance").mockResolvedValue(
    success({
      total: 10,
      free: 10,
      permanent: 0,
      expiring: 0,
      earned: 0,
      capacity: 10,
      expiresAt: null,
    }),
  );
  const download = spyOn(downloads, "downloadVisionMedia").mockResolvedValue({
    ok: false,
    evidence: { disposition: "http-failure", status, redirectHops: 0 },
  });

  const result = await DescribeImageRepository.describeImage(
    { fileUrl: new URL(path, coreEnv.NEXT_PUBLIC_APP_URL).href },
    { isPublic: true, leadId: crypto.randomUUID(), roles: [UserPermissionRole.PUBLIC] },
    locale,
    logger,
    t,
    undefined,
    rootlessToolExecutionContext(),
  );

  expect(download).toHaveBeenCalledTimes(1);
  expect(dispatch).not.toHaveBeenCalled();
  expect(deduct).not.toHaveBeenCalled();
  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
  if (handled && !result.success) {
    expect(result.expected).toBe(true);
    const response = wrapErrorResponse(result, logger, locale, endpoints.POST);
    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({
      message: expect.stringContaining("Lade das Bild hoch"),
    });
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.REMOTE_IMAGE_MISSING,
      { tool: "describe-image", status: 404 },
    );
    expect(warn).not.toHaveBeenCalled();
  } else {
    expect(info).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(
      "[DescribeImage] Remote media could not be loaded",
      expect.objectContaining({ mediaDownload: expect.objectContaining({ status }) }),
    );
  }
});
