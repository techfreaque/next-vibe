/**
 * The rules a chat shows are the ones its requests carried, not the ones that
 * should have been loaded.
 */
import "server-only";

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { buildSystemPrompt } from "../../ai-stream/system-prompt/builder";
import { chatThreads } from "../../chat/db";
import { pinNote } from "../_shared/pin-note";
import { scopedTranslation as cortexTranslation } from "../i18n";
import { scopedTranslation as pinT } from "../pin/i18n";
import { CortexPinRepository } from "../pin/repository";
import { scopedTranslation as writeT } from "../write/i18n";
import { CortexWriteRepository } from "../write/repository";
import { cortexRuleRecords } from "./db";
import type { CortexRulesResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";
import { CortexRulesRepository } from "./repository";

const TIMEOUT = 90_000;
const PATH = "/memories/context/house-rules.md";
const logger = createEndpointLogger(false, defaultLocale);
const threadId = crypto.randomUUID();
let user: JwtPrivatePayloadType;

const base = (): {
  user: JwtPrivatePayloadType;
  locale: typeof defaultLocale;
  logger: typeof logger;
  platform: typeof Platform.NEXT_API;
  toolExecutionContext: ReturnType<typeof rootlessToolExecutionContext>;
} => ({
  user,
  locale: defaultLocale,
  logger,
  platform: Platform.NEXT_API,
  toolExecutionContext: rootlessToolExecutionContext(),
});

async function write(content: string): Promise<void> {
  const result = await CortexWriteRepository.writeFile({
    ...base(),
    userId: user.id,
    path: PATH,
    content,
    createParents: true,
    t: writeT.scopedT(defaultLocale).t,
  });
  expect(result.success, result.message).toBe(true);
}

async function pin(pinned: boolean): Promise<void> {
  const result = await CortexPinRepository.setPin({
    ...base(),
    path: PATH,
    pinned,
    t: pinT.scopedT(defaultLocale).t,
  });
  expect(result.success, result.message).toBe(true);
}

/** Build the prompt of a turn. `sent` as the loop does, else as a preview. */
async function prompt(sent: boolean): Promise<string> {
  const { systemPrompt } = await buildSystemPrompt(
    {
      ...base(),
      skillId: null,
      rootFolderId: DefaultFolderId.PRIVATE,
      subFolderId: null,
      callMode: null,
      subAgentDepth: 0,
      threadId,
    },
    undefined,
    sent,
  );
  return systemPrompt;
}

const records = (): Promise<(typeof cortexRuleRecords.$inferSelect)[]> =>
  db
    .select()
    .from(cortexRuleRecords)
    .where(eq(cortexRuleRecords.threadId, threadId));

async function recorded(count: number): Promise<void> {
  for (let i = 0; i < 100 && (await records()).length < count; i++) {
    await Bun.sleep(50);
  }
  expect(await records()).toHaveLength(count);
}

async function active(
  id?: string,
  answerRecord?: string,
): Promise<CortexRulesResponseOutput> {
  const result = await CortexRulesRepository.activeRules({
    userId: user.id,
    threadId: id,
    answerRecord,
    locale: defaultLocale,
    logger,
    t: scopedTranslation.scopedT(defaultLocale).t,
  });
  if (!result.success) {
    expect.unreachable(result.message);
  }
  return result.data;
}

beforeAll(async () => {
  const created = await createTestUser(`cortex-rules-${Date.now()}@example.com`);
  expect(created.success, created.message).toBe(true);
  if (created.success) {
    user = created.data.user;
    await db.insert(chatThreads).values({
      id: threadId,
      userId: user.id,
      leadId: user.leadId,
      title: "Rules",
      rootFolderId: DefaultFolderId.PRIVATE,
    });
  }
}, TIMEOUT);

afterAll(async () => {
  await deleteTestUser(user.id);
}, TIMEOUT);

describe("the active rules of a chat", () => {
  it(
    "come from what its requests carried",
    async () => {
      await write("Answer in haiku.");
      await pin(true);
      expect(await active(threadId)).toMatchObject({
        fromRecord: false,
        rules: [{ path: PATH, fits: true }],
      });
      // A preview goes to no model.
      expect(await prompt(false)).toContain("Answer in haiku.");
      expect(await records()).toHaveLength(0);

      expect(await prompt(true)).toContain("Answer in haiku.");
      await recorded(1);
      expect(await active(threadId)).toMatchObject({
        fromRecord: true,
        changed: false,
        rules: [{ path: PATH, fits: true, changed: false }],
      });
      const [oldRecord] = await records();
      expect(oldRecord?.id).toBeDefined();

      // The same rules again: no second row.
      await prompt(true);
      await Bun.sleep(300);
      await recorded(1);

      // Changed after the message: the record stays, and says so.
      await write("Answer in rhyme.");
      expect(await active(threadId)).toMatchObject({
        fromRecord: true,
        changed: true,
        rules: [{ path: PATH, changed: true }],
      });
      await prompt(true);
      await recorded(2);
      expect((await active(threadId)).changed).toBe(false);

      await pin(false);
      expect(await active(threadId)).toMatchObject({
        changed: true,
        rules: [{ path: PATH, changed: true }],
      });
      await prompt(true);
      await recorded(3);
      expect(await active(threadId, oldRecord?.id)).toMatchObject({
        fromRecord: true,
        rules: [{ path: PATH, changed: true }],
      });
      expect(await active(threadId, "none")).toMatchObject({
        fromRecord: true,
        rules: [],
      });
      expect(await active(threadId)).toMatchObject({
        fromRecord: true,
        changed: false,
        rules: [],
      });
    },
    TIMEOUT,
  );

  it(
    "names what did not fit and why",
    async () => {
      await write(`${"r".repeat(99)}\n`.repeat(100));
      await pin(true);
      await prompt(true);
      await recorded(4);
      const [rule] = (await active(threadId)).rules;
      expect(rule).toMatchObject({ path: PATH, fits: false });
      expect(rule?.note).toContain("81-100");
      // The card says the same in the language of whoever looks at it.
      expect(
        rule?.pinDetail &&
          pinNote(cortexTranslation.scopedT("de-DE").t, rule.pinDetail),
      ).toContain("Die Zeilen 81-100 fehlen");
    },
    TIMEOUT,
  );
});
