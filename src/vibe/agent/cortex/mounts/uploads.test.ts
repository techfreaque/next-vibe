import { afterAll, beforeAll, expect, it, mock } from "bun:test";

import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { chatMessages, chatThreads } from "../../chat/db";
import type { WorkspaceEntry } from "../store/workspace-index";

const pg = new PGlite();
const queries: string[] = [];
const db = drizzle(pg, {
  logger: {
    logQuery(query: string): void {
      queries.push(query);
    },
  },
});
mock.module("next-vibe/database", () => ({ db }));

const owner = "c8d910af-b361-4b3d-9374-e894d0a17929";
const otherUser = "bc23e53d-cfb2-4023-b73e-92c384f90e2e";
const threadId = "eb3a8c4c-de39-4d30-baad-fa32f10d555e";
const context = "Saved message context. ".repeat(90);

async function uploadCount(userId: string): Promise<number> {
  const { countFiles, indexLiveRoot } = await import("../store/workspace-index");
  return countFiles((await indexLiveRoot(userId, "/uploads")).entries);
}

async function listUploads(
  userId: string,
  path: string,
): Promise<WorkspaceEntry[]> {
  const { listFolder } = await import("../store/workspace-index");
  return (await listFolder({ userId, locale: "en-US", isAdmin: false }, path))
    .entries;
}

beforeAll(async () => {
  for (const table of [chatThreads, chatMessages]) {
    await pg.exec(looseTable(table).replace(/\bvector\(\d+\)/g, "text"));
  }
  await pg.exec("ALTER TABLE chat_messages ALTER COLUMN role SET DEFAULT 'user'");
  await pg.query(
    "INSERT INTO chat_threads (id, user_id, title, root_folder_id) VALUES ($1, $2, 'Sample thread', $3)",
    [threadId, owner, DefaultFolderId.PRIVATE],
  );
  await pg.query(
    "INSERT INTO chat_messages (thread_id,metadata,content,created_at) VALUES ($1, $2, $3, '2026-11-22 01:00:00')",
    [
      threadId,
      JSON.stringify({
        attachments: [
          {
            name: "Legacy PDF",
            type: "application/pdf",
            size: 196_608,
            data: "Zmls".repeat(65_536),
          },
          {
            filename: "Hosted PDF",
            mimeType: "application/pdf",
            url: "https://example.com/hosted.pdf",
            size: 256,
          },
          { filename: "Empty PDF", mimeType: "application/pdf", data: "" },
        ],
      }),
      context,
    ],
  );
});

afterAll(async () => {
  await pg.close();
});

it("counts only arrays across owned messages, including legacy inline uploads", async () => {
  await pg.query(
    "INSERT INTO chat_messages (thread_id, metadata) VALUES ($1, '{}'), ($1, '{\"attachments\":null}'), ($1, '{\"attachments\":[]}')",
    [threadId],
  );
  // The third attachment holds no data: it is not listed, so it is not counted.
  expect(await uploadCount(owner)).toBe(2);
  expect(await uploadCount(otherUser)).toBe(0);
});

it("lists legacy and hosted uploads using attachment summaries", async () => {
  const { readUploadPath } = await import("./uploads");
  const path = `/uploads/documents/sample-thread-${threadId}`;
  const files = await listUploads(owner, path);
  expect(files.map(({ name, size }) => [name, size])).toEqual([
    ["legacy-pdf.md", 196_608],
    ["hosted-pdf.md", 256],
  ]);
  expect(queries.at(-1)).toContain("'hasData'");
  expect(queries.at(-1)).not.toContain('"chat_messages"."content"');
  expect(await listUploads(otherUser, path)).toEqual([]);

  const embedded = await readUploadPath(owner, `${path}/legacy-pdf.md`);
  expect(embedded?.content).toContain("embedded: true");
  expect(embedded?.content.split("## Message Context\n\n").at(-1)).toBe(
    context.slice(0, 1000),
  );
  expect(queries.at(-1)).toContain('left("chat_messages"."content"');
  const hosted = await readUploadPath(owner, `${path}/hosted-pdf.md`);
  expect(hosted?.content).toContain("https://example.com/hosted.pdf");
});

it("resolves an owned inline WebP from its virtual path and serves only its user attachment bytes", async () => {
  const { readUploadPath, resolveUploadAttachmentUrl } =
    await import("./uploads");
  const { readInlineThreadImage } =
    await import("../../chat/storage/inline-image");
  const { serveStoredFile } = await import("../../chat/storage/file-response");
  const { buildStorageFilePath } =
    await import("../../chat/storage/storage-url");
  const filename = "12345678-1234-4321-abcd-123456789012.webp";
  const path = `/uploads/images/sample-thread-${threadId}/${filename}.md`;
  const bytes = Buffer.from("RIFF0000WEBPfixture");
  const attachment = {
    filename,
    mimeType: "image/webp",
    url: "",
    data: bytes.toString("base64"),
    size: bytes.length,
  };
  await pg.query(
    "INSERT INTO chat_messages (thread_id,role,metadata) VALUES ($1, 'tool', $2)",
    [threadId, JSON.stringify({ attachments: [attachment] })],
  );
  expect(await readInlineThreadImage(threadId, filename)).toBeNull();
  expect(await resolveUploadAttachmentUrl(owner, path)).toBeNull();
  await pg.query(
    "INSERT INTO chat_messages (thread_id,role,metadata,created_at) VALUES ($1, 'user', $2, now())",
    [threadId, JSON.stringify({ attachments: [attachment] })],
  );
  expect(await resolveUploadAttachmentUrl(otherUser, path)).toBeNull();
  expect(await resolveUploadAttachmentUrl(owner, path)).toBe(
    buildStorageFilePath(threadId, filename),
  );
  const markdown = await readUploadPath(owner, path);
  expect(markdown?.content).toContain(buildStorageFilePath(threadId, filename));
  expect(markdown?.content).not.toContain(attachment.data);
  expect(await readInlineThreadImage(otherUser, filename)).toBeNull();
  const source = await readInlineThreadImage(threadId, filename);
  expect(source?.contentType).toBe("image/webp");
  if (!source) return;
  const response = await serveStoredFile(
    source,
    new Request("https://fixture.invalid", {
      headers: { Range: "bytes=8-11" },
    }),
    {},
  );
  expect(response?.status).toBe(206);
  expect(response?.headers.get("Content-Range")).toBe(
    `bytes 8-11/${bytes.length}`,
  );
  expect(await response?.text()).toBe("WEBP");
});

it("reports an unresolved upload using the owner-scoped attachment lookup", async () => {
  const { resolveUploadAttachmentUrl } = await import("./uploads");
  const failure = mock(() => undefined);
  const directory = `/uploads/documents/sample-thread-${threadId}`;

  expect(
    await resolveUploadAttachmentUrl(owner, `${directory}/legacy-pdf.md`, failure),
  ).toBeNull();
  expect(failure).toHaveBeenLastCalledWith("attachment-without-url");
  expect(queries.at(-1)).not.toContain('"chat_messages"."content"');

  expect(
    await resolveUploadAttachmentUrl(otherUser, `${directory}/hosted-pdf.md`, failure),
  ).toBeNull();
  expect(failure).toHaveBeenLastCalledWith("no-owned-match");

  expect(
    await resolveUploadAttachmentUrl(owner, "/uploads/documents/no-id/hosted-pdf.md", failure),
  ).toBeNull();
  expect(failure).toHaveBeenLastCalledWith("invalid-virtual-path");
});

it("serves the listed Cortex image when its inline filename contains a browser copy suffix", async () => {
  const { resolveUploadAttachmentUrl } = await import("./uploads");
  const { readInlineThreadImage } =
    await import("../../chat/storage/inline-image");
  const messageId = crypto.randomUUID();
  const remoteId = crypto.randomUUID();
  const filename = `remote-${remoteId} (1).png`;
  const legacyName = `${crypto.randomUUID()}.png`;
  const bytes = Buffer.from("iVBORw0KGgo=", "base64");
  await pg.query(
    "INSERT INTO chat_messages (id,thread_id,role,metadata) VALUES ($1,$2,'user',$3)",
    [
      messageId,
      threadId,
      JSON.stringify({
        attachments: [
          { name: "ignored" },
          { filename, mimeType: "image/png", data: bytes.toString("base64") },
          { name: legacyName, type: "image/png", data: bytes.toString("base64") },
        ],
      }),
    ],
  );
  const dir = `/uploads/images/sample-thread-${threadId}`;
  const files = await listUploads(owner, dir);
  const legacyPath = files.find((entry) =>
    entry.name.startsWith(legacyName.slice(0, 36)),
  )?.path;
  expect(legacyPath).toBeDefined();
  if (!legacyPath) return;
  expect(await resolveUploadAttachmentUrl(owner, legacyPath)).toEndWith(
    `/inline-${messageId}-2.png`,
  );
  const path = files.find((entry) =>
    entry.name.startsWith("remote-"),
  )?.path;
  expect(path).toBeDefined();
  if (!path) return;
  const key = `inline-${messageId}-1.png`;
  expect(await resolveUploadAttachmentUrl(owner, path)).toEndWith("/" + key);
  expect(await resolveUploadAttachmentUrl(otherUser, path)).toBeNull();
  expect((await readInlineThreadImage(threadId, key))?.inlineBytes).toEqual(
    bytes,
  );
  expect(await readInlineThreadImage(otherUser, key)).toBeNull();
  expect(
    await readInlineThreadImage(threadId, `inline-${messageId}-0.png`),
  ).toBeNull();
  for (const extension of ["md", "png"]) {
    const alias = `remote-${remoteId}-1-png.${extension}`;
    expect(await readInlineThreadImage(threadId, alias)).toMatchObject({
      contentType: "image/png",
      inlineBytes: bytes,
    });
    expect(await readInlineThreadImage(otherUser, alias)).toBeNull();
  }
  expect(
    await readInlineThreadImage(threadId, `remote-${remoteId}-2-png.png`),
  ).toBeNull();
  expect(
    await readInlineThreadImage(threadId, `remote-${remoteId}-1-png.jpg`),
  ).toBeNull();
});
