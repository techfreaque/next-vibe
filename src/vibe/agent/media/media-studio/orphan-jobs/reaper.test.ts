/**
 * Studio orphan reaper: integration tests (real DB, injected provider fetch).
 * Every seeded row belongs to a disposable user; provider answers are keyed
 * by job id so the test does not depend on route order.
 */

import "server-only";

import { eq, inArray } from "drizzle-orm";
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
import {
  STUDIO_ORPHAN_PROVIDER_RUNNING_CAP_MINUTES,
  STUDIO_ORPHAN_THRESHOLD_MINUTES,
} from "./constants";
import { StudioOrphanReaperRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const stamp = Date.now();
const job = (name: string): string => `orphan-${name}-${stamp}`;

const submitUntilAccepted = `
  import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
  import { defaultLocale } from "next-vibe/core/i18n/core/config";
  import { createEndpointLogger } from "next-vibe/logger/server";
  import { MediaStudioRepository } from "next-vibe/agent/media/media-studio/repository";
  import { ApiProvider } from "next-vibe/agent/models/models";

  const [userId, leadId, model, providerJobId] = process.argv.slice(1);
  await MediaStudioRepository.run({
    save: true,
    user: { isPublic: false, id: userId, leadId, roles: [] },
    kind: "video",
    model,
    title: "restart fixture",
    settings: {},
    locale: defaultLocale,
    logger: createEndpointLogger(false, defaultLocale),
    toolExecutionContext: { ...rootlessToolExecutionContext(), requestId: providerJobId },
    generate: async ({ progress, recordProviderJobId }) => {
      await progress?.("running");
      await recordProviderJobId?.(providerJobId, ApiProvider.MODELSLAB);
      process.exit(0);
    },
  });
`;

/** Venice answers by queue_id, AI/ML API by generation_id. */
const providerFetch = Object.assign(
  async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = String(input);
    const body = typeof init?.body === "string" ? init.body : "";
    const has = (name: string): boolean =>
      url.includes(job(name)) || body.includes(job(name));
    if (has("ready") || has("next-ready")) {
      return new Response(new Uint8Array(32).fill(2), {
        status: 200,
        headers: { "content-type": "video/mp4" },
      });
    }
    if (has("running") || has("old-running")) {
      return Response.json({ status: "PROCESSING" });
    }
    if (has("provider-failed")) {
      return Response.json(
        { error: "Generation failed", credits_refunded: false },
        { status: 400 },
      );
    }
    if (has("provider-expired")) {
      return Response.json(
        { error: "Media expired or deleted" },
        { status: 404 },
      );
    }
    return Response.json(
      { error: { message: "Inference not found" } },
      { status: 404 },
    );
  },
  { preconnect: fetch.preconnect },
);

let owner: TestUser;
const ids: Record<string, string> = {};
const storedFiles: string[] = [];

async function seed(
  name: string,
  values: {
    model: string;
    ageMinutes: number;
    providerJobId: string | null;
    status?: "running" | "saving" | "queued";
    heartbeatAt?: Date;
  },
): Promise<void> {
  const [row] = await db
    .insert(studioGenerations)
    .values({
      userId: owner.user.id,
      kind: "video",
      model: values.model,
      title: `orphan ${name}`,
      status: values.status ?? "running",
      heartbeatAt: values.heartbeatAt,
      providerJobId: values.providerJobId,
      createdAt: new Date(Date.now() - values.ageMinutes * 60_000),
    })
    .returning({ id: studioGenerations.id });
  if (!row) {
    throw new Error("seed failed");
  }
  ids[name] = row.id;
}

async function rowOf(name: string): Promise<{
  status: string;
  credits: number | null;
  url: string | null;
}> {
  const [row] = await db
    .select({
      status: studioGenerations.status,
      credits: studioGenerations.credits,
      url: studioGenerations.url,
    })
    .from(studioGenerations)
    .where(eq(studioGenerations.id, ids[name] ?? ""));
  if (!row) {
    throw new Error(`row ${name} missing`);
  }
  return row;
}

describe("StudioOrphanReaperRepository.reap", () => {
  beforeAll(async () => {
    const o = await createTestUser(`orphan-owner-${stamp}@example.com`);
    if (!o.success) {
      throw new Error("seed failed");
    }
    owner = o.data;
    const old = STUDIO_ORPHAN_THRESHOLD_MINUTES + 60;
    const venice = VideoGenModelId.WAN_3_0_UNCENSORED;
    await seed("ready", {
      model: venice,
      ageMinutes: old,
      providerJobId: job("ready"),
    });
    await seed("running", {
      model: venice,
      ageMinutes: old,
      providerJobId: job("running"),
    });
    await seed("old-running", {
      model: venice,
      ageMinutes: STUDIO_ORPHAN_PROVIDER_RUNNING_CAP_MINUTES + 10,
      providerJobId: job("old-running"),
    });
    await seed("unknown", {
      model: VideoGenModelId.SEEDANCE_2_5_FLASH_UNCENSORED,
      ageMinutes: old,
      providerJobId: job("unknown"),
    });
    await seed("provider-failed", {
      model: venice,
      ageMinutes: old,
      providerJobId: job("provider-failed"),
    });
    await seed("provider-expired", {
      model: venice,
      ageMinutes: old,
      providerJobId: job("provider-expired"),
    });
    await seed("no-job", {
      model: venice,
      ageMinutes: old,
      providerJobId: null,
      status: "saving",
    });
    await seed("still-owned", {
      model: venice,
      ageMinutes: old,
      providerJobId: null,
      heartbeatAt: new Date(),
    });
    await seed("young", {
      model: venice,
      ageMinutes: 20,
      providerJobId: job("young"),
    });
  });

  afterAll(async () => {
    for (const fileId of storedFiles) {
      await getStorageAdapter()
        .deleteFile(fileId)
        .catch(() => undefined);
    }
    await db
      .delete(studioGenerations)
      .where(inArray(studioGenerations.id, Object.values(ids)));
    await deleteTestUser(owner.user.id);
  });

  it("dry run lists the orphans and changes nothing", async () => {
    const result = await StudioOrphanReaperRepository.reap({
      data: {
        thresholdMinutes: STUDIO_ORPHAN_THRESHOLD_MINUTES,
        providerRunningCapMinutes: STUDIO_ORPHAN_PROVIDER_RUNNING_CAP_MINUTES,
        batchSize: 200,
        dryRun: true,
      },
      logger,
      locale: defaultLocale,
      fetchImpl: providerFetch,
    });
    expect(result.success).toBe(true);
    if (result.success) {
      for (const name of ["ready", "running", "unknown", "no-job"]) {
        expect(result.data.generationIds).toContain(ids[name]);
      }
      expect(result.data.generationIds).not.toContain(ids.young);
      expect(result.data.generationIds).not.toContain(ids["still-owned"]);
    }
    expect((await rowOf("unknown")).status).toBe("running");
  });

  it("recovers finished jobs free and keeps polling videos without terminal evidence", async () => {
    const result = await StudioOrphanReaperRepository.reap({
      data: {
        thresholdMinutes: STUDIO_ORPHAN_THRESHOLD_MINUTES,
        providerRunningCapMinutes: STUDIO_ORPHAN_PROVIDER_RUNNING_CAP_MINUTES,
        batchSize: 200,
        dryRun: false,
      },
      logger,
      locale: defaultLocale,
      fetchImpl: providerFetch,
    });
    expect(result.success).toBe(true);

    const ready = await rowOf("ready");
    expect(ready.status).toBe("completed");
    expect(ready.credits).toBe(0);
    expect(ready.url).toBeTruthy();
    const fileId = ready.url?.split("/").pop()?.split(".")[0];
    if (fileId) {
      storedFiles.push(fileId);
    }

    expect((await rowOf("running")).status).toBe("running");
    expect((await rowOf("old-running")).status).toBe("running");
    expect((await rowOf("unknown")).status).toBe("running");
    expect((await rowOf("unknown")).credits).toBeNull();
    expect((await rowOf("provider-failed")).status).toBe("failed");
    expect(await rowOf("provider-expired")).toEqual({
      status: "failed",
      credits: null,
      url: null,
    });
    expect((await rowOf("no-job")).status).toBe("failed");
    expect((await rowOf("young")).status).toBe("running");
    expect((await rowOf("still-owned")).status).toBe("running");
  });

  it("polls a previously unchecked candidate ahead of old waiting jobs", async () => {
    await seed("next-ready", {
      model: VideoGenModelId.WAN_3_0_UNCENSORED,
      ageMinutes: STUDIO_ORPHAN_THRESHOLD_MINUTES + 1,
      providerJobId: job("next-ready"),
    });
    const result = await StudioOrphanReaperRepository.reap({
      data: {
        thresholdMinutes: STUDIO_ORPHAN_THRESHOLD_MINUTES,
        providerRunningCapMinutes: STUDIO_ORPHAN_PROVIDER_RUNNING_CAP_MINUTES,
        batchSize: 1,
        dryRun: false,
      },
      logger,
      locale: defaultLocale,
      fetchImpl: providerFetch,
    });
    expect(result.success && result.data.recovered).toBe(1);
    const next = await rowOf("next-ready");
    const fileId = next.url?.split("/").pop()?.split(".")[0];
    if (fileId) {
      storedFiles.push(fileId);
    }
    expect(next.status).toBe("completed");
  });

  it("recovers a ModelsLab submission after its Studio process exits", async () => {
    const providerJobId = job("process-restart");
    const origin = Bun.spawn(
      [
        process.execPath,
        "--no-env-file",
        "--preload",
        "./src/vibe/agent/ai-stream/testing/setup-tests.ts",
        "-e",
        submitUntilAccepted,
        owner.user.id,
        owner.user.leadId,
        VideoGenModelId.HAILUO_2_3_FAST_I2V,
        providerJobId,
      ],
      { stdout: "inherit", stderr: "inherit" },
    );
    try {
      expect(await origin.exited).toBe(0);
    } finally {
      if (origin.exitCode === null) {
        origin.kill();
      }
    }

    const [accepted] = await db
      .select()
      .from(studioGenerations)
      .where(eq(studioGenerations.clientRequestId, providerJobId));
    expect(accepted?.providerJobId).toBe(providerJobId);
    expect(accepted?.status).toBe("running");
    if (!accepted) {
      return;
    }
    ids["process-restart"] = accepted.id;
    const fileUrl = "https://cdn.example.test/recovered.mp4";
    const retrieve = async (
      input: RequestInfo | URL,
      init?: RequestInit,
    ): Promise<Response> => {
      if (String(input).endsWith(`/video-fusion/fetch/${providerJobId}`)) {
        return Response.json({ status: "success", output: [fileUrl] });
      }
      if (String(input) === fileUrl) {
        return new Response(new Uint8Array(32).fill(2), {
          headers: { "content-type": "video/mp4" },
        });
      }
      return providerFetch(input, init);
    };
    const result = await StudioOrphanReaperRepository.reap({
      data: {
        thresholdMinutes: STUDIO_ORPHAN_THRESHOLD_MINUTES,
        providerRunningCapMinutes: STUDIO_ORPHAN_PROVIDER_RUNNING_CAP_MINUTES,
        batchSize: 200,
        dryRun: false,
      },
      now: new Date(Date.now() + (STUDIO_ORPHAN_THRESHOLD_MINUTES + 1) * 60_000),
      logger,
      locale: defaultLocale,
      fetchImpl: Object.assign(retrieve, { preconnect: fetch.preconnect }),
    });
    const recovered = await rowOf("process-restart");
    const fileId = recovered.url?.split("/").pop()?.split(".")[0];
    if (fileId) {
      storedFiles.push(fileId);
    }
    expect(result.success && result.data.generationIds).toContain(accepted.id);
    expect(recovered).toMatchObject({ status: "completed", credits: 0 });
    expect(recovered.url).toBeTruthy();
  });
});
