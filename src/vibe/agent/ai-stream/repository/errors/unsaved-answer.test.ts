import { expect, it, spyOn } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import { createMessagesEmitter } from "../../../chat/threads/[threadId]/messages/emitter";
import { scopedTranslation } from "../../stream/i18n";
import { ThrottleEngine } from "../messages/db-writer/throttle-engine";
import type { MessageDbWriter } from "../messages/message-db-writer";
import { reportUnsavedAnswer } from "./unsaved-answer";

const logger = createEndpointLogger(false, defaultLocale);
spyOn(logger, "error").mockImplementation(() => undefined);

type ErrorMessage = Parameters<MessageDbWriter["emitErrorMessage"]>[0];

/** What the person is shown when the turn ends. */
async function shownAtEnd(
  unsaved: string[],
  errorShown: boolean,
): Promise<ErrorMessage[]> {
  const user = await resolveTestAdminUser();
  const threadId = crypto.randomUUID();
  const engine = new ThrottleEngine({
    isIncognito: false,
    logger,
    creditsT: creditsScopedTranslation.scopedT(defaultLocale).t,
    locale: defaultLocale,
    wsEmit: createMessagesEmitter(logger, user, {
      threadId,
      rootFolderId: DefaultFolderId.PRIVATE,
    }),
    emitTitle: () => undefined,
  });
  for (const id of unsaved) {
    engine.noteUnsaved(id, "57014");
  }
  const shown: ErrorMessage[] = [];
  await reportUnsavedAnswer({
    dbWriter: {
      engine,
      errorShown,
      emitErrorMessage: async (message) => {
        shown.push(message);
      },
    },
    threadId,
    parentId: null,
    sequenceId: null,
    user,
    t: scopedTranslation.scopedT(defaultLocale).t,
    logger,
  });
  return shown;
}

it("tells the person once when parts of an answer were not saved", async () => {
  const shown = await shownAtEnd(["text", "tool"], false);
  expect(shown).toHaveLength(1);
  expect(shown[0]?.causeKey).toBe("errors.answerNotSaved");
  expect(shown[0]?.error.message).toContain("57014");
});

it("says nothing when all was saved, or an error already ends the turn", async () => {
  expect(await shownAtEnd([], false)).toEqual([]);
  expect(await shownAtEnd(["text"], true)).toEqual([]);
});
