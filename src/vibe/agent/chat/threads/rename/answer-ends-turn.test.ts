/**
 * gpt-oss closes its turn with the visible answer. Told to call the rename
 * tool after it, the model wrote the call into the answer as JSON text
 * (2026-12-27: 3 of 4 turns). Such a model is not asked for a rename: its
 * threads keep their opening words as title.
 *
 * Real DB; every row created here is removed afterwards.
 */
import { expect, it } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { chatModelOptionsPool } from "../../../ai-stream/models";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedThread,
} from "../../testing/e2e-seed";
import { threadRenameFragment } from "./system-prompt";

const logger = createEndpointLogger(false, defaultLocale);
const rootFolderId = DefaultFolderId.PRIVATE;

it("asks no rename of a model whose answer ends the turn", async () => {
  let account: E2EAccount | undefined;
  try {
    account = await createE2EUser(
      `answer-ends-turn-${crypto.randomUUID()}@example.invalid`,
    );
    const owner = account;
    const threadId = await seedThread(owner, { rootFolderId, title: "Hello" });
    const prompt = (
      answerEndsTurn: boolean,
    ): ReturnType<typeof threadRenameFragment.build> =>
      threadRenameFragment.build({
        user: owner.user,
        toolExecutionContext: {
          ...rootlessToolExecutionContext(),
          threadId,
          rootFolderId,
        },
        logger,
        locale: defaultLocale,
        rootFolderId,
        subFolderId: null,
        threadId,
        isIncognito: false,
        isExposedFolder: false,
        callMode: false,
        skillId: null,
        subAgentDepth: 0,
        answerEndsTurn,
      });

    expect(await prompt(true)).toBeNull();

    const renameLast = await prompt(false);
    expect(renameLast).toContain("in the same response");
    // Models copied a mode shown here onto other tools and never answered.
    expect(renameLast).toContain('"toolName":"rename-thread"');
    expect(renameLast).not.toContain("callbackMode");
  } finally {
    if (account) {
      await deleteE2EUser(account);
    }
  }
});

it("marks every gpt-oss route as ending the turn with its answer", () => {
  const routes = chatModelOptionsPool.filter((option) =>
    option.providerModel.includes("gpt-oss"),
  );
  expect(routes.length).toBeGreaterThan(0);
  expect(routes.filter((route) => !route.features.answerEndsTurn)).toEqual([]);
});
