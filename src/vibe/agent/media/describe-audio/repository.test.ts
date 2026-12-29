import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { coreEnv } from "next-vibe/core/env";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";
import { ErrorResponseTypes, success } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import * as inferenceState from "next-vibe/remote-connection/inference-state";

import { CreditRepository } from "@/credits/repository";

import { ProviderFactory } from "../../ai-stream/repository/model-choice/infra";
import { ModalityResolver } from "../../ai-stream/repository/model-choice/modality-resolver";
import { audioVisionModelOptions } from "../../ai-stream/vision-models";
import { scopedTranslation as agentScopedTranslation } from "../../i18n";
import * as fixtureDownload from "../shared/fixture-download";
import * as mediaGeneration from "../shared/media-generation";
import { scopedTranslation } from "./i18n";
import { DescribeAudioRepository } from "./repository";

afterEach(() => mock.restore());

it.each(["storage", "inline", "remote"])(
  "refuses oversized %s audio before encoding or invoking a provider",
  async (source) => {
    const locale = "en-US";
    const { t } = scopedTranslation.scopedT(locale);
    const logger = createEndpointLogger(false, locale);
    const dispatch = spyOn(ProviderFactory, "getProviderForModel");
    const model = audioVisionModelOptions[0];
    if (!model) {
      expect.unreachable("no audio model in the fixture catalog");
    }
    spyOn(ModalityResolver, "resolveAudioVisionModel").mockReturnValue(model);
    spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
      hasSystem: false,
      forceSystem: false,
    });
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
    const byteLength = MAX_UPLOAD_BYTES + 1;
    const url = "https://example.test/clip.mp3";
    spyOn(mediaGeneration, "resolveMediaSource").mockResolvedValue(
      source === "storage"
        ? { kind: "bytes", mimeType: "audio/mpeg", data: Buffer.alloc(byteLength) }
        : source === "inline"
          ? {
              kind: "inline",
              mimeType: "audio/mpeg",
              data: Buffer.alloc(byteLength).toString("base64"),
              url,
            }
          : { kind: "remote", url },
    );
    spyOn(fixtureDownload, "downloadVisionMedia").mockResolvedValue({
      ok: false,
      evidence: { disposition: "too-large", byteLength },
    });
    const result = await DescribeAudioRepository.describeAudio(
      { fileUrl: url },
      { isPublic: true, leadId: crypto.randomUUID(), roles: [UserPermissionRole.PUBLIC] },
      locale,
      logger,
      t,
      undefined,
      rootlessToolExecutionContext(),
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
      message: t("post.errors.audioPayloadTooLarge", { model: model.name }),
    });
    expect(httpFailureSource(result)).toMatchObject({
      denialCode: "describe-audio-inline-payload-too-large",
      evidence: { byteLength, maxBytes: MAX_UPLOAD_BYTES },
    });
    expect(dispatch).not.toHaveBeenCalled();
  },
);

it.each([
  { status: 401, redirectHops: 0, terminalOwnPathKind: undefined, guide: true },
  { status: 403, redirectHops: 1, terminalOwnPathKind: "api", guide: true },
  { status: 401, redirectHops: 1, terminalOwnPathKind: undefined, guide: true },
  { status: 403, redirectHops: 1, terminalOwnPathKind: undefined, guide: false },
  { status: 404, redirectHops: 0, terminalOwnPathKind: undefined, guide: false },
  { status: 404, redirectHops: 0, terminalOwnPathKind: undefined, guide: true, missingUpload: true },
] satisfies {
  status: number;
  redirectHops: number;
  terminalOwnPathKind?: "api";
  guide: boolean;
  missingUpload?: boolean;
}[])(
  "returns audio upload guidance=$guide for HTTP $status with $redirectHops redirect hops (missing upload: $missingUpload)",
  async ({ status, redirectHops, terminalOwnPathKind, guide, missingUpload }) => {
    const locale = "en-US";
    const { t } = scopedTranslation.scopedT(locale);
    const logger = createEndpointLogger(false, locale);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const dispatch = spyOn(ProviderFactory, "getProviderForModel");
    spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
      hasSystem: false,
      forceSystem: false,
    });
    spyOn(ModalityResolver, "resolveAudioVisionModel").mockReturnValue(
      audioVisionModelOptions[0] ?? null,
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
    const download = spyOn(fixtureDownload, "downloadVisionMedia").mockResolvedValue({
      ok: false,
      evidence: {
        disposition: "http-failure",
        status,
        redirectHops,
        terminalOwnPathKind,
      },
    });

    const result = await DescribeAudioRepository.describeAudio(
      {
        fileUrl: missingUpload
          ? "/uploads/audio/fixture/missing.md"
          : new URL("/api/example/download", coreEnv.NEXT_PUBLIC_APP_URL).href,
      },
      { isPublic: true, leadId: crypto.randomUUID(), roles: [UserPermissionRole.PUBLIC] },
      locale,
      logger,
      t,
      undefined,
      rootlessToolExecutionContext(),
    );

    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    const expectedMessage = guide
      ? t("post.errors.authenticatedAudioLink")
      : status === 403
        ? agentScopedTranslation.scopedT(locale).t("media.remoteAccessDenied")
        : t("post.errors.not_found.description");
    if (!result.success) {
      expect(result.message).toBe(expectedMessage);
    }
    if (missingUpload) {
      expect(download).not.toHaveBeenCalled();
      expect(httpFailureSource(result)).toMatchObject({
        stage: "handler-result",
        denialCode: "describe-audio-reference-unavailable",
      });
    } else {
      expect(warn).toHaveBeenCalledWith(
        "[DescribeAudio] Remote media could not be loaded",
        expect.objectContaining({ mediaDownload: expect.objectContaining({ status }) }),
      );
      expect(httpFailureSource(result)).toMatchObject({
        stage: "handler-result",
        denialCode: guide
          ? "describe-audio-remote-auth-required"
          : "describe-audio-remote-download-failed",
        evidence: {
          disposition: "http-failure",
          status,
        },
      });
    }
    expect(dispatch).not.toHaveBeenCalled();
  },
);
