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
import { checkState, latestCheck } from "../audit/state";
import { cortexNodes } from "../db";
import { CortexNodeType } from "../enum";
import listEndpoint from "../list/definition";
import readEndpoint from "../read/definition";
import searchEndpoint from "../search/definition";
import auditEndpoint, {
  type CortexAuditRequestInput,
  type CortexAuditResponseOutput,
} from "../audit/definition";
import treeEndpoint from "../tree/definition";
import writeEndpoint from "../write/definition";
import { isFullyRead, readPageForModel, recordCortexRead } from "./read-ledger";
import { renderCortexReceipt } from "./turn-receipt";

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
    expect(last.coverage).toMatchObject({
      folder: "/documents",
      filesRead: 22,
    });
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
    const search = async (
      maxResults: number,
      context?: ToolExecutionContext,
    ) => {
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

  const prompt = (context: ToolExecutionContext): Promise<string | null> =>
    renderCortexReceipt({
      context,
      user,
      locale: "en-GLOBAL",
      logger: createEndpointLogger(false, "en-GLOBAL"),
    });
  const check = async (
    context: ToolExecutionContext,
    data: CortexAuditRequestInput,
  ): Promise<CortexAuditResponseOutput> => {
    const result = await sendTestRequest({
      endpoint: auditEndpoint.POST,
      data,
      user,
      platform: Platform.AI,
      toolExecutionContext: context,
    });
    if (!result.success) {
      expect.unreachable(result.message);
    }
    return result.data;
  };
  /** Where the check stands, as the prompt and the next call read it. */
  const stored = async () => {
    const row = await latestCheck(db, { userId: user.id, threadId });
    return checkState(row ?? expect.unreachable("no check"), user, "en-GLOBAL");
  };

  it("works through every file of a check without a single other call", async () => {
    const context = run();
    const start = await check(context, { path: FOLDER });
    expect(start).toMatchObject({ filesDone: 0, complete: false });
    expect(start.toCheck.every(({ content }) => content !== undefined)).toBe(
      true,
    );
    // The answer holds the call that goes on, ready to send.
    expect(start.next).toContain(
      `cortex-audit {"path":"${FOLDER}","findings":[{"path":"${start.toCheck[0]?.path}","status":"finding"`,
    );
    expect(await prompt(context)).toContain(
      `not finished: 0 of ${start.filesTotal} files are checked. Go on with`,
    );

    // Asked again without findings, the texts do not come twice.
    const again = await check(context, { path: FOLDER });
    expect(again.toCheck.map(({ path }) => path)).toEqual(
      start.toCheck.map(({ path }) => path),
    );
    expect(again.toCheck.every(({ read: had }) => had)).toBe(true);
    expect(again.toCheck.some(({ content }) => content !== undefined)).toBe(
      false,
    );

    // A finding about a file nobody read is not taken.
    const handed = new Set(start.toCheck.map(({ path }) => path));
    const unread =
      Array.from({ length: FILES }, (_, n) => file(n)).find(
        (path) => !handed.has(path),
      ) ?? expect.unreachable("one batch held everything");
    const refused = await check(context, {
      path: FOLDER,
      findings: [{ path: unread, status: "finding", finding: "fine" }],
    });
    expect(refused.filesDone).toBe(0);
    expect(refused.rejected.map(({ path }) => path)).toEqual([unread]);

    let state = start;
    let calls = 0;
    while (!state.complete) {
      state = await check(context, {
        findings: state.toCheck.map(({ path }, index) =>
          index === 0
            ? { path, status: "finding", finding: `about ${path}` }
            : // The words of a clean file count for nothing.
              { path, status: "clean", finding: "nothing found" },
        ),
      });
      calls++;
      expect(calls).toBeLessThan(FILES);
    }
    expect(state).toMatchObject({
      folder: FOLDER,
      filesDone: state.filesTotal,
    });
    // Files without a finding are checked, but there is nothing to list.
    expect(state.allFindings).toHaveLength(calls);
    expect(await prompt(context)).not.toContain("not finished");

    const done = await stored();
    expect(done.closedAt).not.toBeNull();
    expect(done.checked.filter(({ finding }) => finding)).toHaveLength(calls);
    expect(done.checked).toHaveLength(state.filesTotal);
    expect(done.open).toEqual([]);

    // A finished check stays finished. Asked again later, a new one starts.
    await write(undefined, unread, "# changed later");
    expect((await stored()).open).toEqual([]);
    expect(await prompt(run())).toBeNull();
    expect(await check(run(), { path: FOLDER })).toMatchObject({
      complete: false,
      filesDone: 0,
    });
  }, 120_000);

  it("stays open when the turn ends early, and goes on in the next one", async () => {
    const first = run();
    const start = await check(first, { path: FOLDER, restart: true });
    const paths = start.toCheck.map(({ path }) => ({
      path,
      status: "clean" as const,
    }));
    await check(first, { findings: paths });
    const open = await stored();
    expect(open.closedAt).toBeNull();
    expect(open.checked).toEqual(
      paths.map(({ path }) => ({ path, finding: "" })),
    );
    expect(open.open).toHaveLength(start.filesTotal - paths.length);

    // The next turn knows the state before it has called anything.
    const second = run();
    expect(await prompt(second)).toContain(
      `not finished: ${paths.length} of ${start.filesTotal} files are checked. When the user wants`,
    );
    let state = await check(second, {});
    expect(state).toMatchObject({ folder: FOLDER, filesDone: paths.length });
    while (!state.complete) {
      state = await check(second, {
        findings: state.toCheck.map(({ path }) => ({ path, status: "clean" })),
      });
    }
    expect(state.filesDone).toBe(start.filesTotal);
  }, 120_000);

  it("hands a long file over in parts and takes its finding at the end", async () => {
    const folder = `${FOLDER}-long`;
    const text = Array.from({ length: 400 }, (_, n) => `line ${n} of it`);
    await write(undefined, `${folder}/long.md`, text.join("\n"));
    const context = run();
    let state = await check(context, { path: folder });
    const seen: string[] = [];
    while (state.toCheck[0]?.page?.next) {
      seen.push(state.toCheck[0].content ?? "");
      state = await check(context, {
        findings: [
          {
            path: `${folder}/long.md`,
            status: "finding",
            finding: "too early",
          },
        ],
      });
      expect(state.filesDone).toBe(0);
      expect(state.rejected).toMatchObject([{ state: "partly" }]);
    }
    seen.push(state.toCheck[0]?.content ?? "");
    expect(seen.length).toBeGreaterThan(1);
    expect(seen.join("\n")).toBe(text.join("\n"));
    expect(
      await check(context, {
        findings: [
          {
            path: `${folder}/long.md`,
            status: "finding",
            finding: "all of it",
          },
        ],
      }),
    ).toMatchObject({ complete: true, filesDone: 1 });
  }, 60_000);
});
