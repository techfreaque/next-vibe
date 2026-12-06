import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { wrapErrorResponse } from "next-vibe/core/route/next-response";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CreditRepository } from "@/credits/repository";

import { ProviderFactory } from "../ai-stream/repository/core/infra";
import { buildStorageFilePath } from "../chat/storage/storage-url";
import { ChatFileRepository } from "../chat/threads/files/[threadId]/[filename]/repository";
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
