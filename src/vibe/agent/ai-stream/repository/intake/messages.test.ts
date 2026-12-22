import { describe, expect, spyOn, test } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { logAudioTranscriptionFailure } from "./messages";

describe("logAudioTranscriptionFailure", () => {
  test("logs 402 payment-required refusals at info without warn or error", () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);

    logAudioTranscriptionFailure({
      logger,
      errorMessage: "Free credits for everyone are handed out in steps",
      errorCode: 402,
      tooShort: false,
      operation: "send",
      fileSize: 57_331,
      fileType: "video/webm",
    });

    expect(info).toHaveBeenCalledTimes(1);
    expect(info).toHaveBeenCalledWith(
      "[Setup] Audio transcription refused (payment required)",
      expect.objectContaining({
        errorType: 402,
        operation: "send",
        fileSize: 57_331,
        fileType: "video/webm",
      }),
    );
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });

  test("logs too-short 4xx recordings at debug", () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const debug = spyOn(logger, "debug").mockImplementation(() => undefined);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);

    logAudioTranscriptionFailure({
      logger,
      errorMessage: "Recording too short",
      errorCode: 400,
      tooShort: true,
      operation: "send",
      fileSize: 100,
      fileType: "audio/webm",
    });

    expect(debug).toHaveBeenCalledTimes(1);
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });

  test("keeps non-402 4xx failures at warn and 5xx failures at error", () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);

    logAudioTranscriptionFailure({
      logger,
      errorMessage: "Unsupported audio container",
      errorCode: 400,
      tooShort: false,
      operation: "send",
      fileSize: 12_000,
      fileType: "audio/webm",
    });
    logAudioTranscriptionFailure({
      logger,
      errorMessage: "Upstream STT failure",
      errorCode: 502,
      tooShort: false,
      operation: "send",
      fileSize: 12_000,
      fileType: "audio/webm",
    });

    expect(warn).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledTimes(1);
  });
});
