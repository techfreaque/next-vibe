/**
 * The vote endpoint names no root folder; the page that asked supplies it.
 * Only a same-origin chat page showing the requested thread counts.
 */
import { expect, mock, test } from "bun:test";
import { coreEnv } from "next-vibe/core/env";
import { DefaultFolderId } from "next-vibe/core/execution-context";

void mock.module("server-only", () => ({}));

async function load(): Promise<
  typeof import("./thread-deletion").refererThreadRootFolder
> {
  return (await import("./thread-deletion")).refererThreadRootFolder;
}

const threadId = "52d41b98-3723-4433-b169-18adae913e8c";
const origin = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;

test("reads the root folder of the chat page showing the thread", async () => {
  const refererThreadRootFolder = await load();
  expect(
    refererThreadRootFolder(
      `${origin}/en-GLOBAL/threads/private/${threadId}`,
      threadId,
    ),
  ).toBe(DefaultFolderId.PRIVATE);
  expect(
    refererThreadRootFolder(`${origin}/threads/public/${threadId}/`, threadId),
  ).toBe(DefaultFolderId.PUBLIC);
});

test("ignores other threads, other origins, unknown folders and no referer", async () => {
  const refererThreadRootFolder = await load();
  const other = "3cddeadb-0d2f-45f5-a568-a920adf58de4";
  expect(
    refererThreadRootFolder(`${origin}/en-GLOBAL/threads/private/${other}`, threadId),
  ).toBeNull();
  expect(
    refererThreadRootFolder(
      `https://elsewhere.example.com/en-GLOBAL/threads/private/${threadId}`,
      threadId,
    ),
  ).toBeNull();
  expect(
    refererThreadRootFolder(`${origin}/en-GLOBAL/threads/archive/${threadId}`, threadId),
  ).toBeNull();
  expect(refererThreadRootFolder(null, threadId)).toBeNull();
  expect(refererThreadRootFolder("not a url", threadId)).toBeNull();
});
