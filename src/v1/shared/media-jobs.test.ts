import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { beatRunOwners } from "next-vibe/core/run-liveness";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { expect, it } from "vitest";

import { v1MediaJobs, type V1MediaJob } from "../db";
import { scopedTranslation } from "../i18n";
import { V1_MEDIA_JOB_STALE_MS } from "./constants";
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
