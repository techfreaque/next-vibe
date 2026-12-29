import { PGlite } from "@electric-sql/pglite";
import { afterAll, expect, it, mock, spyOn } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { creditTransactions, creditWallets } from "@/credits/db";
import { v1MediaJobs } from "@/v1/db";

import { providerGenerationAttempts } from "../../ai-stream/provider-costs/db";
import { chatThreads } from "../../chat/db";
import { type FileMetadata, getStorageAdapter } from "../../chat/storage";
import { deletedThreadNamespaces } from "../../chat/storage/storage-purge/db";
import { buildStorageFilePath } from "../../chat/storage/storage-url";
import { cortexNodeRevisions } from "../../cortex/db";
import { CortexRevisionOperation } from "../../cortex/revisions/enum";
import { customVoices } from "../text-to-speech/voices/db";
import { studioGenerations } from "./db";

const pg = new PGlite();
void mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

afterAll(async () => {
  mock.restore();
  await pg.close();
});

it("restores only the uniquely matched stored video, exactly once, with its split ledger total", async () => {
  await pg.exec(
    [
      providerGenerationAttempts,
      creditWallets,
      creditTransactions,
      studioGenerations,
      v1MediaJobs,
      chatThreads,
      deletedThreadNamespaces,
      cortexNodeRevisions,
      customVoices,
    ]
      .map(looseTable)
      .join("\n"),
  );
  // Its embedding column needs an extension this in-memory database lacks.
  await pg.exec(
    "CREATE TABLE cortex_nodes (content text, is_deleted boolean NOT NULL DEFAULT false)",
  );
  const ownerId = crypto.randomUUID();
  const walletId = crypto.randomUUID();
  const paidAt = new Date(Date.now() - 120_000);
  const finishedAt = new Date(paidAt.getTime() - 3_000);
  const fileAt = new Date(paidAt.getTime() - 1_000);
  const missingPaidAt = new Date(paidAt.getTime() + 4_000);
  const trashedFinishedAt = new Date(paidAt.getTime() + 6_000);
  const trashedPaidAt = new Date(paidAt.getTime() + 9_000);
  await pg.query("INSERT INTO credit_wallets (id, user_id) VALUES ($1, $2)", [
    walletId,
    ownerId,
  ]);
  await pg.query(
    `INSERT INTO provider_generation_attempts (id, generation_id, ended_at) VALUES
      (gen_random_uuid(), 'saved-video', $1), (gen_random_uuid(), 'missing-video', $2),
      (gen_random_uuid(), 'refused-video', $1), (gen_random_uuid(), 'trashed-video', $3)`,
    [finishedAt, new Date(paidAt.getTime() + 1_000), trashedFinishedAt],
  );
  await pg.query(
    `INSERT INTO credit_transactions (id, wallet_id, provider_job_id, model_id, feature, amount, created_at, metadata) VALUES
    (gen_random_uuid(), $1, 'saved-video', 'grok-imagine-video-1.5-lite', 'generate_video', -5, $2, '{}'),
    (gen_random_uuid(), $1, 'saved-video', 'grok-imagine-video-1.5-lite', 'generate_video', -3.4, $2, '{}'),
    (gen_random_uuid(), $1, 'missing-video', 'grok-imagine-video-1.5-lite', 'generate_video', -1, $3, '{}'),
    (gen_random_uuid(), $1, 'trashed-video', 'grok-imagine-video-1.5-lite', 'generate_video', -1, $4, '{}'),
    (gen_random_uuid(), $1, 'refused-video', 'grok-imagine-video-1.5-lite', 'generate_video', -31, $2, '{"reason":"provider refusal, billed by provider"}')`,
    [walletId, paidAt, missingPaidAt, trashedPaidAt],
  );

  const file = (uploadedAt: Date): FileMetadata => {
    const id = crypto.randomUUID();
    return {
      id,
      filename: `${id}.mp4`,
      originalFilename: `generated-video-${uploadedAt.getTime()}.mp4`,
      mimeType: "video/mp4",
      size: 100,
      uploadedAt,
      uploadedBy: ownerId,
      threadId: crypto.randomUUID(),
    };
  };
  const clip = file(fileAt);
  const foreign = { ...file(fileAt), uploadedBy: crypto.randomUUID() };
  const tombstoned = file(fileAt);
  const missing = file(new Date(paidAt.getTime() + 2_000));
  const trashed = file(new Date(paidAt.getTime() + 7_000));
  await pg.query(
    "INSERT INTO deleted_thread_namespaces (thread_id) VALUES ($1)",
    [tombstoned.threadId],
  );
  await drizzle(pg)
    .insert(cortexNodeRevisions)
    .values({
      userId: ownerId,
      path: "/documents/kept-video.md",
      beforeContent: buildStorageFilePath(trashed.threadId, trashed.filename),
      afterContent: "",
      operation: CortexRevisionOperation.DELETE,
    });
  const files = [clip, foreign, tombstoned, missing, trashed];
  const adapter = getStorageAdapter();
  spyOn(adapter, "listThreadIds").mockResolvedValue(
    files.map(({ threadId }) => threadId),
  );
  spyOn(adapter, "listFilesByThread").mockImplementation(async (id) =>
    files.filter(({ threadId }) => threadId === id),
  );
  spyOn(adapter, "getFileSize").mockImplementation(
    async (threadId) =>
      files.find((stored) => stored.threadId === threadId && stored !== missing)
        ?.size ?? null,
  );

  const { recoverStandaloneVideos } = await import("./recover-videos");
  const logger = createEndpointLogger(false, defaultLocale);
  await recoverStandaloneVideos(logger);
  await recoverStandaloneVideos(logger);

  expect(
    (
      await pg.query(
        "SELECT id, user_id, credits, kind, status FROM studio_generations",
      )
    ).rows,
  ).toEqual([
    {
      id: clip.id,
      user_id: ownerId,
      credits: 8.4,
      kind: "video",
      status: "completed",
    },
  ]);
});
