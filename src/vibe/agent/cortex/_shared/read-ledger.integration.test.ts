/**
 * Coverage (T-244): the lookups of an AI run say how many files a folder has
 * and how many of them the conversation has really read.
 */

import "server-only";

import { eq } from "drizzle-orm";
import {
  type CortexLedger,
  rootlessToolExecutionContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole, ThreadStatus } from "../../chat/enum";
import { cortexNodes } from "../db";
import { CortexNodeType } from "../enum";
import listEndpoint from "../list/definition";
import readEndpoint from "../read/definition";
import searchEndpoint from "../search/definition";
import auditEndpoint, {
  type CortexAuditResponseOutput,
} from "../audit/definition";
import treeEndpoint from "../tree/definition";
import writeEndpoint from "../write/definition";
import {
  isFullyRead,
  readPageForModel,
  recordCortexRead,
  renderCortexReceipt,
} from "./read-ledger";

const FOLDER = "/documents/audit";
const FILES = 30;
const LIMIT = 8_000;
const file = (n: number): string =>
  `${FOLDER}/part-${n % 3}/note-${String(n).padStart(2, "0")}.md`;

const ledger = (resultCharLimit = LIMIT): CortexLedger => ({
  branchTipId: null,
  resultCharLimit,
  files: new Map(),
  changes: new Set(),
});

describe("the page that reaches the model", () => {
  const text = Array.from({ length: 900 }, (_, n) => `line "${n}" text`).join(
    "\n",
  );

  it("is cut once, between lines, and says where to go on", () => {
    const page = readPageForModel(text, {}, ledger());
    expect(JSON.stringify(page.content).length).toBeLessThan(LIMIT);
    expect(page.truncated).toBe(true);
    const lines = page.content.split("\n");
    expect(page.page?.lastLine).toBe(lines.length);
    expect(lines.at(-1)).toBe(`line "${lines.length - 1}" text`);
    expect(page.page?.next).toEqual({
      startLine: lines.length + 1,
      startByte: 0,
    });
    // Nobody else is cut.
    expect(readPageForModel(text, {}, undefined).truncated).toBe(false);
  });

  it("counts a file as read once every page arrived", () => {
    const run = { ...rootlessToolExecutionContext(), cortexLedger: ledger() };
    const updatedAt = new Date(5);
    const path = "/documents/long.md";
    // One line longer than a page: read in byte steps.
    const content = `${"x".repeat(20_000)}\nend`;
    let next: { startLine: number; startByte: number } | undefined = {
      startLine: 1,
      startByte: 0,
    };
    let pages = 0;
    while (next) {
      const known = run.cortexLedger.files.get(path);
      expect(known !== undefined && isFullyRead(known)).toBe(false);
      const page = readPageForModel(content, next, run.cortexLedger);
      recordCortexRead(run, next.startByte, {
        responsePath: path,
        nodeType: "file",
        updatedAt,
        totalLines: page.totalLines,
        page: page.page,
      });
      next = page.page?.next;
      pages++;
    }
    expect(pages).toBeGreaterThan(2);
    const file = run.cortexLedger.files.get(path);
    expect(file && isFullyRead(file)).toBe(true);
  });

  it("needs every line, in any order", () => {
    const read = (...spans: Array<[number, number]>): boolean =>
      isFullyRead({ totalLines: 9, spans });
    expect(read([5, 9], [1, 4])).toBe(true);
    expect(read([1, 3], [5, 9])).toBe(false);
    expect(read()).toBe(false);
  });
});

describe("coverage of an AI run", () => {
  let user: JwtPrivatePayloadType;
  let threadId: string;

  const run = (branchTipId: string | null = null): ToolExecutionContext => ({
    ...rootlessToolExecutionContext(),
    rootFolderId: DefaultFolderId.PRIVATE,
    threadId,
    cortexLedger: { ...ledger(), branchTipId },
  });
  const read = async (
    context: ToolExecutionContext | undefined,
    path: string,
    maxLines?: number,
  ) => {
    const result = await sendTestRequest({
      endpoint: readEndpoint.GET,
      data: { path, maxLines },
      user,
      platform: Platform.AI,
      toolExecutionContext: context,
    });
    if (!result.success) {
      expect.unreachable(result.message);
    }
    return result.data;
  };
  const list = async (
    context: ToolExecutionContext | undefined,
    path: string,
  ) => {
    const result = await sendTestRequest({
      endpoint: listEndpoint.GET,
      data: { path },
      user,
      platform: Platform.AI,
      toolExecutionContext: context,
    });
    if (!result.success) {
      expect.unreachable(result.message);
    }
    return result.data;
  };
  const tree = async (
    context: ToolExecutionContext | undefined,
    path: string,
    depth = 5,
  ) => {
    const result = await sendTestRequest({
      endpoint: treeEndpoint.GET,
      data: { path, depth },
      user,
      platform: Platform.AI,
      toolExecutionContext: context,
    });
    if (!result.success) {
      expect.unreachable(result.message);
    }
    return result.data;
  };

  const write = async (
    context: ToolExecutionContext | undefined,
    path: string,
    content: string,
  ): Promise<void> => {
    const result = await sendTestRequest({
      endpoint: writeEndpoint.POST,
      data: { path, content, createParents: true },
      user,
      platform: Platform.AI,
      toolExecutionContext: context,
    });
    expect(result.success, result.success ? "" : result.message).toBe(true);
  };

  beforeAll(async () => {
    const account = await createTestUser(
      `cortex-coverage-${Date.now()}@example.com`,
    );
    if (!account.success) {
      expect.unreachable(account.message);
    }
    user = account.data.user;
    await db.insert(cortexNodes).values(
      Array.from({ length: FILES }, (_, n) => {
        const content = `# Note ${n}\nzebra fact ${n}\nend`;
        return {
          userId: user.id,
          path: file(n),
          nodeType: CortexNodeType.FILE,
          content,
          size: content.length,
        };
      }),
    );
    const [thread] = await db
      .insert(chatThreads)
      .values({
        userId: user.id,
        title: "coverage",
        rootFolderId: DefaultFolderId.PRIVATE,
        status: ThreadStatus.ACTIVE,
      })
      .returning({ id: chatThreads.id });
    if (!thread) {
      expect.unreachable("no thread");
    }
    threadId = thread.id;
  }, 60_000);

  afterAll(async () => {
    if (user) {
      await db.delete(chatThreads).where(eq(chatThreads.userId, user.id));
      await db.delete(cortexNodes).where(eq(cortexNodes.userId, user.id));
      await deleteTestUser(user.id);
    }
  }, 60_000);

  it("shows 22 of 30 after 22 reads and names the unread files", async () => {
    const context = run();
    expect((await list(context, FOLDER)).coverage).toEqual({
      folder: FOLDER,
      filesRead: 0,
      filesTotal: FILES,
    });
    for (let n = 0; n < 22; n++) {
      await read(context, file(n));
    }
    // A repeated read is not a second file.
    const last = await read(context, file(0));
    expect(last.coverage).toMatchObject({ folder: "/documents", filesRead: 22 });
    expect(last.coverage).not.toHaveProperty("unread");
    expect(JSON.stringify({ coverage: last.coverage }).length).toBeLessThan(90);

    const { coverage } = await tree(context, FOLDER);
    expect(coverage).toMatchObject({ filesRead: 22, filesTotal: FILES });
    expect(coverage?.unread?.toSorted()).toEqual(
      Array.from({ length: 8 }, (_, i) => file(22 + i)).toSorted(),
    );
    for (let n = 22; n < FILES; n++) {
      await read(context, file(n));
    }
    expect((await list(context, FOLDER)).coverage).toEqual({
      folder: FOLDER,
      filesRead: FILES,
      filesTotal: FILES,
    });
  }, 120_000);

  it("does not count a partial read as read", async () => {
    const context = run();
    await read(context, file(1), 1);
    expect((await list(context, FOLDER)).coverage).toMatchObject({
      filesRead: 0,
      filesPartlyRead: 1,
    });
  }, 60_000);

  it("counts reads of earlier turns on this branch only", async () => {
    const context = run();
    const message = async (
      parentId: string | null,
      toolName: string,
      args: { path: string } | { toolName: string; input: { path: string } },
      path: string,
      wrap: boolean,
    ): Promise<string> => {
      const { updatedAt, ...data } = await read(context, path);
      const stored = { ...data, updatedAt: updatedAt.toISOString() };
      const [row] = await db
        .insert(chatMessages)
        .values({
          threadId,
          role: ChatMessageRole.TOOL,
          parentId,
          isAI: true,
          metadata: {
            toolCall: {
              toolCallId: path,
              toolName,
              args,
              result: wrap ? { result: stored } : stored,
            },
          },
        })
        .returning({ id: chatMessages.id });
      if (!row) {
        expect.unreachable("no message");
      }
      return row.id;
    };
    const first = await message(
      null,
      "cortex-read",
      { path: file(1) },
      file(1),
      true,
    );
    const tip = await message(
      first,
      "execute-tool",
      { toolName: "cortex-read", input: { path: file(2) } },
      file(2),
      false,
    );
    // Another answer to the same question read a third file.
    await message(first, "cortex-read", { path: file(3) }, file(3), true);

    const later = run(tip);
    await read(later, file(4));
    const { coverage } = await list(later, FOLDER);
    expect(coverage).toMatchObject({ filesRead: 3, filesTotal: FILES });
    expect(coverage?.unread).toContain(file(3));
  }, 60_000);

  it("gives the whole Cortex a total and names what it leaves out", async () => {
    const { coverage } = await list(run(), "/");
    expect(coverage).toMatchObject({ filesRead: 0, folder: "/" });
    expect(coverage?.filesTotal).toBeGreaterThanOrEqual(FILES);
    expect(coverage?.notCounted).toContain("/threads");
    expect((await list(run(), "/threads")).coverage).toBeUndefined();
  }, 60_000);

  it("counts a file that changed after the read as unread", async () => {
    const context = run();
    await read(context, file(5));
    await write(undefined, file(5), "# Note 5\nnew fact");
    expect((await list(context, FOLDER)).coverage).toMatchObject({
      filesRead: 0,
      filesChangedSince: 1,
    });
    await read(context, file(5));
    expect((await list(context, FOLDER)).coverage).toMatchObject({
      filesRead: 1,
    });
  }, 60_000);

  it("states what the run read and changed, from the store", async () => {
    const context = run();
    const receipt = (): Promise<string | null> =>
      renderCortexReceipt({
        context,
        user,
        locale: "en-GLOBAL",
        logger: createEndpointLogger(false, "en-GLOBAL"),
      });
    expect(await receipt()).toBeNull();
    await read(context, file(7));
    expect(await receipt()).toContain("changed no files");
    // Its own whole rewrite is a text the model knows.
    await write(context, file(7), "# Note 7\nrewritten");
    await write(context, `${FOLDER}/new.md`, "fresh");
    const text = await receipt();
    expect(text).toMatch(/has read 2 of \d+ files completely/);
    expect(text).toContain(
      `This turn changed 2 files: ${file(7)}, ${FOLDER}/new.md.`,
    );
  }, 60_000);

  it("marks a search that left matches out", async () => {
    const search = async (maxResults: number, context?: ToolExecutionContext) => {
      const result = await sendTestRequest({
        endpoint: searchEndpoint.GET,
        data: { query: "zebra", path: FOLDER, maxResults },
        user,
        platform: Platform.AI,
        toolExecutionContext: context,
      });
      if (!result.success) {
        expect.unreachable(result.message);
      }
      return result.data;
    };
    const cut = await search(5, run());
    expect(cut).toMatchObject({ total: 5, complete: false });
    expect(cut.coverage).toMatchObject({ filesRead: 0, filesTotal: FILES + 1 });
  }, 60_000);

  it("stays silent outside an AI run", async () => {
    expect((await read(undefined, file(1))).coverage).toBeUndefined();
    expect((await list(undefined, FOLDER)).coverage).toBeUndefined();
  }, 60_000);

  it("checks everything with one finding per file that was read", async () => {
    const context = run();
    const audit = async (
      findings?: Array<{ path: string; finding: string }>,
    ): Promise<CortexAuditResponseOutput> => {
      const result = await sendTestRequest({
        endpoint: auditEndpoint.POST,
        data: { path: FOLDER, findings },
        user,
        platform: Platform.AI,
        toolExecutionContext: context,
      });
      if (!result.success) {
        expect.unreachable(result.message);
      }
      return result.data;
    };
    const start = await audit();
    expect(start.filesDone).toBe(0);
    expect(start.complete).toBe(false);
    expect(start.toCheck.length).toBeGreaterThan(0);

    expect(
      await renderCortexReceipt({
        context,
        user,
        locale: "en-GLOBAL",
        logger: createEndpointLogger(false, "en-GLOBAL"),
      }),
    ).toContain(`not finished: 0 of ${start.filesTotal} files`);

    // A finding about a file nobody read is not taken.
    const unread = start.toCheck[0]?.path ?? "";
    const refused = await audit([{ path: unread, finding: "fine" }]);
    expect(refused.filesDone).toBe(0);
    expect(refused.rejected.map(({ path }) => path)).toEqual([unread]);

    let state = refused;
    while (!state.complete) {
      const findings = [];
      for (const { path } of state.toCheck) {
        await read(context, path);
        findings.push({ path, finding: `checked ${path}` });
      }
      const next = await audit(findings);
      expect(next.filesDone).toBe(state.filesDone + findings.length);
      state = next;
    }
    expect(state.filesDone).toBe(state.filesTotal);
    expect(state.allFindings).toHaveLength(state.filesTotal);

    // Someone else changes a file: it is open again.
    await write(undefined, unread, "# changed later");
    expect(await audit()).toMatchObject({
      complete: false,
      filesDone: state.filesTotal - 1,
      toCheck: [{ path: unread, read: false }],
    });
  }, 120_000);
});
