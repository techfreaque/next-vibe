import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { expect, it } from "vitest";

import { scopedTranslation as studioTranslation } from "next-vibe/agent/media/media-studio/i18n";
import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";

import { createE2EFreeGuest } from "../../ai-stream/testing/e2e-credit-user";
import { db } from "next-vibe/database";
import { eq, sql } from "drizzle-orm";

import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { withPendingVideoJob } from "../video-generation/providers/pending-job";
import { studioGenerations } from "./db";
import {
  decodeHistoryCursor,
  recentStudioHistory,
  studioHistoryPage,
} from "./history";
import { MediaStudioRepository } from "./repository";

it("persists async progress for its owner and keeps other visitors and kinds isolated", async () => {
  const guest = await createE2EFreeGuest("studio-history");
  const other = await createE2EFreeGuest("studio-history-other");
  const publicUser = (leadId: string): JwtPayloadType => ({
    isPublic: true,
    leadId,
    roles: [UserPermissionRole.PUBLIC],
  });
  const user = publicUser(guest.leadId);
  try {
    const result = await MediaStudioRepository.run({
      save: true,
      user,
      kind: "video",
      model: "test",
      title: "Blue boat",
      settings: { prompt: "Blue boat" },
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      toolExecutionContext: rootlessToolExecutionContext(),
      generate: async ({ progress }) => {
        // Nothing is listed before the run passes its checks.
        expect(await recentStudioHistory(user, "video")).toEqual([]);
        await progress?.("running");
        // A provider can still be active after the old history-only age limit.
        await db
          .update(studioGenerations)
          .set({ createdAt: new Date(Date.now() - 50 * 60_000) })
          .where(eq(studioGenerations.leadId, guest.leadId));
        for (const status of ["running", "saving"] as const) {
          await progress?.(status);
          expect((await recentStudioHistory(user, "video"))[0]?.status).toBe(
            status,
          );
        }
        return success({
          videoUrl: "/test/boat.mp4",
          creditCost: 2.6,
          modelUsed: "grok-imagine-video-1.5-lite",
        });
      },
    });
    expect(result.success).toBe(true);
    expect(await recentStudioHistory(user)).toMatchObject([
      {
        title: "Blue boat",
        settings: { prompt: "Blue boat" },
        status: "completed",
        url: "/test/boat.mp4",
        credits: 2.6,
      },
    ]);
    const page = await studioHistoryPage(user, { page: 1, limit: 12 });
    expect(page.totalCount).toBe(1);
    expect(page.items[0]).toMatchObject({
      source: "studio",
      model: "grok-imagine-video-1.5-lite",
      settings: { prompt: "Blue boat" },
      threadId: null,
    });
    expect(
      (await studioHistoryPage(user, { page: 2, limit: 12 })).items,
    ).toEqual([]);
    expect(await recentStudioHistory(user, "image")).toEqual([]);
    expect(await recentStudioHistory(publicUser(other.leadId))).toEqual([]);
  } finally {
    await guest.remove();
    await other.remove();
  }
});

it.each([
  ErrorResponseTypes.PAYMENT_REQUIRED,
  ErrorResponseTypes.CONFLICT,
])("leaves no history card for a preflight refusal (%s)", async (errorType) => {
  const { t } = creditsScopedTranslation.scopedT(defaultLocale);
  const guest = await createE2EFreeGuest("studio-history-refused");
  const user: JwtPayloadType = {
    isPublic: true,
    leadId: guest.leadId,
    roles: [UserPermissionRole.PUBLIC],
  };
  try {
    const result = await MediaStudioRepository.run({
      save: true,
      user,
      kind: "image",
      model: "test",
      title: "Too expensive",
      settings: { prompt: "Too expensive" },
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      toolExecutionContext: rootlessToolExecutionContext(),
      generate: async () =>
        fail({
          message: t("errors.insufficientCredits", { cost: 1000 }),
          errorType,
        }),
    });
    expect(result.success).toBe(false);
    expect(await recentStudioHistory(user)).toEqual([]);
  } finally {
    await guest.remove();
  }
});

it("keeps an accepted provider video in Studio when foreground polling ends", async () => {
  const { t } = studioTranslation.scopedT(defaultLocale);
  const guest = await createE2EFreeGuest("studio-video-recovery");
  const user: JwtPayloadType = {
    isPublic: true,
    leadId: guest.leadId,
    roles: [UserPermissionRole.PUBLIC],
  };
  try {
    const result = await MediaStudioRepository.run({
      save: true,
      user,
      kind: "video",
      model: "test",
      title: "Continuing video",
      settings: { prompt: "Continuing video" },
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      toolExecutionContext: rootlessToolExecutionContext(),
      generate: async ({ progress, recordProviderJobId }) => {
        await progress?.("running");
        recordProviderJobId?.("provider-receipt-original");
        return withPendingVideoJob(
          fail({
            message: t("failed"),
            errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
          }),
          "provider-receipt-to-poll",
        );
      },
    });
    expect(result).toMatchObject({
      success: false,
      message: t("videoStillProcessing"),
    });
    expect(await recentStudioHistory(user, "video")).toMatchObject([
      { status: "running", credits: null, url: null },
    ]);
    const [row] = await db
      .select({ providerJobId: studioGenerations.providerJobId })
      .from(studioGenerations)
      .where(eq(studioGenerations.leadId, guest.leadId));
    expect(row?.providerJobId).toBe("provider-receipt-to-poll");
  } finally {
    await guest.remove();
  }
});

it("counts the completed chat video once when execute-tool defers its result", async () => {
  const guest = await createE2EFreeGuest("studio-history-video-tool");
  const user: JwtPayloadType = {
    isPublic: true,
    leadId: guest.leadId,
    roles: [UserPermissionRole.PUBLIC],
  };
  try {
    const threadId = crypto.randomUUID();
    await db.insert(chatThreads).values({
      id: threadId,
      title: "Mountain trail",
      leadId: guest.leadId,
      rootFolderId: DefaultFolderId.PRIVATE,
    });
    const toolCall = {
      toolCallId: "video-tool-call",
      toolName: "execute-tool",
      args: {
        toolName: "generate_video",
        input: { prompt: "Mountain trail", duration: 10 },
      },
    };
    await db.insert(chatMessages).values([
      {
        threadId,
        role: ChatMessageRole.TOOL,
        metadata: {
          toolCall: {
            ...toolCall,
            result: { result: { jobId: "pending-video" } },
          },
        },
      },
      {
        threadId,
        role: ChatMessageRole.TOOL,
        metadata: {
          toolCall: {
            ...toolCall,
            result: {
              videoUrl: "https://example.com/trail.mp4",
              creditCost: 12.3,
            },
          },
        },
      },
    ]);
    const page = await studioHistoryPage(user, {
      kind: "video",
      page: 1,
      limit: 12,
    });
    expect(page.totalCount).toBe(1);
    expect(page.items).toMatchObject([
      {
        source: "chat",
        kind: "video",
        title: "Mountain trail",
        url: "https://example.com/trail.mp4",
        credits: 12.3,
        settings: { prompt: "Mountain trail", duration: 10 },
      },
    ]);
  } finally {
    await guest.remove();
  }
});

it("lists chat speech and images the model made through execute-tool", async () => {
  // Prod 12-09: chat TTS clips and most chat images run through execute-tool,
  // which stores the real tool in args and its output under result.result.
  const guest = await createE2EFreeGuest("studio-history-wrapped");
  const user: JwtPayloadType = {
    isPublic: true,
    leadId: guest.leadId,
    roles: [UserPermissionRole.PUBLIC],
  };
  try {
    const threadId = crypto.randomUUID();
    await db.insert(chatThreads).values({
      id: threadId,
      title: "Voice notes",
      leadId: guest.leadId,
      rootFolderId: DefaultFolderId.PRIVATE,
    });
    const wrapped = (
      toolCallId: string,
      toolName: string,
      input: { [key: string]: string },
      result: { [key: string]: string | number | boolean },
    ): typeof chatMessages.$inferInsert => ({
      threadId,
      role: ChatMessageRole.TOOL,
      metadata: {
        toolCall: {
          toolCallId,
          toolName: "execute-tool",
          args: { toolName, input },
          result: { result },
        },
      },
    });
    await db.insert(chatMessages).values([
      wrapped(
        "speech",
        "text-to-speech",
        { text: "Good morning", voiceId: "elevenlabs-river" },
        { audioUrl: "https://example.com/good-morning.mp3", creditCost: 1.4 },
      ),
      wrapped(
        "image",
        "generate_image",
        { prompt: "Red kite", model: "z-image-base" },
        { imageUrl: "https://example.com/red-kite.png", creditCost: 0.7 },
      ),
      // Neither a dispatch acknowledgment nor a deleted clip is a result.
      wrapped("ack", "text-to-speech", { text: "Later" }, { taskId: "t-1" }),
      wrapped(
        "deleted",
        "text-to-speech",
        { text: "Gone" },
        { mediaDeleted: true },
      ),
    ]);
    const speech = await studioHistoryPage(user, {
      kind: "speech",
      page: 1,
      limit: 12,
    });
    expect(speech.totalCount).toBe(1);
    expect(speech.items).toMatchObject([
      {
        source: "chat",
        kind: "speech",
        title: "Good morning",
        url: "https://example.com/good-morning.mp3",
        credits: 1.4,
        model: "elevenlabs-river",
        threadId,
      },
    ]);
    const all = await studioHistoryPage(user, { page: 1, limit: 12 });
    expect(all.totalCount).toBe(2);
    expect(all.items.map((item) => item.kind).toSorted()).toEqual([
      "image",
      "speech",
    ]);
  } finally {
    await guest.remove();
  }
});

it("walks the whole history with load-more cursors, also inside one millisecond", async () => {
  const guest = await createE2EFreeGuest("studio-history-cursor");
  const user: JwtPayloadType = {
    isPublic: true,
    leadId: guest.leadId,
    roles: [UserPermissionRole.PUBLIC],
  };
  try {
    // 25 rows, a second apart, plus 5 sharing one millisecond (different
    // microseconds): the cursor only carries milliseconds.
    await db.insert(studioGenerations).values(
      Array.from({ length: 25 }, (_, i) => ({
        leadId: guest.leadId,
        kind: "image" as const,
        model: "test",
        title: `Row ${i}`,
        status: "completed" as const,
        url: `/test/${i}.png`,
        createdAt: new Date(Date.UTC(2026, 0, 1, 12, 0, i)),
      })),
    );
    for (let i = 0; i < 5; i++) {
      await db.insert(studioGenerations).values({
        leadId: guest.leadId,
        kind: "image",
        model: "test",
        title: `Same ms ${i}`,
        status: "completed",
        url: `/test/ms-${i}.png`,
        createdAt: sql`'2026-01-01 11:00:00.123'::timestamp + ${`${i * 100} microseconds`}::interval`,
      });
    }
    const offsetPage = await studioHistoryPage(user, { page: 1, limit: 30 });
    expect(offsetPage.items).toHaveLength(30);
    expect(offsetPage.nextCursor).toBeNull();

    const seen: string[] = [];
    let cursor: string | undefined;
    for (let round = 0; round < 10; round++) {
      const page = await studioHistoryPage(user, {
        kind: "image",
        page: 1,
        limit: 7,
        cursor,
      });
      seen.push(...page.items.map((item) => item.id));
      expect(page.totalCount).toBe(30);
      if (!page.nextCursor) {
        break;
      }
      expect(decodeHistoryCursor(page.nextCursor)).toBeDefined();
      cursor = page.nextCursor;
    }
    expect(seen).toEqual(offsetPage.items.map((item) => item.id));
    expect(new Set(seen).size).toBe(30);
    expect(decodeHistoryCursor("not-a-cursor")).toBeUndefined();
  } finally {
    await guest.remove();
  }
});

it("finds the Studio run a browser call started by its request id, for its owner only", async () => {
  const guest = await createE2EFreeGuest("studio-history-request");
  const other = await createE2EFreeGuest("studio-history-request-other");
  const asGuest = (leadId: string): JwtPayloadType => ({
    isPublic: true,
    leadId,
    roles: [UserPermissionRole.PUBLIC],
  });
  const user = asGuest(guest.leadId);
  const requestId = crypto.randomUUID();
  try {
    await MediaStudioRepository.run({
      save: true,
      user,
      kind: "video",
      model: "test",
      title: "Lost response",
      settings: { prompt: "Lost response" },
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      toolExecutionContext: {
        ...rootlessToolExecutionContext(),
        requestId,
      },
      generate: async ({ progress }) => {
        await progress?.("running");
        // While the run goes on (the phone lost the POST), the row is found.
        const running = await studioHistoryPage(user, {
          page: 1,
          limit: 1,
          requestId,
        });
        expect(running.items.map((item) => item.status)).toEqual(["running"]);
        return success({ videoUrl: "/test/lost.mp4", creditCost: 1 });
      },
    });
    await MediaStudioRepository.run({
      save: true,
      user,
      kind: "video",
      model: "test",
      title: "Other call",
      settings: { prompt: "Other call" },
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      toolExecutionContext: {
        ...rootlessToolExecutionContext(),
        requestId: crypto.randomUUID(),
      },
      generate: async () => success({ videoUrl: "/test/other.mp4" }),
    });
    const found = await studioHistoryPage(user, {
      page: 1,
      limit: 1,
      requestId,
    });
    expect(found.items).toHaveLength(1);
    expect(found.items[0]).toMatchObject({
      title: "Lost response",
      status: "completed",
      url: "/test/lost.mp4",
    });
    expect(
      (
        await studioHistoryPage(asGuest(other.leadId), {
          page: 1,
          limit: 1,
          requestId,
        })
      ).items,
    ).toEqual([]);
    expect(
      (
        await studioHistoryPage(user, {
          page: 1,
          limit: 1,
          requestId: crypto.randomUUID(),
        })
      ).items,
    ).toEqual([]);
  } finally {
    await guest.remove();
    await other.remove();
  }
});
