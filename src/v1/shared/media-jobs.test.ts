import { eq } from "drizzle-orm";
import { getStorageAdapter } from "next-vibe/agent/chat/storage";
import { currentMediaCall } from "next-vibe/agent/media/shared/media-call-scope";
import { VideoGenModelId } from "next-vibe/agent/media/video-generation/models";
import { ApiProvider } from "next-vibe/agent/models/models";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { beatRunOwners } from "next-vibe/core/run-liveness";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import * as processDrain from "next-vibe/platforms/web/drain";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { expect, it, vi } from "vitest";

import { creditTransactions } from "@/credits/db";

import { v1MediaJobs, type V1MediaJob } from "../db";
import { scopedTranslation } from "../i18n";
import { V1_MEDIA_JOB_STALE_MS } from "./constants";
import { V1MediaRecoveryRepository } from "./media-job-recovery";
import {
  createMediaJob,
  findMediaJob,
  newMediaJobId,
  startMediaJob,
} from "./media-jobs";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

async function waitForJob(
  id: string,
  predicate: (row: V1MediaJob) => boolean,
): Promise<V1MediaJob | undefined> {
  const givenUpAt = Date.now() + 5000;
  do {
    const [row] = await db
      .select()
      .from(v1MediaJobs)
      .where(eq(v1MediaJobs.id, id));
    if (row && predicate(row)) {
      return row;
    }
    await Bun.sleep(20);
  } while (Date.now() < givenUpAt);
  return undefined;
}

it.each(["video", "music"] as const)(
  "a quiet /v1 %s job renews its claim and remains pollable",
  async (kind) => {
    const owner = await createTestUser(
      `media-heartbeat-${crypto.randomUUID()}@example.com`,
    );
    expect(owner.success).toBe(true);
    if (!owner.success) {
      return;
    }
    const id = newMediaJobId(kind);
    const userId = owner.data.user.id;
    const generatorStarted = Promise.withResolvers<void>();
    const generatorReleased = Promise.withResolvers<void>();
    let started = false;
    try {
      const job = await createMediaJob({
        id,
        userId,
        kind,
        model: "fixture-model",
        prompt: "slow local generator",
        createdAt: new Date(Date.now() - V1_MEDIA_JOB_STALE_MS - 60_000),
        params: { seconds: 1, size: null, aspectRatio: null, resolution: null },
      });
      expect(job).not.toBeNull();
      if (!job) {
        return;
      }

      startMediaJob(
        job,
        async () => {
          generatorStarted.resolve();
          await generatorReleased.promise;
          return success({
            url: "/fixture",
            creditCost: 0,
            durationSeconds: 1,
          });
        },
        logger,
      );
      started = true;
      await generatorStarted.promise;
      const renewedAt = new Date(Date.now() + 1000);
      beatRunOwners(renewedAt);
      expect(
        await waitForJob(
          id,
          (row) => row.heartbeatAt?.getTime() === renewedAt.getTime(),
        ),
      ).toBeDefined();
      expect((await findMediaJob(id, kind, userId, t))?.status).toBe(
        "in_progress",
      );
    } finally {
      generatorReleased.resolve();
      try {
        if (started) {
          expect(
            await waitForJob(id, (row) => row.status === "completed"),
          ).toBeDefined();
        }
      } finally {
        await deleteTestUser(userId);
      }
    }
  },
);

it("keeps an accepted /v1 video with a healthy owner and delivers it once after drain", async () => {
  const account = await createTestUser(`media-api-recovery-${crypto.randomUUID()}@example.com`);
  expect(account.success).toBe(true);
  if (!account.success) {
    return;
  }
  const { user } = account.data;
  const namespace = crypto.randomUUID();
  const id = newMediaJobId("video");
  const providerJobId = crypto.randomUUID();
  const model = VideoGenModelId.HAILUO_2_3_FAST_I2V;
  const generated = vi.spyOn(globalThis, "fetch").mockImplementation(async (resource) => {
    const url = String(resource);
    if (url === "https://example.com/v1-recovery.mp4") {
      return new Response("mock video contents", {
        headers: { "content-type": "video/mp4" },
      });
    }
    if (url.includes(providerJobId)) {
      return Response.json({ status: "success", output: ["https://example.com/v1-recovery.mp4"] });
    }
    return new Response(null, { status: 404 });
  });
  const adapter = getStorageAdapter();
  const leaving = vi.spyOn(processDrain, "isProcessLeaving").mockReturnValue(false);
  const drain = Promise.withResolvers<void>();
  let livePoll = false;
  try {
    const job = await createMediaJob({
      id,
      userId: user.id,
      kind: "video",
      model,
      prompt: "Provider receipt fixture",
      params: { seconds: 6, size: null, aspectRatio: null, resolution: null },
    });
    expect(job).not.toBeNull();
    if (!job) {
      return;
    }
    startMediaJob(job, async (accepted) => {
      currentMediaCall()?.quoted({ credits: 1, modelId: model });
      await accepted?.(providerJobId, ApiProvider.MODELSLAB);
      await currentMediaCall()?.betweenPolls();
      livePoll = true;
      await drain.promise;
      await currentMediaCall()?.betweenPolls();
      return success({ url: "/wrong-process", creditCost: 1, durationSeconds: undefined });
    }, logger, { storageNamespace: namespace, locale: defaultLocale });
    const healthy = await waitForJob(id, (row) => livePoll && row.receipt !== null);
    expect(healthy?.heartbeatAt).toBeInstanceOf(Date);
    expect(await V1MediaRecoveryRepository.poll(id, logger)).toBeUndefined();
    expect(generated).not.toHaveBeenCalled();

    leaving.mockReturnValue(true);
    drain.resolve();
    expect(await waitForJob(id, (row) => row.heartbeatAt === null)).toBeDefined();
    leaving.mockReturnValue(false);
    const [first, second] = await Promise.all([
      V1MediaRecoveryRepository.poll(id, logger),
      V1MediaRecoveryRepository.poll(id, logger),
    ]);
    const recovered = first ?? second;
    expect(first && second).toBeUndefined();
    expect(recovered?.status).toBe("completed");
    expect(recovered?.resultUrl).toContain(namespace);
    expect(recovered?.providerJobId).toBe(providerJobId);
    expect(await V1MediaRecoveryRepository.poll(id, logger)).toBeUndefined();
    const charges = await db.select({ id: creditTransactions.id })
      .from(creditTransactions)
      .where(eq(creditTransactions.providerJobId, providerJobId));
    expect(charges).toHaveLength(1);
  } finally {
    drain.resolve();
    leaving.mockRestore();
    generated.mockRestore();
    for (const file of await adapter.listFilesByThread(namespace)) {
      await adapter.deleteFile(file.id, namespace);
    }
    await deleteTestUser(user.id);
  }
}, 15_000);
