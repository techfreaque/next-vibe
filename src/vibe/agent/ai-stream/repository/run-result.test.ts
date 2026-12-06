import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock, spyOn } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { DefaultFolderId, makeHeadlessContext } from "next-vibe/core/execution-context";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation } from "../stream/i18n";
import { AbortReason } from "./core/constants";
import type { shapeRunResult } from "./run-result";
import type { HeadlessAiStreamResult } from "./setup/setup";

const pg = new PGlite();
let shapeResult: typeof shapeRunResult;

const { t } = scopedTranslation.scopedT("en-US");
const logger = createEndpointLogger(false, "en-US");
const turn: HeadlessAiStreamResult = {
  lastAiMessageId: "last",
  threadId: "thread",
  lastAiMessageContent: null,
  totalCreditsDeducted: 27,
  pinnedToolCount: 0,
};

beforeAll(async () => {
  const originalDatabase = { ...(await import("next-vibe/database")) };
  mock.module("next-vibe/database", () => ({ ...originalDatabase, db: drizzle(pg) }));
  ({ shapeRunResult: shapeResult } = await import("./run-result"));
  await pg.exec(`
    CREATE TABLE chat_messages (id text, role text, content text, metadata jsonb);
    CREATE TABLE chat_threads (id text, title text, created_at timestamp);
    INSERT INTO chat_messages VALUES
      ('last', 'assistant', 'final answer', '{"creditCost": 2, "promptTokens": 9}'),
      ('fallback', 'user', 'the original prompt', '{}');
    INSERT INTO chat_threads VALUES ('thread', 'fixture', '2026-11-25');
  `);
});
afterAll(async () => {
  await pg.close();
});

function result(
  headlessResult: HeadlessAiStreamResult,
  mode: "none" | "new" | "append",
): ReturnType<typeof shapeRunResult> {
  return shapeResult({
    headlessResult,
    isIncognito: mode === "none",
    headlessThreadMode: mode,
    preCallResults: [],
    logger,
    t,
  });
}

it("uses the explicit skill for a missing legacy favorite and preserves an owned favorite", async () => {
  const { AiStreamRepository } = await import("./index");
  const modality = await import("./core/modality-resolver");
  const resolve = spyOn(modality, "resolveModelSkill").mockResolvedValue(
    fail({ message: t("headless.errors.favoriteNotFound"), errorType: ErrorResponseTypes.NOT_FOUND }),
  );
  const userId = crypto.randomUUID();
  const invoke = (): ReturnType<typeof AiStreamRepository.runAndWait> =>
    AiStreamRepository.runAndWait({
    data: {
      prompt: "fixture",
      skill: "thea-dreamer",
      favoriteId: "thea-dreamer",
      rootFolderId: DefaultFolderId.INCOGNITO,
      excludeMemories: true,
      appendThreadId: undefined,
      subFolderId: undefined,
    },
    user: { isPublic: false, id: userId, leadId: crypto.randomUUID(), roles: [] },
    toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    locale: "en-US", logger, t,
  });
  try {
    await pg.exec("CREATE TABLE chat_favorites (user_id uuid, slug text, sub_agent_favorite_id uuid)");
    await invoke();
    expect(resolve.mock.calls.at(-1)?.[0]).toMatchObject({ skill: "thea-dreamer", favoriteId: undefined });
    await pg.query("INSERT INTO chat_favorites (user_id, slug) VALUES ($1, 'thea-dreamer')", [userId]);
    await invoke();
    expect(resolve.mock.calls.at(-1)?.[0]).toMatchObject({ skill: undefined, favoriteId: "thea-dreamer" });
  } finally {
    resolve.mockRestore();
  }
});

it("propagates empty provider failures in new, append and incognito runs even with a committed continuation ID", async () => {
  for (const mode of ["none", "new", "append"] as const) {
    for (const lastAiMessageId of ["fallback", "last"]) {
      const outcome = await result(
        {
          ...turn,
          lastAiMessageId,
          lastAiMessageContent: "<think>internal</think>  ",
          providerErrorText:
            "malformed tool call data that could not be repaired",
        },
        mode,
      );
      expect(outcome).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        message: t("errors.malformedToolCall"),
      });
    }
  }
});

it("returns the localized refusal when the provider filters a textless headless run", async () => {
  for (const mode of ["none", "new", "append"] as const) {
    for (const providerErrorText of [null, "HTTP 502 upstream returned an error"]) {
      expect(
        await result({
          ...turn,
          lastAiMessageContent: "<think>internal</think>",
          providerFailureFinishReason: "content-filter",
          providerErrorText,
        }, mode),
      ).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        message: t("errors.contentFiltered"),
      });
    }
  }
});

it("counts no-charge headless refusals and warns on lost writes or charged runs", async () => {
  const { logHeadlessMissingAssistant } = await import("./run-result");
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const terminal = { aborted: false, creditsDeducted: 0 };
  const filter = {
    missingAssistantCause: "provider-content-filter",
    streamFailureEvidence: terminal,
  };
  try {
    logHeadlessMissingAssistant(logger, filter);
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.HEADLESS_CONTENT_FILTER,
      filter,
    );
    expect(warn).not.toHaveBeenCalled();
    for (const evidence of [
      { ...filter, missingAssistantCause: "answer-streamed-without-write" },
      { ...filter, streamFailureEvidence: { ...terminal, aborted: true } },
      { ...filter, streamFailureEvidence: { ...terminal, creditsDeducted: 1 } },
    ]) {
      logHeadlessMissingAssistant(logger, evidence);
      expect(warn).toHaveBeenLastCalledWith(
        "[AI Stream] Headless stream completed with no assistant message written",
        evidence,
      );
    }
    expect(info).toHaveBeenCalledTimes(1);
  } finally {
    info.mockRestore();
    warn.mockRestore();
  }
});

it("counts a confirmed parent Stop before any child output or charge", async () => {
  const { logHeadlessMissingAssistant } = await import("./run-result");
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const failure = {
    aborted: true,
    abortHandled: true,
    cancelSource: "cancel-request",
    completedSteps: 0,
    answerTextStreamed: false,
    pendingToolCount: 0,
    creditsDeducted: 0,
  };
  const stopped = {
    parentThreadId: "parent",
    isIncognito: true,
    missingAssistantCause: AbortReason.USER_CANCELLED,
    streamFailureEvidence: failure,
  };
  try {
    expect(logHeadlessMissingAssistant(logger, stopped)).toBe(true);
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.HEADLESS_USER_CANCELLED,
      stopped,
    );
    expect(warn).not.toHaveBeenCalled();

    for (const ambiguous of [
      { ...stopped, providerError: "provider failed" },
      { ...stopped, parentThreadId: null },
      { ...stopped, missingAssistantCause: AbortReason.LOOP_STOP },
      { ...stopped, streamFailureEvidence: { ...failure, creditsDeducted: 1 } },
      { ...stopped, streamFailureEvidence: { ...failure, abortHandled: false } },
      { ...stopped, streamFailureEvidence: { ...failure, cancelSource: "thread-gone" } },
      { ...stopped, streamFailureEvidence: { ...failure, answerTextStreamed: true } },
    ]) {
      expect(logHeadlessMissingAssistant(logger, ambiguous)).toBe(false);
      expect(warn).toHaveBeenLastCalledWith(
        "[AI Stream] Headless stream completed with no assistant message written",
        ambiguous,
      );
    }
    expect(info).toHaveBeenCalledTimes(1);
  } finally {
    info.mockRestore();
    warn.mockRestore();
  }
});

it("retains the current partial answer after a terminal content filter", async () => {
  expect(
    await result({
      ...turn,
      lastAiMessageContent: "partial answer",
      providerFailureFinishReason: "content-filter",
    }, "append"),
  ).toMatchObject({
    success: true,
    data: { text: "partial answer", creditCost: 27 },
  });
});

it("returns the whole run charge instead of the last assistant's charge", async () => {
  for (const mode of ["new", "append"] as const) {
    expect(
      await result({ ...turn, lastAiMessageContent: "final answer" }, mode),
    ).toMatchObject({
      success: true,
      data: { text: "final answer", creditCost: 27, promptTokens: 9 },
    });
  }
  expect(
    await result(
      {
        ...turn,
        lastAiMessageContent: "partial answer",
        providerErrorText: "error",
      },
      "none",
    ),
  ).toMatchObject({
    success: true,
    data: { text: "partial answer", creditCost: 27 },
  });
});

it("retains a zero-cost tool-only completion without returning the user's prompt as the answer", async () => {
  expect(
    await result(
      { ...turn, lastAiMessageId: "fallback", totalCreditsDeducted: 0 },
      "new",
    ),
  ).toMatchObject({
    success: true,
    data: { text: null, creditCost: 0 },
  });
});

it("keeps the continuation ID without returning an older assistant answer", async () => {
  expect(
    await result({ ...turn, assistantMessageWritten: false }, "append"),
  ).toMatchObject({
    success: true,
    data: {
      lastAiMessageId: "last",
      text: null,
      promptTokens: null,
      completionTokens: null,
    },
  });
});
