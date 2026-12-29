/**
 * recover-media-job: integration tests (real DB, injected provider fetch).
 */

import "server-only";

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { getStorageAdapter } from "../../../chat/storage";
import { VideoGenModelId } from "../../video-generation/models";
import { studioGenerations } from "../db";
import { scopedTranslation } from "./i18n";
import { RecoverMediaJobRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const stamp = Date.now();

function fetchReturning(responses: Response[]): typeof globalThis.fetch {
  const queue = [...responses];
  const handler = async (): Promise<Response> =>
    queue.shift() ?? new Response("{}", { status: 500 });
  return Object.assign(handler, { preconnect: fetch.preconnect });
}

const video = (): Response =>
  new Response(new Uint8Array(16).fill(1), {
    status: 200,
    headers: { "content-type": "video/mp4" },
  });

let owner: TestUser;
let admin: TestUser;
const storedFiles: string[] = [];

async function seed(status: "failed" | "completed"): Promise<string> {
  const [row] = await db
    .insert(studioGenerations)
    .values({
      userId: owner.user.id,
      kind: "video",
      model: VideoGenModelId.WAN_3_0_UNCENSORED,
      title: "recover test",
      status,
      providerJobId: `queue-${stamp}`,
    })
    .returning({ id: studioGenerations.id });
  if (!row) {
    throw new Error("seed failed");
  }
  return row.id;
}

describe("RecoverMediaJobRepository.recover", () => {
  beforeAll(async () => {
    const o = await createTestUser(`recover-owner-${stamp}@example.com`);
    const a = await createTestUser(`recover-admin-${stamp}@example.com`);
    if (!o.success || !a.success) {
      throw new Error("seed failed");
    }
    owner = o.data;
    admin = a.data;
  });

  afterAll(async () => {
    for (const fileId of storedFiles) {
      await getStorageAdapter()
        .deleteFile(fileId)
        .catch(() => undefined);
    }
    await deleteTestUser(owner.user.id);
    await deleteTestUser(admin.user.id);
  });

  it("stores a finished job, completes the row free and records the admin", async () => {
    const id = await seed("failed");
    const result = await RecoverMediaJobRepository.recover({
      data: { generationId: id },
      user: admin.user,
      logger,
      t,
      // retrieve (kept), then the release call after storage
      fetchImpl: fetchReturning([video(), video()]),
    });
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.recovered).toBe(true);
    expect(result.data.bytes).toBe(16);
    expect(result.data.attempts.at(-1)?.state).toBe("ready");
    const [row] = await db
      .select({
        status: studioGenerations.status,
        url: studioGenerations.url,
        credits: studioGenerations.credits,
        recoveredAt: studioGenerations.recoveredAt,
        recoveredBy: studioGenerations.recoveredBy,
      })
      .from(studioGenerations)
      .where(eq(studioGenerations.id, id));
    expect(row?.status).toBe("completed");
    expect(row?.url).toBe(result.data.url);
    expect(row?.credits).toBe(0);
    expect(row?.recoveredAt).toBeInstanceOf(Date);
    expect(row?.recoveredBy).toBe(admin.user.id);
    const fileId = result.data.url?.split("/").pop()?.split(".")[0];
    if (fileId) {
      storedFiles.push(fileId);
    }
  });

  it("leaves the row untouched while every provider route says no", async () => {
    const id = await seed("failed");
    const result = await RecoverMediaJobRepository.recover({
      data: { generationId: id },
      user: admin.user,
      logger,
      t,
      fetchImpl: fetchReturning([]),
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.recovered).toBe(false);
      expect(result.data.attempts.length).toBeGreaterThan(0);
    }
    const [row] = await db
      .select({ status: studioGenerations.status })
      .from(studioGenerations)
      .where(eq(studioGenerations.id, id));
    expect(row?.status).toBe("failed");
  });

  it("only the recovery that delivers the file releases the provider copy", async () => {
    const id = await seed("failed");
    const bothPolling = Promise.withResolvers<void>();
    let polls = 0;
    let releases = 0;
    const recover = () => {
      let firstRequest = true;
      const request = async (): Promise<Response> => {
        if (firstRequest) {
          firstRequest = false;
          if (++polls === 2) {
            bothPolling.resolve();
          }
          await bothPolling.promise;
        } else {
          releases++;
        }
        return video();
      };
      return RecoverMediaJobRepository.recover({
        data: { generationId: id },
        user: admin.user,
        logger,
        t,
        fetchImpl: Object.assign(request, { preconnect: fetch.preconnect }),
      });
    };
    const results = await Promise.all([recover(), recover()]);
    const deliveredUrls = results.flatMap((result) =>
      result.success && result.data.url ? [result.data.url] : [],
    );
    for (const url of deliveredUrls) {
      const fileId = url.split("/").pop()?.split(".")[0];
      if (fileId) {
        storedFiles.push(fileId);
      }
    }
    expect(results.every((result) => result.success)).toBe(true);
    expect(deliveredUrls).toHaveLength(1);
    expect(releases).toBe(1);
  });

  it("refuses a completed generation", async () => {
    const id = await seed("completed");
    const result = await RecoverMediaJobRepository.recover({
      data: { generationId: id },
      user: admin.user,
      logger,
      t,
      fetchImpl: fetchReturning([]),
    });
    expect(result.success).toBe(false);
  });
});
