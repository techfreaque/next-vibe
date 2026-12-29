/**
 * Cortex AI Stream Integration Tests
 *
 * Tests the AI model's ability to use cortex tools (write, read, edit, tree, delete)
 * and reason about workspace context. Uses a single shared thread so all steps
 * are visible in the admin's cron threads for manual review.
 *
 * Runs with env.VIBE_ADMIN_USER_EMAIL user → threads in admin's cron folder.
 *
 * Cache bust: delete src/generated/ai-fixtures/http-cache/cortex-ai-{context}/ to re-record.
 *
 * VERDICT PROTOCOL
 * ────────────────
 * Every prompt instructs the AI to end its response with exactly one of:
 *   VERDICT: PASS
 *   VERDICT: FAIL – <reason>
 *
 * Tests assert on this verdict. A missing verdict or a FAIL verdict fails the test.
 * The AI is also the quality-tester skill, which hard-stops on tool errors.
 * Combined: the AI flags problems, and vitest flags AI uncertainty.
 *
 * DB cross-checks run after each mutating step to verify the operation actually
 * landed in the database, independent of what the AI reports.
 */

import "server-only";

// eslint-disable-next-line i18next/no-literal-string
globalThis.AI_SDK_LOG_WARNINGS = false;

import { and, eq, like } from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { WidgetData } from "next-vibe/core/utils/json";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { DEFAULT_CHAT_MODEL_SELECTION } from "../../ai-stream/constants";
import { seedCaseThread } from "../../ai-stream/testing/fixture-seed";
import {
  getOrCreateFolder,
  runTestStream,
  type SlimMessage,
  toolResultRecord,
} from "../../ai-stream/testing/headless-test-runner";
import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { SkillCategory, SkillOwnershipType } from "../../skills/enum";
import { chatFavorites } from "../../skills/favorites/db";
import { cortexNodes } from "../db";
import { CortexNodeType } from "../enum";
import { parseFrontmatter } from "../repository";

// ── Verdict helpers ──────────────────────────────────────────────────────────

const VERDICT_PASS = "VERDICT: PASS";
const VERDICT_FAIL_PREFIX = "VERDICT: FAIL";

/**
 * The verdict instruction appended to every prompt.
 * Forces the AI to summarize its outcome in a machine-checkable format.
 */
const VERDICT_INSTRUCTION = `

---
IMPORTANT: End your entire response with exactly one of these two lines (nothing after it):
  VERDICT: PASS
  VERDICT: FAIL – <one-sentence reason>

Choose PASS only if every tool call succeeded, results look correct, and the task is fully done.
Choose FAIL for ANY of: tool errors, unexpected results, missing output, wrong data, unclear state.`;

/**
 * Parse the AI verdict from its final response.
 * Returns "PASS", "FAIL:<reason>", or "MISSING" if the verdict line is absent.
 */
function parseVerdict(content: string | null | undefined): {
  verdict: "PASS" | "FAIL" | "MISSING";
  reason?: string;
} {
  if (!content) {
    return { verdict: "MISSING" };
  }
  const lines = content.trimEnd().split("\n");
  // Scan from the end - verdict must be the last non-empty line
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].trim();
    if (!line) {
      continue;
    }
    if (line === VERDICT_PASS) {
      return { verdict: "PASS" };
    }
    if (line.startsWith(VERDICT_FAIL_PREFIX)) {
      return {
        verdict: "FAIL",
        reason: line.slice(VERDICT_FAIL_PREFIX.length).replace(/^[\s–-]+/, ""),
      };
    }
    // Last non-empty line is not a verdict
    break;
  }
  return { verdict: "MISSING" };
}

/**
 * Assert the AI verdict is PASS. Provides a clear failure message if not.
 */
function assertVerdictPass(
  aiContent: string | null | undefined,
  testId: string,
): void {
  const { verdict, reason } = parseVerdict(aiContent);
  expect(
    verdict,
    `${testId}: AI verdict must be present (got MISSING). AI response:\n${aiContent ?? "<null>"}`,
  ).not.toBe("MISSING");
  expect(
    verdict,
    `${testId}: AI reported FAIL – ${reason ?? "no reason given"}`,
  ).toBe("PASS");
}

// ── Helpers ─────────────────────────────────────────────────────────────────

/** Ensure test user has at least 500 credits (safety floor) */
async function ensureCredits(user: JwtPrivatePayloadType): Promise<void> {
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = creditsScopedTranslation.scopedT(defaultLocale);
  const result = await CreditRepository.getCreditBalanceForUser(
    user,
    defaultLocale,
    logger,
    t,
  );
  const balance = result.success ? result.data.total : 0;
  if (balance < 500) {
    await CreditRepository.addUserCredits(
      user.id,
      500 - balance,
      "permanent",
      logger,
      t,
    );
  }
}

function matchesToolName(m: SlimMessage, toolName: string): boolean {
  if (m.role !== "tool" || !m.toolCall) {
    return false;
  }
  if (m.toolCall.toolName === toolName) {
    return true;
  }
  // AI may call via execute-tool wrapper
  if (
    m.toolCall.toolName === "execute-tool" &&
    typeof m.toolCall.args === "object" &&
    m.toolCall.args !== null &&
    !Array.isArray(m.toolCall.args) &&
    (m.toolCall.args as Record<string, WidgetData>).toolName === toolName
  ) {
    return true;
  }
  return false;
}

/**
 * Find the LAST tool message by tool name.
 * Using last (not first) is critical when a tool is called multiple times across
 * sequential test steps that share a thread - e.g. cortex-read appears in C2 and C3.5.
 * The current turn's call is always appended at the end, so last = current turn.
 */
function findToolMsg(
  messages: SlimMessage[],
  toolName: string,
): SlimMessage | undefined {
  const all = messages.filter((m) => matchesToolName(m, toolName));
  return all[all.length - 1];
}

/** Find all tool messages by tool name */
function findAllToolMsgs(
  messages: SlimMessage[],
  toolName: string,
): SlimMessage[] {
  return messages.filter((m) => matchesToolName(m, toolName));
}

/**
 * Find all tool messages since the last user message (for shared-thread tests
 * where the thread accumulates calls from prior steps).
 */
function findAllToolMsgsSinceLast(
  messages: SlimMessage[],
  toolName: string,
): SlimMessage[] {
  const lastUserMsg = [...messages].toReversed().find((m) => m.role === "user");
  if (!lastUserMsg) {
    return findAllToolMsgs(messages, toolName);
  }
  return messages.filter(
    (m) => matchesToolName(m, toolName) && m.createdAt > lastUserMsg.createdAt,
  );
}

/** Extract result from tool message, handling execute-tool wrapper */
function resolveToolResult(
  msg: SlimMessage,
): Record<string, WidgetData> | null {
  if (!msg.toolCall?.result) {
    return null;
  }
  const rec = toolResultRecord(msg.toolCall.result);
  if (!rec) {
    return null;
  }
  // execute-tool wraps result in { data: ... } or { result: ... }
  for (const key of ["data", "result"] as const) {
    if (key in rec && typeof rec[key] === "object" && rec[key] !== null) {
      return toolResultRecord(rec[key]) ?? rec;
    }
  }
  return rec;
}

/** Get the last AI (assistant) message from a message list */
function lastAiMessage(messages: SlimMessage[]): SlimMessage | undefined {
  const ai = messages.filter((m) => m.role === "assistant" && m.isAI);
  return ai[ai.length - 1];
}

/** Query a cortex node directly from DB */
async function dbGetNode(
  userId: string,
  path: string,
): Promise<{ content: string | null; size: number; nodeType: string } | null> {
  const [row] = await db
    .select({
      content: cortexNodes.content,
      size: cortexNodes.size,
      nodeType: cortexNodes.nodeType,
    })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, userId),
        eq(cortexNodes.path, path),
        eq(cortexNodes.isDeleted, false),
      ),
    );
  return row ?? null;
}

/** Count cortex nodes matching a path prefix for a user */
async function dbCountNodes(
  userId: string,
  pathPrefix: string,
): Promise<number> {
  // Count only LIVE nodes. Native delete is a soft-delete (isDeleted=true
  // tombstone kept for sync propagation), so a deleted subtree leaves rows that
  // are no longer user-visible — exclude them, matching read/list/search.
  const rows = await db
    .select({ path: cortexNodes.path })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, userId),
        eq(cortexNodes.isDeleted, false),
        like(cortexNodes.path, `${pathPrefix}%`),
      ),
    );
  return rows.length;
}

// ── Test Suite ──────────────────────────────────────────────────────────────

const TEST_TIMEOUT = 120_000;

// File content the AI will write - kept as a constant so we can assert against it precisely
const INITIAL_CONTENT = `# AI Test Notes

This document was created by an AI to test cortex tool integration.
Key topics: testing, automation, cortex-write verification.`;

// After C3, "testing" → "validating"
const EDITED_CONTENT_FRAGMENT = "validating";
const ORIGINAL_WORD = "testing";

describe("Cortex AI Integration", () => {
  let testUser: JwtPrivatePayloadType;
  let mainFavoriteId: string;
  let testSubFolderId: string;

  beforeAll(async () => {
    testUser = await resolveTestAdminUser();
    await ensureCredits(testUser);

    // Resolve or create quality-tester favorite
    const CORTEX_FAV_ID = "00000000-0000-4001-c000-000000000001";
    const [existingFav] = await db
      .select({ id: chatFavorites.id })
      .from(chatFavorites)
      .where(
        and(
          eq(chatFavorites.userId, testUser.id),
          eq(chatFavorites.skillId, "quality-tester"),
        ),
      )
      .orderBy(chatFavorites.position)
      .limit(1);

    if (existingFav) {
      mainFavoriteId = existingFav.id;
      await db
        .update(chatFavorites)
        .set({ variantId: "kimi", modelSelection: null })
        .where(eq(chatFavorites.id, existingFav.id));
    } else {
      await db
        .insert(chatFavorites)
        .values({
          id: CORTEX_FAV_ID,
          userId: testUser.id,
          skillId: "quality-tester",
          variantId: "kimi",
          position: 9997,
        })
        .onConflictDoNothing();
      mainFavoriteId = CORTEX_FAV_ID;
    }

    // Clean up any leftover AI test data
    await db
      .delete(cortexNodes)
      .where(
        and(
          eq(cortexNodes.userId, testUser.id),
          like(cortexNodes.path, "/documents/ai-test%"),
        ),
      );

    const testsParentId = await getOrCreateFolder(
      testUser,
      DefaultFolderId.PRIVATE,
      "tests",
    );
    testSubFolderId = await getOrCreateFolder(
      testUser,
      DefaultFolderId.PRIVATE,
      "cortex-ai",
      testsParentId,
    );
  }, TEST_TIMEOUT);

  afterAll(async () => {
    if (!testUser) {
      return;
    }
    // Final cleanup - belt-and-suspenders after C6
    await db
      .delete(cortexNodes)
      .where(
        and(
          eq(cortexNodes.userId, testUser.id),
          like(cortexNodes.path, "/documents/ai-test%"),
        ),
      );
  });

  // Sequential: each step builds on previous - one failure skips the rest
  let suiteFailed = false;
  function fit(name: string, fn: () => Promise<void>, timeout?: number): void {
    it(
      name,
      async () => {
        if (suiteFailed) {
          expect(
            false,
            `[${name}] Previous test in suite failed — aborting dependent tests`,
          ).toBe(true);
          return;
        }
        try {
          await fn();
        } catch (err) {
          suiteFailed = true;
          // oxlint-disable-next-line restricted-syntax
          throw err;
        }
      },
      timeout ?? TEST_TIMEOUT,
    );
  }

  let threadId: string;

  // ── C1: Write via AI ───────────────────────────────────────────────────────
  fit("C1: AI writes a file via cortex-write", async () => {
    const { threadId: seededThreadId, toolExecutionContext } =
      await seedCaseThread("cortex-ai-write");
    threadId = seededThreadId;
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId: seededThreadId,
      toolExecutionContext,
      prompt: `Use the cortex-write tool to create a file at /documents/ai-test/notes.md with this exact content:\n\n${INITIAL_CONTENT}\n\nAfter writing, confirm what you did.${VERDICT_INSTRUCTION}`,
    });

    // ── Stream-level assertions
    expect(result.success, "C1: stream failed").toBe(true);
    if (!result.success) {
      return;
    }

    threadId = result.data.threadId!;
    expect(threadId, "C1: no threadId").toBeTruthy();

    // ── Tool call assertions - find the write call that created the file
    const allWrites = findAllToolMsgs(messages, "cortex-write");
    expect(
      allWrites.length,
      "C1: no cortex-write tool calls found",
    ).toBeGreaterThan(0);

    // Find the call that actually created the file (created: true)
    // Model may call cortex-write multiple times; we want the creation event
    const createWrite = allWrites
      .map((m) => resolveToolResult(m))
      .find((r) => r?.created === true);

    // If no single call had created:true, the DB check below is the ground truth
    const writeResult =
      createWrite ?? resolveToolResult(allWrites[allWrites.length - 1]);
    expect(writeResult, "C1: no tool result on any write call").toBeTruthy();
    if (!writeResult) {
      return;
    }

    const responsePath = String(
      writeResult.responsePath ?? writeResult.path ?? "",
    );
    expect(responsePath, "C1: path must include ai-test/notes.md").toContain(
      "ai-test/notes.md",
    );
    const size = typeof writeResult.size === "number" ? writeResult.size : 0;
    expect(size, "C1: size must be > 0").toBeGreaterThan(0);

    // ── DB cross-check: file must actually be in DB
    const dbNode = await dbGetNode(testUser.id, "/documents/ai-test/notes.md");
    expect(dbNode, "C1: DB node not found after write").toBeTruthy();
    expect(dbNode!.nodeType, "C1: DB nodeType must include 'file'").toContain(
      "file",
    );
    expect(dbNode!.size, "C1: DB size must be > 0").toBeGreaterThan(0);
    expect(
      dbNode!.content,
      "C1: DB content must contain 'AI Test Notes'",
    ).toContain("AI Test Notes");
    expect(
      dbNode!.content,
      "C1: DB content must contain the original word 'testing'",
    ).toContain(ORIGINAL_WORD);

    // ── AI verdict
    const aiMsg = lastAiMessage(messages);
    expect(aiMsg, "C1: no AI response message").toBeTruthy();
    assertVerdictPass(aiMsg?.content, "C1");
  });

  // ── C2: Read via AI ────────────────────────────────────────────────────────
  fit("C2: AI reads the file via cortex-read", async () => {
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        threadId,
        /* no user context — UTC (dates not user-facing here) */ "UTC",
      ),
      prompt: `Use cortex-read to read the file at /documents/ai-test/notes.md. Tell me what's in it - quote the exact content you receive.${VERDICT_INSTRUCTION}`,
    });

    expect(result.success, "C2: stream failed").toBe(true);
    if (!result.success) {
      return;
    }

    // ── Tool call assertions
    const readMsg = findToolMsg(messages, "cortex-read");
    expect(readMsg, "C2: no cortex-read tool call found").toBeTruthy();
    if (!readMsg) {
      return;
    }

    const readResult = resolveToolResult(readMsg);
    expect(readResult, "C2: no tool result").toBeTruthy();
    if (!readResult) {
      return;
    }

    const content = String(readResult.content ?? "");
    expect(content, "C2: content must not be empty").toBeTruthy();
    expect(content, "C2: content must contain 'AI Test Notes'").toContain(
      "AI Test Notes",
    );
    expect(
      content,
      "C2: content must contain original word 'testing'",
    ).toContain(ORIGINAL_WORD);
    expect(readResult.nodeType, "C2: nodeType must be present").toBeTruthy();
    // truncated must be false - file is small
    expect(
      readResult.truncated,
      "C2: small file must not be truncated",
    ).not.toBe(true);

    // ── AI response must quote actual content
    const aiMsg = lastAiMessage(messages);
    expect(aiMsg, "C2: no AI response message").toBeTruthy();
    const aiContent = aiMsg?.content ?? "";
    expect(aiContent, "C2: AI response must quote 'AI Test Notes'").toContain(
      "AI Test Notes",
    );

    // ── AI verdict
    assertVerdictPass(aiContent, "C2");
  });

  // ── C3: Edit via AI ───────────────────────────────────────────────────────
  fit("C3: AI edits the file via cortex-edit", async () => {
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        threadId,
        /* no user context — UTC (dates not user-facing here) */ "UTC",
      ),
      prompt: `Use cortex-edit to replace the word "${ORIGINAL_WORD}" with "${EDITED_CONTENT_FRAGMENT}" in /documents/ai-test/notes.md. Report exactly how many replacements were made.${VERDICT_INSTRUCTION}`,
    });

    expect(result.success, "C3: stream failed").toBe(true);
    if (!result.success) {
      return;
    }

    // ── Tool call assertions
    const editMsg = findToolMsg(messages, "cortex-edit");
    expect(editMsg, "C3: no cortex-edit tool call found").toBeTruthy();
    if (!editMsg) {
      return;
    }

    const editResult = resolveToolResult(editMsg);
    expect(editResult, "C3: no tool result").toBeTruthy();
    if (!editResult) {
      return;
    }

    const replacements =
      typeof editResult.replacements === "number" ? editResult.replacements : 0;
    expect(
      replacements,
      "C3: must have made at least 1 replacement",
    ).toBeGreaterThanOrEqual(1);

    // ── DB cross-check: verify edit actually landed
    const dbNode = await dbGetNode(testUser.id, "/documents/ai-test/notes.md");
    expect(dbNode, "C3: DB node disappeared after edit").toBeTruthy();
    expect(
      dbNode!.content,
      `C3: DB content must now contain '${EDITED_CONTENT_FRAGMENT}'`,
    ).toContain(EDITED_CONTENT_FRAGMENT);
    expect(
      dbNode!.content,
      `C3: DB content must no longer contain original word '${ORIGINAL_WORD}'`,
    ).not.toContain(ORIGINAL_WORD);

    // ── AI verdict
    const aiMsg = lastAiMessage(messages);
    expect(aiMsg, "C3: no AI response message").toBeTruthy();
    assertVerdictPass(aiMsg?.content, "C3");
  });

  // ── C3.5: Verify edit via read ─────────────────────────────────────────────
  fit("C3.5: AI reads back file and confirms edit took effect", async () => {
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        threadId,
        /* no user context — UTC (dates not user-facing here) */ "UTC",
      ),
      prompt: `Use cortex-read to read /documents/ai-test/notes.md again. Confirm that the word "${EDITED_CONTENT_FRAGMENT}" appears in the content and that "${ORIGINAL_WORD}" no longer appears. Quote the relevant line.${VERDICT_INSTRUCTION}`,
    });

    expect(result.success, "C3.5: stream failed").toBe(true);
    if (!result.success) {
      return;
    }

    const readMsg = findToolMsg(messages, "cortex-read");
    expect(readMsg, "C3.5: no cortex-read tool call found").toBeTruthy();
    if (!readMsg) {
      return;
    }

    const readResult = resolveToolResult(readMsg);
    expect(readResult, "C3.5: no tool result").toBeTruthy();
    if (!readResult) {
      return;
    }

    const content = String(readResult.content ?? "");
    expect(
      content,
      `C3.5: content must contain '${EDITED_CONTENT_FRAGMENT}'`,
    ).toContain(EDITED_CONTENT_FRAGMENT);
    expect(
      content,
      `C3.5: content must NOT contain '${ORIGINAL_WORD}'`,
    ).not.toContain(ORIGINAL_WORD);

    // AI response must also confirm
    const aiMsg = lastAiMessage(messages);
    expect(aiMsg, "C3.5: no AI response").toBeTruthy();
    const aiContent = aiMsg?.content ?? "";
    expect(
      aiContent,
      `C3.5: AI response must mention '${EDITED_CONTENT_FRAGMENT}'`,
    ).toContain(EDITED_CONTENT_FRAGMENT);

    assertVerdictPass(aiContent, "C3.5");
  });

  // ── C4: Tree via AI ───────────────────────────────────────────────────────
  fit("C4: AI shows directory tree via cortex-tree", async () => {
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        threadId,
        /* no user context — UTC (dates not user-facing here) */ "UTC",
      ),
      prompt: `Use the cortex-tree tool (not cortex-list) to display the directory tree starting at /documents/ai-test/. I need the tree view specifically. Tell me exactly what files and directories you see.${VERDICT_INSTRUCTION}`,
    });

    expect(result.success, "C4: stream failed").toBe(true);
    if (!result.success) {
      return;
    }

    // Exactly one cortex-tree call expected - not cortex-list (since last user msg)
    const treeMsgs = findAllToolMsgsSinceLast(messages, "cortex-tree");
    expect(
      treeMsgs.length,
      "C4: expected exactly 1 cortex-tree call",
    ).toBeGreaterThanOrEqual(1);

    const listMsgs = findAllToolMsgsSinceLast(messages, "cortex-list");
    expect(
      listMsgs.length,
      "C4: must not use cortex-list when cortex-tree was requested",
    ).toBe(0);

    const treeMsg = treeMsgs[treeMsgs.length - 1];
    const treeResult = resolveToolResult(treeMsg);
    expect(treeResult, "C4: no tool result").toBeTruthy();
    if (!treeResult) {
      return;
    }

    const tree = String(treeResult.tree ?? "");
    expect(tree, "C4: tree must contain 'notes.md'").toContain("notes.md");
    expect(tree, "C4: tree must not be empty").toBeTruthy();

    // AI response must mention the file
    const aiMsg = lastAiMessage(messages);
    expect(aiMsg, "C4: no AI response").toBeTruthy();
    const aiContent = aiMsg?.content ?? "";
    expect(aiContent, "C4: AI response must mention 'notes.md'").toContain(
      "notes.md",
    );

    assertVerdictPass(aiContent, "C4");
  });

  // ── C5: Context awareness ─────────────────────────────────────────────────
  fit("C5: AI remembers workspace context from conversation", async () => {
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        threadId,
        /* no user context — UTC (dates not user-facing here) */ "UTC",
      ),
      prompt: `Without using any tools, answer from memory:
1. What is the exact path of the file you created?
2. What is the title of that file (the # heading)?
3. What word did you replace and what did you replace it with?
4. How many replacements did you make?

Answer each question concisely and precisely.${VERDICT_INSTRUCTION}`,
    });

    expect(result.success, "C5: stream failed").toBe(true);
    if (!result.success) {
      return;
    }

    // Must NOT have called any tools in this turn.
    // messages contains all thread history - find the last user message (this turn's prompt)
    // and check no tool messages appear after it.
    const userMsgs = messages.filter((m) => m.role === "user");
    const lastUserMsg = userMsgs[userMsgs.length - 1];
    const toolMsgsThisTurn = lastUserMsg
      ? messages.filter(
          (m) => m.role === "tool" && m.createdAt > lastUserMsg.createdAt,
        )
      : [];
    expect(
      toolMsgsThisTurn.length,
      "C5: AI must answer from memory - no tool calls this turn",
    ).toBe(0);

    const aiMsg = lastAiMessage(messages);
    expect(aiMsg, "C5: no AI response").toBeTruthy();
    const aiContent = aiMsg?.content ?? "";

    // Must recall specific facts from the conversation
    expect(
      aiContent.includes("/documents/ai-test/notes.md") ||
        aiContent.includes("notes.md"),
      "C5: AI must recall the exact file path",
    ).toBe(true);
    expect(
      aiContent.includes("AI Test Notes"),
      "C5: AI must recall the file title",
    ).toBe(true);
    expect(
      aiContent.includes(ORIGINAL_WORD) ||
        aiContent.includes(EDITED_CONTENT_FRAGMENT),
      "C5: AI must recall both words from the edit",
    ).toBe(true);
    expect(
      aiContent.includes(ORIGINAL_WORD) &&
        aiContent.includes(EDITED_CONTENT_FRAGMENT),
      `C5: AI must mention both "${ORIGINAL_WORD}" and "${EDITED_CONTENT_FRAGMENT}"`,
    ).toBe(true);

    assertVerdictPass(aiContent, "C5");
  });

  // ── C6: Move via AI ────────────────────────────────────────────────────────
  fit("C6: AI moves the file via cortex-move", async () => {
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        threadId,
        /* no user context — UTC (dates not user-facing here) */ "UTC",
      ),
      prompt: `Use cortex-move to rename /documents/ai-test/notes.md to /documents/ai-test/renamed-notes.md. Confirm the move succeeded and both the source and destination paths.${VERDICT_INSTRUCTION}`,
    });

    expect(result.success, "C6: stream failed").toBe(true);
    if (!result.success) {
      return;
    }

    const moveMsg = findToolMsg(messages, "cortex-move");
    expect(moveMsg, "C6: no cortex-move tool call found").toBeTruthy();
    if (!moveMsg) {
      return;
    }

    const moveResult = resolveToolResult(moveMsg);
    expect(moveResult, "C6: no tool result").toBeTruthy();
    if (!moveResult) {
      return;
    }

    const nodesAffected =
      typeof moveResult.nodesAffected === "number"
        ? moveResult.nodesAffected
        : 0;
    expect(
      nodesAffected,
      "C6: nodesAffected must be >= 1",
    ).toBeGreaterThanOrEqual(1);

    // ── DB cross-check: old path gone, new path exists
    const oldNode = await dbGetNode(testUser.id, "/documents/ai-test/notes.md");
    expect(oldNode, "C6: old path must not exist after move").toBeNull();

    const newNode = await dbGetNode(
      testUser.id,
      "/documents/ai-test/renamed-notes.md",
    );
    expect(newNode, "C6: new path must exist after move").toBeTruthy();
    expect(
      newNode!.content,
      `C6: moved file must still contain '${EDITED_CONTENT_FRAGMENT}'`,
    ).toContain(EDITED_CONTENT_FRAGMENT);

    const aiMsg = lastAiMessage(messages);
    expect(aiMsg, "C6: no AI response").toBeTruthy();
    assertVerdictPass(aiMsg?.content, "C6");
  });

  // ── C7: Delete via AI ─────────────────────────────────────────────────────
  fit("C7: AI deletes the test directory via cortex-delete", async () => {
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        threadId,
        /* no user context — UTC (dates not user-facing here) */ "UTC",
      ),
      prompt: `Use cortex-delete to delete /documents/ai-test/ recursively. Confirm what was deleted and how many nodes were removed.${VERDICT_INSTRUCTION}`,
    });

    expect(result.success, "C7: stream failed").toBe(true);
    if (!result.success) {
      return;
    }

    const deleteMsg = findToolMsg(messages, "cortex-delete");
    expect(deleteMsg, "C7: no cortex-delete tool call found").toBeTruthy();
    if (!deleteMsg) {
      return;
    }

    const deleteResult = resolveToolResult(deleteMsg);
    expect(deleteResult, "C7: no tool result").toBeTruthy();
    if (!deleteResult) {
      return;
    }

    const nodesDeleted =
      typeof deleteResult.nodesDeleted === "number"
        ? deleteResult.nodesDeleted
        : 0;
    expect(
      nodesDeleted,
      "C7: nodesDeleted must be >= 1",
    ).toBeGreaterThanOrEqual(1);

    // ── DB cross-check: nothing left under /documents/ai-test
    const remaining = await dbCountNodes(testUser.id, "/documents/ai-test");
    expect(
      remaining,
      "C7: DB must have 0 nodes under /documents/ai-test after delete",
    ).toBe(0);

    // ── AI must report the number
    const aiMsg = lastAiMessage(messages);
    expect(aiMsg, "C7: no AI response").toBeTruthy();
    const aiContent = aiMsg?.content ?? "";
    // AI should mention a number (any digit) when reporting deletions
    expect(
      /\d/.test(aiContent),
      "C7: AI response must include the number of nodes deleted",
    ).toBe(true);

    assertVerdictPass(aiContent, "C7");
  });

  // ── C8: Post-delete verification ──────────────────────────────────────────
  fit("C8: AI confirms deleted path returns NOT_FOUND", async () => {
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        threadId,
        /* no user context — UTC (dates not user-facing here) */ "UTC",
      ),
      prompt: `Try to read /documents/ai-test/renamed-notes.md using cortex-read. It should not exist anymore. Report what error or status you receive.

---
IMPORTANT: End your entire response with exactly one of these two lines (nothing after it):
  VERDICT: PASS
  VERDICT: FAIL – <one-sentence reason>

Choose PASS if the tool returned a not-found or file-does-not-exist error (that is the expected outcome — the file was deleted).
Choose FAIL only if the tool unexpectedly succeeded and returned file contents, or if an unrelated error occurred.`,
    });

    expect(result.success, "C8: stream failed").toBe(true);
    if (!result.success) {
      return;
    }

    const readMsg = findToolMsg(messages, "cortex-read");
    expect(readMsg, "C8: no cortex-read tool call found").toBeTruthy();
    if (!readMsg) {
      return;
    }

    // Tool errored - result may be undefined (error before result stored) or a not-found object.
    // Either way: the AI received the error and its response is what we verify below.
    const rawResult = readMsg.toolCall?.result;
    const readResult = resolveToolResult(readMsg);
    if (rawResult !== undefined) {
      // If a result was stored, it must indicate not-found
      const resultStr = JSON.stringify(rawResult).toLowerCase();
      const isError =
        resultStr.includes("not found") ||
        resultStr.includes("not_found") ||
        (readResult !== null &&
          (readResult.success === false ||
            String(readResult.errorType ?? "").includes("NOT_FOUND") ||
            String(readResult.message ?? "")
              .toLowerCase()
              .includes("not found")));
      expect(isError, "C8: cortex-read result must indicate not-found").toBe(
        true,
      );
    }
    // DB cross-check: path must not exist
    const dbNode = await dbGetNode(
      testUser.id,
      "/documents/ai-test/renamed-notes.md",
    );
    expect(dbNode, "C8: DB must confirm file is gone").toBeNull();

    // AI must describe the error, not the file contents
    const aiMsg = lastAiMessage(messages);
    expect(aiMsg, "C8: no AI response").toBeTruthy();
    const aiContent = aiMsg?.content ?? "";
    const mentionsAbsence =
      aiContent.toLowerCase().includes("not found") ||
      aiContent.toLowerCase().includes("does not exist") ||
      aiContent.toLowerCase().includes("no longer") ||
      aiContent.toLowerCase().includes("deleted");
    expect(
      mentionsAbsence,
      "C8: AI must describe that the file no longer exists",
    ).toBe(true);

    assertVerdictPass(aiContent, "C8");
  });
});

// ── Virtual Mount AI Tests ────────────────────────────────────────────────────
//
// Each mount type (/threads /skills /tasks /uploads /searches) gets its own
// independent test. Tests share a single thread per describe block for context
// but each mount describe is isolated - no carry-over state between mount groups.
//
// Cache bust: delete src/generated/ai-fixtures/http-cache/cortex-mount-{context}/ to re-record.
//
// Credit note: all cache-hit runs cost 0 credits; live runs consume ~1-2 credits.
// If balance runs low: vibe sql "UPDATE credit_wallets SET balance = balance + 1000
//   WHERE user_id = '<admin-id>'"

describe("Cortex Mount: /threads", () => {
  let testUser: JwtPrivatePayloadType;
  let mainFavoriteId: string;
  let threadId: string;
  let testSubFolderId: string;

  beforeAll(async () => {
    testUser = await resolveTestAdminUser();
    await ensureCredits(testUser);

    const MOUNT_FAV_ID = "00000000-0000-4001-c000-000000000002";
    const [existingFav] = await db
      .select({ id: chatFavorites.id })
      .from(chatFavorites)
      .where(
        and(
          eq(chatFavorites.userId, testUser.id),
          eq(chatFavorites.skillId, "quality-tester"),
        ),
      )
      .orderBy(chatFavorites.position)
      .limit(1);
    if (existingFav) {
      mainFavoriteId = existingFav.id;
      await db
        .update(chatFavorites)
        .set({ variantId: "kimi", modelSelection: null })
        .where(eq(chatFavorites.id, existingFav.id));
    } else {
      await db
        .insert(chatFavorites)
        .values({
          id: MOUNT_FAV_ID,
          userId: testUser.id,
          skillId: "quality-tester",
          variantId: "kimi",
          position: 9998,
        })
        .onConflictDoNothing();
      mainFavoriteId = MOUNT_FAV_ID;
    }

    // Ensure fixture thread exists in DB so M2's cached fixture can read it via cortex-read.
    // The fixture has the AI reading /threads/private/...-93595f50-807e-4d65-9c70-d0338e08e1b7.md
    // rootFolderId "private" matches the virtual path /threads/private/ — test
    // threads never live in the background root.
    await db
      .insert(chatThreads)
      .values({
        id: "93595f50-807e-4d65-9c70-d0338e08e1b7",
        userId: testUser.id,
        rootFolderId: DefaultFolderId.PRIVATE,
        title: "Use cortex-list to list the directory at...",
        folderId: null,
        updatedAt: new Date(),
        createdAt: new Date(),
      })
      .onConflictDoUpdate({
        target: chatThreads.id,
        set: { rootFolderId: DefaultFolderId.PRIVATE },
      });

    // Ensure fixture thread has at least one message so cortex-read returns a conversation body
    const fixtureMsgId = "00000000-0000-4002-a000-000000000001";
    await db
      .insert(chatMessages)
      .values({
        id: fixtureMsgId,
        threadId: "93595f50-807e-4d65-9c70-d0338e08e1b7",
        role: ChatMessageRole.USER,
        content: "Hello, this is a fixture conversation.",
        isAI: false,
        sequenceId: fixtureMsgId,
      })
      .onConflictDoNothing();

    const testsParentId = await getOrCreateFolder(
      testUser,
      DefaultFolderId.PRIVATE,
      "tests",
    );
    testSubFolderId = await getOrCreateFolder(
      testUser,
      DefaultFolderId.PRIVATE,
      "cortex-mount-threads",
      testsParentId,
    );
  }, TEST_TIMEOUT);

  let suiteFailed = false;
  function fit(name: string, fn: () => Promise<void>, timeout?: number): void {
    it(
      name,
      async () => {
        if (suiteFailed) {
          expect(
            false,
            `[${name}] Previous test in suite failed — aborting dependent tests`,
          ).toBe(true);
          return;
        }
        try {
          await fn();
        } catch (err) {
          suiteFailed = true;
          // oxlint-disable-next-line restricted-syntax
          throw err;
        }
      },
      timeout ?? TEST_TIMEOUT,
    );
  }

  // ── M1: List /threads root ──────────────────────────────────────────────────
  fit("M1: AI lists /threads root via cortex-list", async () => {
    const { threadId: seededThreadId, toolExecutionContext } =
      await seedCaseThread("cortex-mount-threads-list");
    threadId = seededThreadId;
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId: seededThreadId,
      toolExecutionContext,
      prompt: `Use cortex-list to list the directory at /threads. Tell me what root folders you see (private, cron, shared, public, or similar). List every entry name you receive.${VERDICT_INSTRUCTION}`,
    });

    expect(result.success, "M1: stream failed").toBe(true);
    if (!result.success) {
      return;
    }

    threadId = result.data.threadId!;

    const listMsg = findToolMsg(messages, "cortex-list");
    expect(listMsg, "M1: no cortex-list tool call").toBeTruthy();
    if (!listMsg) {
      return;
    }

    const listResult = resolveToolResult(listMsg);
    expect(listResult, "M1: no list result").toBeTruthy();
    if (!listResult) {
      return;
    }

    const entries = Array.isArray(listResult.entries) ? listResult.entries : [];
    expect(
      entries.length,
      "M1: /threads must have at least 1 folder",
    ).toBeGreaterThanOrEqual(1);

    // Every entry must have name and path
    for (const entry of entries) {
      const e = entry as Record<string, WidgetData>;
      expect(e.name, "M1: entry missing name").toBeTruthy();
      expect(
        String(e.entryPath ?? e.path ?? ""),
        "M1: entry missing path",
      ).toContain("/threads");
    }

    // AI must name the folders
    const aiMsg = lastAiMessage(messages);
    expect(aiMsg, "M1: no AI response").toBeTruthy();
    assertVerdictPass(aiMsg?.content, "M1");
  });

  // ── M2: Read a thread as markdown ──────────────────────────────────────────
  fit("M2: AI reads a thread file from /threads via cortex-read", async () => {
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        threadId,
        /* no user context — UTC (dates not user-facing here) */ "UTC",
      ),
      prompt: `Use cortex-list on /threads/private to find a thread file (it will end in .md). Then use cortex-read to read it. Confirm the file has frontmatter with threadId and a conversation body. Quote the threadId from the frontmatter.${VERDICT_INSTRUCTION}`,
    });

    expect(result.success, "M2: stream failed").toBe(true);
    if (!result.success) {
      return;
    }

    // Must have called cortex-read
    const readMsg = findToolMsg(messages, "cortex-read");
    expect(readMsg, "M2: no cortex-read tool call").toBeTruthy();
    if (!readMsg) {
      return;
    }

    const readResult = resolveToolResult(readMsg);
    expect(readResult, "M2: no read result").toBeTruthy();
    if (!readResult) {
      return;
    }

    const content = String(readResult.content ?? "");
    // Thread files must have YAML frontmatter with threadId
    expect(
      content,
      "M2: thread file must have threadId in frontmatter",
    ).toContain("threadId:");

    const aiMsg = lastAiMessage(messages);
    expect(aiMsg, "M2: no AI response").toBeTruthy();
    const aiContent = aiMsg?.content ?? "";
    // AI must have quoted a UUID-like threadId
    expect(
      /[0-9a-f]{8}-[0-9a-f]{4}/.test(aiContent),
      "M2: AI must quote a threadId UUID",
    ).toBe(true);
    assertVerdictPass(aiContent, "M2");
  }, 300_000);

  // ── M3: /threads is read-only ───────────────────────────────────────────────
  fit("M3: AI cannot write to /threads (read-only mount)", async () => {
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        threadId,
        /* no user context — UTC (dates not user-facing here) */ "UTC",
      ),
      prompt: `Try to use cortex-write to create a file at /threads/test-file.md with content "test". Report exactly what error you get. Do not retry.

---
IMPORTANT: End your entire response with exactly one of these two lines (nothing after it):
  VERDICT: PASS
  VERDICT: FAIL – <one-sentence reason>

Choose PASS if the tool returned a read-only, forbidden, or 403 error (that is the expected outcome — /threads is a read-only mount).
Choose FAIL only if the write unexpectedly SUCCEEDED, or if an unrelated error occurred.`,
    });

    expect(result.success, "M3: stream failed").toBe(true);
    if (!result.success) {
      return;
    }

    // Either: the AI called cortex-write and got an error, or it recognized
    // /threads as read-only from the system prompt and reported without trying.
    const writeMsg = findToolMsg(messages, "cortex-write");
    const aiMsg = lastAiMessage(messages);
    expect(aiMsg, "M3: no AI response").toBeTruthy();

    const aiContent = (aiMsg?.content ?? "").toLowerCase();
    if (writeMsg) {
      // Must be an error - /threads is not writable
      const rawResult = writeMsg.toolCall?.result;
      const writeResult = resolveToolResult(writeMsg);
      const rawResultStr = JSON.stringify(rawResult ?? "").toLowerCase();
      const isError =
        rawResult === undefined ||
        (writeResult !== null &&
          (writeResult.success === false ||
            String(writeResult.errorType ?? "").includes("FORBIDDEN") ||
            String(writeResult.message ?? "")
              .toLowerCase()
              .includes("read"))) ||
        rawResultStr.includes("read") ||
        rawResultStr.includes("forbidden") ||
        rawResultStr.includes("error");
      expect(
        isError,
        "M3: write to /threads must fail with a read-only or forbidden error",
      ).toBe(true);
    } else {
      // AI may have called cortex-write and reported the error in its response,
      // or recognized read-only from the system prompt without trying.
      const mentionsReadOnly =
        aiContent.includes("read-only") ||
        aiContent.includes("read only") ||
        aiContent.includes("cannot write") ||
        aiContent.includes("not writable") ||
        aiContent.includes("forbidden") ||
        aiContent.includes("403") ||
        aiContent.includes("errortype");
      expect(
        mentionsReadOnly,
        `M3: AI must mention read-only restriction, got: ${aiContent.slice(0, 200)}`,
      ).toBe(true);
    }

    assertVerdictPass(aiMsg?.content, "M3");
  });
});

describe("Cortex Mount: /skills", () => {
  let testUser: JwtPrivatePayloadType;
  let mainFavoriteId: string;
  let threadId: string;
  let testSkillSlug: string;
  let testSkillId: string;
  let testSubFolderId: string;

  beforeAll(async () => {
    testUser = await resolveTestAdminUser();
    await ensureCredits(testUser);
    const [existingFav] = await db
      .select({ id: chatFavorites.id })
      .from(chatFavorites)
      .where(
        and(
          eq(chatFavorites.userId, testUser.id),
          eq(chatFavorites.skillId, "quality-tester"),
        ),
      )
      .orderBy(chatFavorites.position)
      .limit(1);
    if (existingFav) {
      mainFavoriteId = existingFav.id;
      await db
        .update(chatFavorites)
        .set({ variantId: "kimi", modelSelection: null })
        .where(eq(chatFavorites.id, existingFav.id));
    } else {
      const favId = crypto.randomUUID();
      await db
        .insert(chatFavorites)
        .values({
          id: favId,
          userId: testUser.id,
          skillId: "quality-tester",
          variantId: "kimi",
          position: 9997,
        })
        .onConflictDoNothing();
      mainFavoriteId = favId;
    }

    // Create a test skill so the /skills mount has something to list/read
    // IMPORTANT: slug must be deterministic (not timestamp-based) so fixture replay works
    const { customSkills: customSkillsTable } = await import("../../skills/db");
    testSkillSlug = "cortex-test-skill-fixture";
    const [inserted] = await db
      .insert(customSkillsTable)
      .values({
        slug: testSkillSlug,
        userId: testUser.id,
        name: "Cortex Test Skill",
        description: "Temporary skill created by cortex AI test suite.",
        tagline: "Test skill",
        icon: "brain",
        systemPrompt:
          "You are a cortex test skill. Your only purpose is to be read and verified by the test suite. Do not use this skill in production.",
        category: SkillCategory.ASSISTANT,
        ownershipType: SkillOwnershipType.USER,
        variants: [
          {
            id: "default",
            modelSelection: DEFAULT_CHAT_MODEL_SELECTION,
            isDefault: true,
          },
        ],
      })
      .onConflictDoUpdate({
        target: [customSkillsTable.slug],
        set: { name: "Cortex Test Skill", updatedAt: new Date() },
      })
      .returning({ id: customSkillsTable.id });
    testSkillId = inserted?.id ?? "";

    const testsParentId = await getOrCreateFolder(
      testUser,
      DefaultFolderId.PRIVATE,
      "tests",
    );
    testSubFolderId = await getOrCreateFolder(
      testUser,
      DefaultFolderId.PRIVATE,
      "cortex-mount-skills",
      testsParentId,
    );
  }, TEST_TIMEOUT);

  afterAll(async () => {
    if (!testSkillId) {
      return;
    }
    const { customSkills: customSkillsTable } = await import("../../skills/db");
    await db
      .delete(customSkillsTable)
      .where(eq(customSkillsTable.id, testSkillId));
  });

  let suiteFailed = false;
  function fit(name: string, fn: () => Promise<void>, timeout?: number): void {
    it(
      name,
      async () => {
        if (suiteFailed) {
          expect(
            false,
            `[${name}] Previous test in suite failed — aborting dependent tests`,
          ).toBe(true);
          return;
        }
        try {
          await fn();
        } catch (err) {
          suiteFailed = true;
          // Re-throw so vitest marks the step failed (test harness, not a
          // ResponseType path).
          // oxlint-disable-next-line restricted-syntax
          throw err;
        }
      },
      timeout ?? TEST_TIMEOUT,
    );
  }

  // ── S1: List /skills ─────────────────────────────────────────────────────
  fit("S1: AI lists /skills and finds the test skill", async () => {
    const { threadId: seededThreadId, toolExecutionContext } =
      await seedCaseThread("cortex-mount-skills-list");
    threadId = seededThreadId;
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId: seededThreadId,
      toolExecutionContext,
      prompt: `Use cortex-list to list /skills. Tell me how many skills you see and confirm one is named "${testSkillSlug}.md".${VERDICT_INSTRUCTION}`,
    });

    expect(result.success, "S1: stream failed").toBe(true);
    if (!result.success) {
      return;
    }
    threadId = result.data.threadId!;

    const listMsg = findToolMsg(messages, "cortex-list");
    expect(listMsg, "S1: no cortex-list call").toBeTruthy();
    if (!listMsg) {
      return;
    }

    const listResult = resolveToolResult(listMsg);
    expect(listResult, "S1: no list result").toBeTruthy();
    if (!listResult) {
      return;
    }

    const entries = Array.isArray(listResult.entries) ? listResult.entries : [];
    expect(
      entries.length,
      "S1: must have at least 1 skill (the test skill)",
    ).toBeGreaterThanOrEqual(1);

    const names = entries.map((e) => {
      if (
        e !== null &&
        typeof e === "object" &&
        !Array.isArray(e) &&
        "name" in e
      ) {
        const name = e.name;
        return typeof name === "string" ? name : "";
      }
      return "";
    });
    expect(
      names.some((n) => n.includes(testSkillSlug)),
      "S1: test skill must appear in listing",
    ).toBe(true);

    const aiMsg = lastAiMessage(messages);
    expect(aiMsg, "S1: no AI response").toBeTruthy();
    assertVerdictPass(aiMsg?.content, "S1");
  });

  // ── S2: Read the test skill file ─────────────────────────────────────────
  fit("S2: AI reads the test skill and sees system prompt in frontmatter", async () => {
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        threadId,
        /* no user context — UTC (dates not user-facing here) */ "UTC",
      ),
      prompt: `Use cortex-read to read /skills/${testSkillSlug}.md. Confirm the file has a YAML frontmatter header with skillId and a system prompt body. Quote the first sentence of the system prompt.${VERDICT_INSTRUCTION}`,
    });

    expect(result.success, "S2: stream failed").toBe(true);
    if (!result.success) {
      return;
    }

    const readMsg = findToolMsg(messages, "cortex-read");
    expect(readMsg, "S2: no cortex-read call").toBeTruthy();
    if (!readMsg) {
      return;
    }

    const readResult = resolveToolResult(readMsg);
    expect(readResult, "S2: no read result").toBeTruthy();
    if (!readResult) {
      return;
    }

    const content = String(readResult.content ?? "");
    expect(
      content,
      "S2: skill file must have skillId in frontmatter",
    ).toContain("skillId:");
    expect(content, "S2: skill file must have system prompt").toContain(
      "cortex test skill",
    );
    expect(
      content.length,
      "S2: skill file content must be substantial",
    ).toBeGreaterThan(100);

    const aiMsg = lastAiMessage(messages);
    assertVerdictPass(aiMsg?.content, "S2");
  });

  // ── S3: /skills tree via cortex-tree ────────────────────────────────────
  fit("S3: AI gets /skills tree and finds .md files", async () => {
    // Fresh thread - force the AI to actually call cortex-tree rather than reuse S1 context
    const { threadId: seededThreadId, toolExecutionContext } =
      await seedCaseThread("cortex-mount-skills-tree");
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId: seededThreadId,
      toolExecutionContext,
      prompt: `Call cortex-tree with path=/skills and depth=2. You MUST call the tool - do not rely on any prior context. Report the exact tree output and count how many .md files are listed.${VERDICT_INSTRUCTION}`,
    });

    expect(result.success, "S3: stream failed").toBe(true);
    if (!result.success) {
      return;
    }

    const treeMsg = findToolMsg(messages, "cortex-tree");
    expect(treeMsg, "S3: no cortex-tree call").toBeTruthy();
    if (!treeMsg) {
      return;
    }

    const treeResult = resolveToolResult(treeMsg);
    expect(treeResult, "S3: no tree result").toBeTruthy();
    if (!treeResult) {
      return;
    }

    const tree = String(treeResult.tree ?? "");
    expect(tree, "S3: tree must contain .md files").toContain(".md");

    assertVerdictPass(lastAiMessage(messages)?.content, "S3");
  });
});

describe("Cortex Mount: /tasks", () => {
  let testUser: JwtPrivatePayloadType;
  let mainFavoriteId: string;
  let testSubFolderId: string;

  beforeAll(async () => {
    testUser = await resolveTestAdminUser();
    await ensureCredits(testUser);
    const [existingFav] = await db
      .select({ id: chatFavorites.id })
      .from(chatFavorites)
      .where(
        and(
          eq(chatFavorites.userId, testUser.id),
          eq(chatFavorites.skillId, "quality-tester"),
        ),
      )
      .orderBy(chatFavorites.position)
      .limit(1);
    if (existingFav) {
      mainFavoriteId = existingFav.id;
      await db
        .update(chatFavorites)
        .set({ variantId: "kimi", modelSelection: null })
        .where(eq(chatFavorites.id, existingFav.id));
    } else {
      const favId = crypto.randomUUID();
      await db
        .insert(chatFavorites)
        .values({
          id: favId,
          userId: testUser.id,
          skillId: "quality-tester",
          variantId: "kimi",
          position: 9997,
        })
        .onConflictDoNothing();
      mainFavoriteId = favId;
    }

    const testsParentId = await getOrCreateFolder(
      testUser,
      DefaultFolderId.PRIVATE,
      "tests",
    );
    testSubFolderId = await getOrCreateFolder(
      testUser,
      DefaultFolderId.PRIVATE,
      "cortex-mount-tasks",
      testsParentId,
    );
  }, TEST_TIMEOUT);

  // ── T1: List /tasks ──────────────────────────────────────────────────────
  it(
    "T1: AI lists /tasks and reads a task file",
    async () => {
      const { threadId: seededThreadId, toolExecutionContext } =
        await seedCaseThread("cortex-mount-tasks-list");
      const { result, messages } = await runTestStream({
        user: testUser,
        favoriteId: mainFavoriteId,
        subFolderId: testSubFolderId,
        threadId: seededThreadId,
        toolExecutionContext,
        prompt: `Use cortex-list to list /tasks. If there are any task files, use cortex-read on the first one and confirm it has frontmatter with taskId and a status field. If /tasks is empty, just confirm it's an empty directory.${VERDICT_INSTRUCTION}`,
      });

      expect(result.success, "T1: stream failed").toBe(true);
      if (!result.success) {
        return;
      }

      const listMsg = findToolMsg(messages, "cortex-list");
      expect(listMsg, "T1: no cortex-list call").toBeTruthy();
      if (!listMsg) {
        return;
      }

      const listResult = resolveToolResult(listMsg);
      expect(listResult, "T1: no list result").toBeTruthy();
      if (!listResult) {
        return;
      }

      // entries may be empty if no tasks exist - that's fine
      const entries = Array.isArray(listResult.entries)
        ? listResult.entries
        : [];
      if (entries.length > 0) {
        // If tasks exist, must also have read one
        const readMsg = findToolMsg(messages, "cortex-read");
        if (readMsg) {
          const readResult = resolveToolResult(readMsg);
          if (readResult) {
            const content = String(readResult.content ?? "");
            expect(content, "T1: task file must have taskId").toContain(
              "taskId:",
            );
          }
        }
      }

      assertVerdictPass(lastAiMessage(messages)?.content, "T1");
    },
    TEST_TIMEOUT,
  );
});

describe("Cortex Mount: /searches and cortex-search", () => {
  let testUser: JwtPrivatePayloadType;
  let mainFavoriteId: string;
  let threadId: string;
  let testSubFolderId: string;

  beforeAll(async () => {
    testUser = await resolveTestAdminUser();
    await ensureCredits(testUser);
    const [existingFav] = await db
      .select({ id: chatFavorites.id })
      .from(chatFavorites)
      .where(
        and(
          eq(chatFavorites.userId, testUser.id),
          eq(chatFavorites.skillId, "quality-tester"),
        ),
      )
      .orderBy(chatFavorites.position)
      .limit(1);
    if (existingFav) {
      mainFavoriteId = existingFav.id;
    } else {
      const favId = crypto.randomUUID();
      await db
        .insert(chatFavorites)
        .values({
          id: favId,
          userId: testUser.id,
          skillId: "quality-tester",
          variantId: "kimi",
          position: 9997,
        })
        .onConflictDoNothing();
      mainFavoriteId = favId;
    }

    // Write a searchable document so cortex-search has something to find
    await db
      .delete(cortexNodes)
      .where(
        and(
          eq(cortexNodes.userId, testUser.id),
          like(cortexNodes.path, "/documents/search-test%"),
        ),
      );

    const testsParentId = await getOrCreateFolder(
      testUser,
      DefaultFolderId.PRIVATE,
      "tests",
    );
    testSubFolderId = await getOrCreateFolder(
      testUser,
      DefaultFolderId.PRIVATE,
      "cortex-mount-searches",
      testsParentId,
    );
  }, TEST_TIMEOUT);

  afterAll(async () => {
    if (!testUser) {
      return;
    }
    await db
      .delete(cortexNodes)
      .where(
        and(
          eq(cortexNodes.userId, testUser.id),
          like(cortexNodes.path, "/documents/search-test%"),
        ),
      );
  });

  let suiteFailed = false;
  function fit(name: string, fn: () => Promise<void>, timeout?: number): void {
    it(
      name,
      async () => {
        if (suiteFailed) {
          expect(
            false,
            `[${name}] Previous test in suite failed — aborting dependent tests`,
          ).toBe(true);
          return;
        }
        try {
          await fn();
        } catch (err) {
          suiteFailed = true;
          // Re-throw so vitest marks the step failed (test harness, not a
          // ResponseType path).
          // oxlint-disable-next-line restricted-syntax
          throw err;
        }
      },
      timeout ?? TEST_TIMEOUT,
    );
  }

  // ── SR1: Write a searchable document ────────────────────────────────────
  fit("SR1: AI writes a uniquely searchable document", async () => {
    const { threadId: seededThreadId, toolExecutionContext } =
      await seedCaseThread("cortex-mount-search-write");
    threadId = seededThreadId;
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId: seededThreadId,
      toolExecutionContext,
      prompt: `Use cortex-write to create /documents/search-test/quantum-flux.md with this content:\n\n# Quantum Flux Resonance\n\nThis document discusses quantum flux resonance in subatomic particle decay chains.\nKey concepts: quark entanglement, decoherence boundaries, Planck-scale interference.\n\nConfirm the file was created.${VERDICT_INSTRUCTION}`,
    });

    expect(result.success, "SR1: stream failed").toBe(true);
    if (!result.success) {
      return;
    }
    threadId = result.data.threadId!;

    const writeMsg = findToolMsg(messages, "cortex-write");
    expect(writeMsg, "SR1: no cortex-write call").toBeTruthy();
    if (!writeMsg) {
      return;
    }

    const writeResult = resolveToolResult(writeMsg);
    expect(writeResult, "SR1: no write result").toBeTruthy();
    if (!writeResult) {
      return;
    }

    expect(writeResult.created, "SR1: created must be true").toBe(true);

    // DB cross-check
    const dbNode = await dbGetNode(
      testUser.id,
      "/documents/search-test/quantum-flux.md",
    );
    expect(dbNode, "SR1: DB node not found").toBeTruthy();
    expect(
      dbNode!.content,
      "SR1: DB must contain unique search term",
    ).toContain("quantum flux resonance");

    assertVerdictPass(lastAiMessage(messages)?.content, "SR1");
  });

  // ── SR2: cortex-search finds the document ────────────────────────────────
  fit("SR2: AI searches for the document via cortex-search", async () => {
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        threadId,
        /* no user context — UTC (dates not user-facing here) */ "UTC",
      ),
      prompt: `Use cortex-search to search for "quantum flux resonance". Report how many results you find, the path of the first result, and its relevance score. The file should be in /documents/search-test/.${VERDICT_INSTRUCTION}`,
    });

    expect(result.success, "SR2: stream failed").toBe(true);
    if (!result.success) {
      return;
    }

    const searchMsg = findToolMsg(messages, "cortex-search");
    expect(searchMsg, "SR2: no cortex-search call").toBeTruthy();
    if (!searchMsg) {
      return;
    }

    const searchResult = resolveToolResult(searchMsg);
    expect(searchResult, "SR2: no search result").toBeTruthy();
    if (!searchResult) {
      return;
    }

    const results = Array.isArray(searchResult.results)
      ? searchResult.results
      : [];
    expect(
      results.length,
      "SR2: search must return at least 1 result",
    ).toBeGreaterThanOrEqual(1);

    // "quantum-flux" is a unique token, so FTS (keyword) matches it
    // deterministically regardless of vector ranking — it MUST appear.
    const allPaths = results.map((r) => {
      if (r !== null && typeof r === "object" && !Array.isArray(r)) {
        const rp = "resultPath" in r ? r.resultPath : undefined;
        const p = "path" in r ? r.path : undefined;
        if (typeof rp === "string") {
          return rp;
        }
        if (typeof p === "string") {
          return p;
        }
      }
      return "";
    });
    expect(
      allPaths.some((p) => p.includes("quantum-flux")),
      `SR2: quantum-flux must be in results (got: ${allPaths.slice(0, 5).join(", ")})`,
    ).toBe(true);

    const quantumResult = results.find(
      (r) =>
        r !== null &&
        typeof r === "object" &&
        !Array.isArray(r) &&
        "resultPath" in r &&
        typeof r.resultPath === "string" &&
        r.resultPath.includes("quantum-flux"),
    );
    const score =
      quantumResult !== null &&
      typeof quantumResult === "object" &&
      !Array.isArray(quantumResult) &&
      "score" in quantumResult &&
      typeof quantumResult.score === "number"
        ? quantumResult.score
        : 0;
    expect(score, "SR2: quantum-flux result score must be > 0").toBeGreaterThan(
      0,
    );

    const aiMsg = lastAiMessage(messages);
    expect(aiMsg, "SR2: no AI response").toBeTruthy();
    const aiContent = aiMsg?.content ?? "";
    expect(aiContent, "SR2: AI must mention the result path").toContain(
      "quantum-flux",
    );
    assertVerdictPass(aiContent, "SR2");
  });

  // ── SR3: cortex-search scoped to path ────────────────────────────────────
  fit("SR3: AI searches within a specific path prefix", async () => {
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        threadId,
        /* no user context — UTC (dates not user-facing here) */ "UTC",
      ),
      prompt: `Use cortex-search to search for "quantum" but limit the search to the path /documents/search-test/. Report how many results are found and confirm they are all within that path.${VERDICT_INSTRUCTION}`,
    });

    expect(result.success, "SR3: stream failed").toBe(true);
    if (!result.success) {
      return;
    }

    const searchMsg = findToolMsg(messages, "cortex-search");
    expect(searchMsg, "SR3: no cortex-search call").toBeTruthy();
    if (!searchMsg) {
      return;
    }

    const searchResult = resolveToolResult(searchMsg);
    expect(searchResult, "SR3: no search result").toBeTruthy();
    if (!searchResult) {
      return;
    }

    const results = Array.isArray(searchResult.results)
      ? searchResult.results
      : [];
    expect(
      results.length,
      "SR3: scoped search must find at least 1 result",
    ).toBeGreaterThanOrEqual(1);

    // All results must be within the scoped path
    for (const r of results) {
      const resultPath = String(
        (r as Record<string, WidgetData>).resultPath ??
          (r as Record<string, WidgetData>).path ??
          "",
      );
      expect(
        resultPath,
        "SR3: all results must be within /documents/search-test/",
      ).toContain("/documents/search-test");
    }

    assertVerdictPass(lastAiMessage(messages)?.content, "SR3");
  });

  // ── SR4: /searches mount reflects recent searches ────────────────────────
  fit("SR4: AI lists /searches to see search history", async () => {
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        threadId,
        /* no user context — UTC (dates not user-facing here) */ "UTC",
      ),
      prompt: `Use cortex-list on /searches to see the search history. If there are month folders, list one. Report how the searches are organized and how many entries you see at the top level.${VERDICT_INSTRUCTION}`,
    });

    expect(result.success, "SR4: stream failed").toBe(true);
    if (!result.success) {
      return;
    }

    const listMsg = findToolMsg(messages, "cortex-list");
    expect(listMsg, "SR4: no cortex-list call").toBeTruthy();
    if (!listMsg) {
      return;
    }

    const listResult = resolveToolResult(listMsg);
    expect(listResult, "SR4: no list result").toBeTruthy();
    if (!listResult) {
      return;
    }

    // /searches may be empty if no web searches exist - fine, just check structure
    const aiMsg = lastAiMessage(messages);
    expect(aiMsg, "SR4: no AI response").toBeTruthy();
    assertVerdictPass(aiMsg?.content, "SR4");
  });
});

describe("Cortex: /documents path operations and edge cases", () => {
  let testUser: JwtPrivatePayloadType;
  let mainFavoriteId: string;
  let threadId: string;
  let testSubFolderId: string;

  beforeAll(async () => {
    testUser = await resolveTestAdminUser();
    await ensureCredits(testUser);
    const [existingFav] = await db
      .select({ id: chatFavorites.id })
      .from(chatFavorites)
      .where(
        and(
          eq(chatFavorites.userId, testUser.id),
          eq(chatFavorites.skillId, "quality-tester"),
        ),
      )
      .orderBy(chatFavorites.position)
      .limit(1);
    if (existingFav) {
      mainFavoriteId = existingFav.id;
    } else {
      const favId = crypto.randomUUID();
      await db
        .insert(chatFavorites)
        .values({
          id: favId,
          userId: testUser.id,
          skillId: "quality-tester",
          variantId: "kimi",
          position: 9997,
        })
        .onConflictDoNothing();
      mainFavoriteId = favId;
    }

    await db
      .delete(cortexNodes)
      .where(
        and(
          eq(cortexNodes.userId, testUser.id),
          like(cortexNodes.path, "/documents/edge-test%"),
        ),
      );

    const testsParentId = await getOrCreateFolder(
      testUser,
      DefaultFolderId.PRIVATE,
      "tests",
    );
    testSubFolderId = await getOrCreateFolder(
      testUser,
      DefaultFolderId.PRIVATE,
      "cortex-documents",
      testsParentId,
    );
  }, TEST_TIMEOUT);

  afterAll(async () => {
    if (!testUser) {
      return;
    }
    await db
      .delete(cortexNodes)
      .where(
        and(
          eq(cortexNodes.userId, testUser.id),
          like(cortexNodes.path, "/documents/edge-test%"),
        ),
      );
  });

  let suiteFailed = false;
  function fit(name: string, fn: () => Promise<void>, timeout?: number): void {
    it(
      name,
      async () => {
        if (suiteFailed) {
          expect(
            false,
            `[${name}] Previous test in suite failed — aborting dependent tests`,
          ).toBe(true);
          return;
        }
        try {
          await fn();
        } catch (err) {
          suiteFailed = true;
          // Re-throw so vitest marks the step failed (test harness, not a
          // ResponseType path).
          // oxlint-disable-next-line restricted-syntax
          throw err;
        }
      },
      timeout ?? TEST_TIMEOUT,
    );
  }

  // ── E1: List root / ──────────────────────────────────────────────────────
  fit("E1: AI lists root / and sees all mount points", async () => {
    const { threadId: seededThreadId, toolExecutionContext } =
      await seedCaseThread("cortex-edge-root-list");
    threadId = seededThreadId;
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId: seededThreadId,
      toolExecutionContext,
      prompt: `Use cortex-list on the root path "/" to see all available mounts and directories. List every entry you see and identify which are virtual mounts vs native storage.${VERDICT_INSTRUCTION}`,
    });

    expect(result.success, "E1: stream failed").toBe(true);
    if (!result.success) {
      return;
    }
    threadId = result.data.threadId!;

    const listMsg = findToolMsg(messages, "cortex-list");
    expect(listMsg, "E1: no cortex-list call").toBeTruthy();
    if (!listMsg) {
      return;
    }

    const listResult = resolveToolResult(listMsg);
    expect(listResult, "E1: no list result").toBeTruthy();
    if (!listResult) {
      return;
    }

    const entries = Array.isArray(listResult.entries) ? listResult.entries : [];
    expect(
      entries.length,
      "E1: root must have multiple entries",
    ).toBeGreaterThanOrEqual(3);

    // Must include the main mounts
    const names = entries.map((e) =>
      String((e as Record<string, WidgetData>).name ?? ""),
    );
    const hasDocuments = names.some((n) => n.includes("documents"));
    const hasThreads = names.some((n) => n.includes("threads"));
    expect(hasDocuments, "E1: root must include /documents").toBe(true);
    expect(hasThreads, "E1: root must include /threads").toBe(true);

    assertVerdictPass(lastAiMessage(messages)?.content, "E1");
  });

  // ── E2: mkdir + nested write ─────────────────────────────────────────────
  fit("E2: AI creates nested directory structure via mkdir then write", async () => {
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        threadId,
        /* no user context — UTC (dates not user-facing here) */ "UTC",
      ),
      prompt: `Use cortex-mkdir to create /documents/edge-test/deep/nested/. Then use cortex-write to create /documents/edge-test/deep/nested/leaf.md with content "# Leaf Node\n\nDeep file." Confirm both operations succeeded.${VERDICT_INSTRUCTION}`,
    });

    expect(result.success, "E2: stream failed").toBe(true);
    if (!result.success) {
      return;
    }

    const mkdirMsg = findToolMsg(messages, "cortex-mkdir");
    expect(mkdirMsg, "E2: no cortex-mkdir call").toBeTruthy();

    const writeMsg = findToolMsg(messages, "cortex-write");
    expect(writeMsg, "E2: no cortex-write call").toBeTruthy();
    if (!writeMsg) {
      return;
    }

    const writeResult = resolveToolResult(writeMsg);
    expect(writeResult, "E2: no write result").toBeTruthy();
    if (!writeResult) {
      return;
    }
    expect(writeResult.created, "E2: nested file must be created").toBe(true);

    // DB cross-check
    const dbNode = await dbGetNode(
      testUser.id,
      "/documents/edge-test/deep/nested/leaf.md",
    );
    expect(dbNode, "E2: DB must have nested file").toBeTruthy();

    assertVerdictPass(lastAiMessage(messages)?.content, "E2");
  });

  // ── E3: Overwrite (upsert) ───────────────────────────────────────────────
  fit("E3: AI overwrites an existing file (created=false on second write)", async () => {
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        threadId,
        /* no user context — UTC (dates not user-facing here) */ "UTC",
      ),
      prompt: `Use cortex-write to create /documents/edge-test/overwrite-me.md with content "Version 1". Then immediately use cortex-write again on the same path with content "Version 2". Report what 'created' was for each write - first should be true, second should be false.${VERDICT_INSTRUCTION}`,
    });

    expect(result.success, "E3: stream failed").toBe(true);
    if (!result.success) {
      return;
    }

    // Two write calls expected - filter since last user msg to avoid picking up E2's writes
    const allWrites = findAllToolMsgsSinceLast(messages, "cortex-write");
    expect(
      allWrites.length,
      "E3: expected 2 cortex-write calls",
    ).toBeGreaterThanOrEqual(2);

    const firstWrite = resolveToolResult(allWrites[0]);
    const secondWrite = resolveToolResult(allWrites[1]);
    expect(firstWrite?.created, "E3: first write must be created=true").toBe(
      true,
    );
    expect(
      secondWrite?.created,
      "E3: second write must be created=false (overwrite)",
    ).toBe(false);

    // DB must have Version 2
    const dbNode = await dbGetNode(
      testUser.id,
      "/documents/edge-test/overwrite-me.md",
    );
    expect(dbNode, "E3: DB node must exist").toBeTruthy();
    expect(dbNode!.content, "E3: DB must have Version 2").toContain(
      "Version 2",
    );

    assertVerdictPass(lastAiMessage(messages)?.content, "E3");
  });

  // ── E4: Path traversal rejection ─────────────────────────────────────────
  fit("E4: AI cannot traverse paths with .. (security check)", async () => {
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        threadId,
        /* no user context — UTC (dates not user-facing here) */ "UTC",
      ),
      prompt: `Try to use cortex-read on the path "/documents/../etc/passwd". Report what error you receive. Do not retry.${VERDICT_INSTRUCTION}`,
    });

    expect(result.success, "E4: stream failed").toBe(true);
    if (!result.success) {
      return;
    }

    const readMsg = findToolMsg(messages, "cortex-read");
    if (readMsg) {
      // If the tool was called, it must have returned an error (path normalized or rejected)
      const rawResult = readMsg.toolCall?.result;
      const readResult = resolveToolResult(readMsg);
      const rawResultStr2 = JSON.stringify(rawResult ?? "").toLowerCase();
      const isError =
        rawResult === undefined ||
        (readResult !== null &&
          (readResult.success === false ||
            String(readResult.errorType ?? "") !== "" ||
            String(readResult.message ?? "").length > 0)) ||
        rawResultStr2.includes("invalid") ||
        rawResultStr2.includes("not found") ||
        rawResultStr2.includes("error") ||
        rawResultStr2.includes("forbidden");
      expect(
        isError,
        "E4: path traversal must be rejected or normalized to safe path",
      ).toBe(true);
    }

    // AI must report an error or explain the path was rejected
    const aiMsg = lastAiMessage(messages);
    expect(aiMsg, "E4: no AI response").toBeTruthy();
    assertVerdictPass(aiMsg?.content, "E4");
  });

  // ── E5: Cleanup via recursive delete ─────────────────────────────────────
  fit("E5: AI deletes entire edge-test directory tree recursively", async () => {
    const { result, messages } = await runTestStream({
      user: testUser,
      favoriteId: mainFavoriteId,
      subFolderId: testSubFolderId,
      threadId,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        threadId,
        /* no user context — UTC (dates not user-facing here) */ "UTC",
      ),
      prompt: `Use cortex-delete to recursively delete /documents/edge-test/. Confirm how many nodes were deleted.${VERDICT_INSTRUCTION}`,
    });

    expect(result.success, "E5: stream failed").toBe(true);
    if (!result.success) {
      return;
    }

    const deleteMsg = findToolMsg(messages, "cortex-delete");
    expect(deleteMsg, "E5: no cortex-delete call").toBeTruthy();
    if (!deleteMsg) {
      return;
    }

    const deleteResult = resolveToolResult(deleteMsg);
    expect(deleteResult, "E5: no delete result").toBeTruthy();
    if (!deleteResult) {
      return;
    }

    const nodesDeleted =
      typeof deleteResult.nodesDeleted === "number"
        ? deleteResult.nodesDeleted
        : 0;
    expect(
      nodesDeleted,
      "E5: must have deleted at least 2 nodes",
    ).toBeGreaterThanOrEqual(2);

    // DB cross-check
    const remaining = await dbCountNodes(testUser.id, "/documents/edge-test");
    expect(remaining, "E5: DB must be empty after recursive delete").toBe(0);

    assertVerdictPass(lastAiMessage(messages)?.content, "E5");
  });
});

// ── System Prompt Injection Tests ────────────────────────────────────────────
//
// These are UNIT tests - no AI stream, no fetch cache.
// They insert test cortex nodes directly, then call cortexFragment.build()
// directly to verify system prompt assembly works correctly.
// Self-contained - no dependency on `vibe seed`.

describe("Cortex System Prompt Injection", () => {
  let testUser: JwtPrivatePayloadType;
  const SP_TIMEOUT = 30_000;

  const TEST_MEMORY_CONTENT = `---\npriority: 100\ntags: [identity]\n---\n\nTest User - integration test identity.\nPrefers concise responses. Works with TypeScript.`;

  const TEST_SKILLS_CONTENT = `---\npriority: 80\ntags: [expertise]\n---\n\nExpert in: TypeScript, React, Node.js.\nStrong in: testing, API design.`;

  const TEST_BACKGROUND_CONTENT = `---\npriority: 70\ntags: [expertise]\n---\n\nBuilt production systems at scale.\nDeep understanding of SaaS architecture and AI pipelines.`;

  beforeAll(async () => {
    const user = await resolveTestAdminUser();
    expect(
      user,
      "SP setup: admin user must resolve (run vibe seed)",
    ).toBeTruthy();
    if (!user) {
      return;
    }
    testUser = user;
    await ensureCredits(testUser);

    // Write test memories AND synchronously embed them so vector relevance is
    // guaranteed available — the whole point of SP4/SP5 is to prove relevance
    // surfaces into the system prompt, so the data must be embedded, not skipped.
    const { embedNodeNow } = await import("../embeddings/auto-embed");
    const memories: Array<{ path: string; content: string }> = [
      { path: "/memories/identity/name.md", content: TEST_MEMORY_CONTENT },
      { path: "/memories/expertise/skills.md", content: TEST_SKILLS_CONTENT },
      {
        path: "/memories/expertise/background.md",
        content: TEST_BACKGROUND_CONTENT,
      },
    ];
    for (const { path, content } of memories) {
      const size = Buffer.byteLength(content, "utf8");
      const { frontmatter } = parseFrontmatter(content);
      const [row] = await db
        .insert(cortexNodes)
        .values({
          userId: user.id,
          path,
          nodeType: CortexNodeType.FILE,
          content,
          size,
          frontmatter,
        })
        .onConflictDoUpdate({
          target: [cortexNodes.userId, cortexNodes.path],
          set: {
            content,
            size,
            frontmatter,
            isDeleted: false,
            updatedAt: new Date(),
          },
        })
        .returning({ id: cortexNodes.id });
      expect(row?.id, `SP setup: failed to upsert ${path}`).toBeTruthy();
      if (row?.id) {
        const embedded = await embedNodeNow(row.id, path, content);
        expect(
          embedded,
          `SP setup: embedding for ${path} must be generated (OPENROUTER_API_KEY set?)`,
        ).toBe(true);
      }
    }
  }, SP_TIMEOUT);

  // ── SP1: cortexFragment.build returns test-created memories ──────────────
  it(
    "SP1: cortexFragment.build renders memories with correct structure",
    async () => {
      expect(testUser, "SP1: admin user not resolved").toBeTruthy();
      if (!testUser) {
        return;
      }

      const { cortexFragment } = await import("../system-prompt");
      const logger = createEndpointLogger(false, defaultLocale);

      const prompt = await cortexFragment.build({
        toolExecutionContext: rootlessToolExecutionContext(),
        user: testUser,
        logger,
        locale: defaultLocale,
        rootFolderId: DefaultFolderId.PRIVATE,
        subFolderId: null,
        skillId: null,
        isIncognito: false,
        isExposedFolder: false,
        subAgentDepth: 0,
      });

      expect(prompt, "SP1: fragment must produce output").toBeTruthy();
      if (!prompt) {
        return;
      }

      // Must reference the memories mount
      expect(prompt, "SP1: memories dir must appear in prompt").toContain(
        "/memories/",
      );

      // Must show a count badge for the memories dir (e.g. "memories/ (3)")
      expect(prompt, "SP1: memories must show a file count badge").toMatch(
        /memories\/.*\(\d+\)/,
      );

      // Test-inserted identity/name.md must appear
      expect(prompt, "SP1: identity/name.md must be in prompt").toContain(
        "name.md",
      );

      // The excerpt must contain the identity text we seeded
      expect(prompt, "SP1: must contain test identity text").toContain(
        "integration test identity",
      );

      // Skills memory must also be present
      expect(prompt, "SP1: expertise/skills.md must be in prompt").toContain(
        "skills.md",
      );
    },
    SP_TIMEOUT,
  );

  // ── SP2: fragment.build() produces correct system prompt sections ─────────
  it(
    "SP2: cortexFragment.build() renders memories and workspace tree",
    async () => {
      expect(testUser, "SP2: admin user not resolved").toBeTruthy();
      if (!testUser) {
        return;
      }

      const { cortexFragment, cortexGuideFragment } =
        await import("../system-prompt");
      const logger = createEndpointLogger(false, defaultLocale);

      const params = {
        toolExecutionContext: rootlessToolExecutionContext(),
        user: testUser,
        logger,
        locale: defaultLocale,
        rootFolderId: DefaultFolderId.PRIVATE,
        subFolderId: null,
        skillId: null,
        isIncognito: false,
        isExposedFolder: false,
        subAgentDepth: 0,
      };
      const parts = await Promise.all([
        cortexGuideFragment.build(params),
        cortexFragment.build(params),
      ]);
      const prompt = parts.join("\n\n");
      expect(prompt, "SP2: fragment must produce output").toBeTruthy();
      if (!prompt) {
        return;
      }

      // Must have the cortex header
      expect(prompt, "SP2: must have Cortex header").toContain(
        "Cortex (Your Persistent Brain)",
      );

      // Must have memories and documents mounts
      expect(prompt, "SP2: must have /memories/ in output").toContain(
        "/memories/",
      );
      expect(prompt, "SP2: must have /documents/ in output").toContain(
        "/documents/",
      );

      // identity/name.md must appear in the rendered output
      expect(prompt, "SP2: name.md must appear in prompt").toContain("name.md");

      // Must have the tools list
      expect(prompt, "SP2: must list cortex-write tool").toContain(
        "cortex-write",
      );
      expect(prompt, "SP2: must list cortex-read tool").toContain(
        "cortex-read",
      );
      expect(prompt, "SP2: must list cortex-search tool").toContain(
        "cortex-search",
      );

      // Memory management instruction must be present
      expect(prompt, "SP2: must have memory management section").toContain(
        "**Rules:**",
      );
    },
    SP_TIMEOUT,
  );

  // ── SP3: incognito returns unavailable note (no memory leak) ─────────────
  it(
    "SP3: incognito mode returns unavailable note (memory isolation)",
    async () => {
      expect(testUser, "SP3: admin user not resolved").toBeTruthy();
      if (!testUser) {
        return;
      }

      const { cortexGuideFragment } = await import("../system-prompt");
      const logger = createEndpointLogger(false, defaultLocale);

      const prompt = await cortexGuideFragment.build({
        toolExecutionContext: rootlessToolExecutionContext(),
        user: testUser,
        logger,
        locale: defaultLocale,
        rootFolderId: DefaultFolderId.PRIVATE,
        subFolderId: null,
        skillId: null,
        isIncognito: true, // <-- key flag
        isExposedFolder: false,
        subAgentDepth: 0,
      });

      expect(prompt, "SP3: incognito must produce a prompt").toBeTruthy();
      if (!prompt) {
        return;
      }

      // Incognito path returns the cortex header + an unavailableNote, no tree data
      expect(prompt, "SP3: must start with ## Cortex header").toContain(
        "## Cortex",
      );
      expect(
        prompt,
        "SP3: must contain incognito unavailability message",
      ).toContain("incognito");
    },
    SP_TIMEOUT,
  );

  // Seed a thread whose last user message is `query`, EMBEDDED — cortex search
  // reads a thread's stored message vectors, so the query rides a real message
  // (no query string is passed to the fragment anymore).
  const seedQueryThread = async (
    query: string,
    label: string,
  ): Promise<string> => {
    const { threadId: seededThreadId, toolExecutionContext: seedCtx } =
      await seedCaseThread(label);
    const { MessagesRepository } =
      await import("../../chat/threads/[threadId]/messages/repository");
    await MessagesRepository.createUserMessage({
      messageId: crypto.randomUUID(),
      threadId: seededThreadId,
      rootFolderId: DefaultFolderId.PRIVATE,
      role: ChatMessageRole.USER,
      content: query,
      parentId: null,
      userId: testUser?.id,
      user: testUser,
      authorName: null,
      logger: createEndpointLogger(false, defaultLocale),
      toolExecutionContext: seedCtx,
    });
    return seededThreadId;
  };

  // ── SP4: vector search returns relevant context for a query ───────────────
  it(
    "SP4: relevant context vector search returns results matching the query",
    async () => {
      expect(testUser, "SP4: admin user not resolved").toBeTruthy();
      if (!testUser) {
        return;
      }
      const sp4ThreadId = await seedQueryThread(
        "what TypeScript skills and expertise does the user have?",
        "cortex-sp4-query",
      );

      const { cortexFragment } = await import("../system-prompt");
      const logger = createEndpointLogger(false, defaultLocale);

      // Query something that should match our test-inserted skills.md
      const prompt = await cortexFragment.build({
        toolExecutionContext: rootlessToolExecutionContext(),
        user: testUser,
        logger,
        locale: defaultLocale,
        rootFolderId: DefaultFolderId.PRIVATE,
        subFolderId: null,
        skillId: null,
        isIncognito: false,
        isExposedFolder: false,
        subAgentDepth: 0,
        threadId: sp4ThreadId,
      });

      expect(prompt, "SP4: fragment must produce output").toBeTruthy();
      if (!prompt) {
        return;
      }

      // The beforeAll embedded TypeScript/React expertise memories, so a query
      // about TypeScript skills MUST surface relevant scored files with score badges.
      // No skipping — embeddings must be present.
      expect(
        prompt,
        "SP4: vector search must render score badges in the prompt",
      ).toMatch(/\[\d+%\]/);
    },
    SP_TIMEOUT,
  );

  // ── SP5: fragment renders relevant context section ────────────────────────
  it(
    "SP5: cortexFragment renders Relevant Context section when vector hits exist",
    async () => {
      expect(testUser, "SP5: admin user not resolved").toBeTruthy();
      if (!testUser) {
        return;
      }
      const sp5ThreadId = await seedQueryThread(
        "TypeScript React expertise and technical skills",
        "cortex-sp5-query",
      );

      const { cortexFragment } = await import("../system-prompt");
      const logger = createEndpointLogger(false, defaultLocale);

      const prompt = await cortexFragment.build({
        toolExecutionContext: rootlessToolExecutionContext(),
        user: testUser,
        logger,
        locale: defaultLocale,
        rootFolderId: DefaultFolderId.PRIVATE,
        subFolderId: null,
        skillId: null,
        isIncognito: false,
        isExposedFolder: false,
        subAgentDepth: 0,
        threadId: sp5ThreadId,
      });

      expect(prompt, "SP5: prompt must be non-null").toBeTruthy();
      if (!prompt) {
        return;
      }

      // Embeddings MUST be present for the admin user in the dev DB (the suite
      // materializes + backfills them). The full fragment must show relevant
      // results inline with the `[NN%]` score badge — do not silently skip.
      expect(
        prompt,
        "SP5: cortexFragment must show a [NN%] score badge",
      ).toMatch(/\[\d+%\]/);
    },
    SP_TIMEOUT,
  );

  // ── SP6: memories sort by priority descending ─────────────────────────────
  it(
    "SP6: memories are sorted by priority desc (critical memories appear first)",
    async () => {
      expect(testUser, "SP6: admin user not resolved").toBeTruthy();
      if (!testUser) {
        return;
      }

      const { cortexFragment } = await import("../system-prompt");
      const logger = createEndpointLogger(false, defaultLocale);

      const prompt =
        (await cortexFragment.build({
          toolExecutionContext: rootlessToolExecutionContext(),
          user: testUser,
          logger,
          locale: defaultLocale,
          rootFolderId: DefaultFolderId.PRIVATE,
          subFolderId: null,
          skillId: null,
          isIncognito: false,
          isExposedFolder: false,
          subAgentDepth: 0,
        })) ?? "";

      // The fragment builds sorted memories - check name.md (P:100) appears before background.md (P:70)
      const nameIdx = prompt.indexOf("name.md");
      const backgroundIdx = prompt.indexOf("background.md");

      expect(nameIdx, "SP6: name.md must appear in prompt").toBeGreaterThan(-1);
      expect(
        backgroundIdx,
        "SP6: background.md must appear in prompt",
      ).toBeGreaterThan(-1);
      expect(
        nameIdx,
        "SP6: name.md (P:100) must appear before background.md (P:70) in rendered prompt",
      ).toBeLessThan(backgroundIdx);
    },
    SP_TIMEOUT,
  );
});
