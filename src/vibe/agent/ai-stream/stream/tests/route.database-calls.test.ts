import { afterEach, beforeEach, expect, it, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { drainBackgroundWork } from "next-vibe/core/utils/background-work";
import { db } from "next-vibe/database";
import { pgDispatchLogger } from "next-vibe/database/recent-dispatches";
import { createEndpointLogger } from "next-vibe/logger/server";

import { DefaultFolderId } from "../../../../core/execution-context";
import { ChatMessageRole } from "../../../chat/enum";
import { NO_SKILL_ID } from "../../../skills/constants";
import { ChatModelId } from "../../models";
import { AiStreamRepository } from "../../repository";
import { createE2ECreditUser } from "../../testing/e2e-credit-user";
import { seedFixtureThread } from "../../testing/fixture-seed";
import { fixtures } from "../../testing/fixtures.db";
import { scopedTranslation } from "../i18n";

/**
 * Database calls between a send and the first request to the model, in a chat
 * that exists. Behind the edge that is far from the writer every one of them
 * costs a round trip the person waits for. A higher number means a read was
 * added: hand on the row that was already read, or read beside the others.
 * Nine of them read the switched-off modules and the credit limits: only an
 * installation of one's own asks, the hosted site knows both without a read.
 */
const MOST_CALLS = 74;

const cleanups: Array<() => Promise<void>> = [];
let previousReplayMode: string | undefined;

beforeEach(() => {
  previousReplayMode = process.env["VIBE_FIXTURE_REPLAY_ONLY"];
  process.env["VIBE_FIXTURE_REPLAY_ONLY"] = "1";
});

afterEach(async () => {
  try {
    for (const cleanup of cleanups.splice(0).reverse()) {
      await cleanup();
    }
  } finally {
    if (previousReplayMode === undefined) {
      delete process.env["VIBE_FIXTURE_REPLAY_ONLY"];
    } else {
      process.env["VIBE_FIXTURE_REPLAY_ONLY"] = previousReplayMode;
    }
  }
});

it("asks the database no more often than needed before the model answers", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const buyer = await createE2ECreditUser("database-calls", 500);
  cleanups.push(buyer.remove);
  const threadId = crypto.randomUUID();
  cleanups.push(async () => {
    await db.delete(fixtures).where(eq(fixtures.threadId, threadId));
  });
  await seedFixtureThread(threadId, "flat-request-billing", false);

  const send = async (parentMessageId: string | null): Promise<string[]> => {
    const calls: string[] = [];
    let counting = true;
    const spy = spyOn(pgDispatchLogger, "logQuery").mockImplementation(
      (text) => {
        if (counting) {
          calls.push(text);
        }
      },
    );
    try {
      await AiStreamRepository.createAiStream({
        awaitResult: true,
        locale: defaultLocale,
        logger,
        user: buyer.user,
        request: undefined,
        t,
        subAgentDepth: 0,
        turnStepLimitOverride: 1,
        excludeMemories: true,
        skipUncensoredConsentGate: true,
        fixtureScopeId: threadId,
        toolsOverride: {},
        onAccepted: () => {
          counting = false;
        },
        data: {
          operation: "send",
          rootFolderId: DefaultFolderId.PRIVATE,
          threadId,
          userMessageId: crypto.randomUUID(),
          parentMessageId,
          content: "Use the fixture lookup and report the result.",
          role: ChatMessageRole.USER,
          model: ChatModelId.UNCENSORED_LM_V1_2,
          skill: NO_SKILL_ID,
          favoriteConfig: null,
          toolConfirmations: null,
          messageHistory: [],
          voiceMode: { enabled: false },
          audioInput: { file: null },
          resumeToken: null,
          timezone: "UTC",
          attachments: null,
          executionContext: { mode: "local" },
        },
      });
    } finally {
      spy.mockRestore();
    }
    expect(counting).toBe(false);
    return calls;
  };

  await send(null);
  // The first turn still pushes the new balance to the page. That is not a
  // read of the second turn.
  expect(await drainBackgroundWork(60_000)).toBe(true);
  const calls = await send(null);
  expect(calls.length, calls.join("\n")).toBeLessThanOrEqual(MOST_CALLS);
}, 60_000);
