import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { coreEnv } from "next-vibe/core/env";

import type { ToolCall } from "../../chat/db";
import { cortexDownloadUrl } from "../../cortex/_shared/document-download";
import type { writtenFilesOf } from "./run-files";

const pg = new PGlite();
const userId = crypto.randomUUID();
let filesOf: typeof writtenFilesOf;
let clock = 0;

const link = (path: string): string =>
  cortexDownloadUrl(coreEnv.NEXT_PUBLIC_APP_URL, "en-US", path);

beforeAll(async () => {
  const originalDatabase = { ...(await import("next-vibe/database")) };
  await mock.module("next-vibe/database", () => ({
    ...originalDatabase,
    db: drizzle(pg),
  }));
  ({ writtenFilesOf: filesOf } = await import("./run-files"));
  await pg.exec(`
    CREATE TABLE chat_messages (id text, thread_id text, role text, metadata jsonb, created_at timestamp);
    CREATE TABLE cortex_nodes (user_id uuid, path text, node_type text, is_deleted boolean);
  `);
});
afterAll(async () => {
  await pg.close();
});

async function said(
  threadId: string,
  call?: Pick<ToolCall, "toolName" | "args"> & Partial<ToolCall>,
): Promise<string> {
  const id = crypto.randomUUID();
  clock += 1;
  await pg.query(
    "INSERT INTO chat_messages VALUES ($1, $2, $3, $4, $5::timestamp)",
    [
      id,
      threadId,
      call ? "tool" : "assistant",
      JSON.stringify(call ? { toolCall: { toolCallId: id, ...call } } : {}),
      new Date(Date.UTC(2027, 0, 1, 0, 0, clock)).toISOString(),
    ],
  );
  return id;
}

async function stored(path: string, isDeleted = false): Promise<string> {
  const { CortexNodeType } = await import("../../cortex/enum");
  await pg.query("INSERT INTO cortex_nodes VALUES ($1, $2, $3, $4)", [
    userId,
    path,
    CortexNodeType.FILE,
    isDeleted,
  ]);
  return path;
}

const list = (
  threadId: string,
  after: string | null = null,
): ReturnType<typeof writtenFilesOf> =>
  filesOf({
    threadId,
    after,
    user: {
      isPublic: false,
      id: userId,
      leadId: crypto.randomUUID(),
      roles: [],
    },
    locale: "en-US",
  });

describe("the files a run left behind", () => {
  it("is empty when the run only says that it saved a file", async () => {
    await said("words");
    await said("words", {
      toolName: "cortex-write",
      args: { path: "/uploads/list.md" },
      status: "failed",
    });
    expect(await list("words")).toEqual([]);
  });

  it("names every written file once, direct, wrapped, by a script or by an agent of its own", async () => {
    const direct = await stored("/documents/a.md");
    const wrapped = await stored("/documents/b.md");
    const script = await stored("/documents/c.xlsx");
    const nested = await stored("/documents/d.md");
    const twice = await stored("/documents/e.csv");
    for (const toolName of ["cortex-write", "cortex-edit"]) {
      await said("many", {
        toolName,
        args: { path: direct },
        result: { result: { responsePath: direct } },
      });
    }
    await said("many", {
      toolName: "execute-tool",
      args: { toolName: "cortex-write", input: { path: wrapped } },
      result: { result: { responsePath: wrapped } },
    });
    await said("many", {
      toolName: "run_code",
      args: { code: "" },
      result: {
        result: { outputFiles: [{ path: script, downloadUrl: "/old" }] },
      },
    });
    await said("many", {
      toolName: "execute-tool",
      args: { toolName: "ai-run", input: {} },
      result: { result: { text: "Done", writtenFiles: [{ path: nested }] } },
    });
    await said("many", {
      toolName: "execute-tool",
      args: {
        toolName: "execute-tool",
        input: { toolName: "run_code", input: { code: "" } },
      },
      result: { result: { outputFiles: [{ path: twice }] } },
    });
    expect(await list("many")).toEqual(
      [direct, wrapped, script, nested, twice].map((path) => ({
        path,
        downloadUrl: link(path),
      })),
    );
  });

  it("leaves out the link of a file that is gone and the files of earlier runs", async () => {
    const gone = await stored("/documents/gone.md", true);
    await said("again", {
      toolName: "cortex-write",
      args: {},
      result: { responsePath: "/documents/earlier.md" },
    });
    const before = await said("again");
    await said("again", {
      toolName: "cortex-write",
      args: {},
      result: { responsePath: gone },
    });
    expect(await list("again", before)).toEqual([{ path: gone }]);
  });

  it("keeps the link another instance made for its own file, and a picture's", async () => {
    const downloadUrl = "https://peer.example.com/read?path=x";
    await said("peer", {
      toolName: "execute-tool",
      args: { toolName: "hermes__cortex-write", input: {} },
      result: { result: { responsePath: "/documents/far.md", downloadUrl } },
    });
    await said("peer", {
      toolName: "generate_image",
      args: { prompt: "a basket" },
      result: { result: { imageUrl: "https://cdn.example.com/x/basket.png" } },
    });
    expect(await list("peer")).toEqual([
      { path: "/documents/far.md", downloadUrl },
      {
        path: "basket.png",
        downloadUrl: "https://cdn.example.com/x/basket.png",
      },
    ]);
  });
});
