/**
 * media-owner-files / media-link: integration tests (real DB and storage).
 * - an incognito file with no record is found by account, lead, email and
 *   charge, with model and credits taken from the charge; uploads stay out,
 * - no prompt, file name or link in the list,
 * - a link opens only that file, for 7 days, and leaves one audit row,
 * - another owner's file and shared browsers are refused, without a row,
 * - only admins get in.
 */

import "server-only";

import { randomUUID } from "node:crypto";

import { eq, inArray } from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { creditTransactions, creditWallets } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { V1_MEDIA_URL_TTL_SECONDS, verifyMediaSignature } from "@/v1/shared/media";

import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { getStorageAdapter } from "../../../chat/storage";
import { VIDEO_GEN_ALIAS } from "../../video-generation/constants";
import { VideoGenModelId } from "../../video-generation/models";
import { studioGenerations } from "../db";
import { storedFileLinkAudit } from "./db";
import definitions, {
  type MediaLinkResponseOutput,
  type MediaOwnerFilesResponseOutput,
} from "./definition";
import {
  generatedFileFeatures,
  type LedgerCharge,
  matchChargesByTime,
} from "./generated-files";
import { scopedTranslation } from "./i18n";
import { MediaOwnerFilesRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const stamp = Date.now();

let admin: TestUser;
let payer: TestUser;
let stranger: TestUser;
let ownLead: string;
let sharedLead: string;
let walletId: string;
let createdWallet = false;
const stored: { threadId: string; fileId: string; file: string }[] = [];
const ledgerIds: string[] = [];

async function store(
  owner: { userId?: string; leadId?: string },
  filename = `generated-video-${Date.now()}.mp4`,
  threadId = randomUUID(),
): Promise<{ threadId: string; fileId: string; file: string }> {
  const { metadata, fileId } = await getStorageAdapter().uploadFile(
    Buffer.from("video-bytes"),
    { filename, mimeType: "video/mp4", threadId, ...owner },
  );
  const entry = { threadId, fileId, file: `${threadId}/${metadata.filename}` };
  stored.push(entry);
  return entry;
}

async function addLead(...userIds: string[]): Promise<string> {
  const [source] = await db
    .select()
    .from(leads)
    .where(eq(leads.id, payer.user.leadId))
    .limit(1);
  const [lead] = await db
    .insert(leads)
    .values({ ...source, id: randomUUID(), email: null })
    .returning({ id: leads.id });
  const id = lead?.id ?? "";
  await db
    .insert(userLeadLinks)
    .values(userIds.map((userId) => ({ userId, leadId: id, linkReason: "login" as const })));
  return id;
}

async function charge(threadId: string, amount: number): Promise<string> {
  const [row] = await db
    .insert(creditTransactions)
    .values({
      walletId,
      amount,
      balanceAfter: 0,
      type: CreditTransactionType.USAGE,
      modelId: VideoGenModelId.WAN_3_0_UNCENSORED,
      feature: VIDEO_GEN_ALIAS,
      metadata: { cost: -amount, threadId },
    })
    .returning({ id: creditTransactions.id });
  const id = row?.id ?? "";
  ledgerIds.push(id);
  return id;
}

const list = (
  owner: string,
): Promise<ResponseType<MediaOwnerFilesResponseOutput>> =>
  MediaOwnerFilesRepository.list({ owner, page: 1 }, logger, t);

const link = (
  owner: string,
  file: string,
): Promise<ResponseType<MediaLinkResponseOutput>> =>
  MediaOwnerFilesRepository.createLink(
    { owner, file },
    {
      user: admin.user,
      platform: Platform.CLI,
      request: undefined,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    },
    logger,
    t,
  );

const auditRows = (
  threadId: string,
): Promise<(typeof storedFileLinkAudit.$inferSelect)[]> =>
  db
    .select()
    .from(storedFileLinkAudit)
    .where(eq(storedFileLinkAudit.threadId, threadId));

describe("media owner files", () => {
  beforeAll(async () => {
    const created = [
      await createTestUser(`owner-files-admin-${stamp}@example.com`),
      await createTestUser(`owner-files-payer-${stamp}@example.com`),
      await createTestUser(`owner-files-other-${stamp}@example.com`),
    ];
    const [a, p, s] = created;
    if (!a?.success || !p?.success || !s?.success) {
      expect.unreachable("test users");
      return;
    }
    admin = a.data;
    payer = p.data;
    stranger = s.data;
    ownLead = await addLead(payer.user.id);
    sharedLead = await addLead(payer.user.id, stranger.user.id);
    const [wallet] = await db
      .select({ id: creditWallets.id })
      .from(creditWallets)
      .where(eq(creditWallets.userId, payer.user.id))
      .limit(1);
    if (wallet) {
      walletId = wallet.id;
    } else {
      const [added] = await db
        .insert(creditWallets)
        .values({ userId: payer.user.id })
        .returning({ id: creditWallets.id });
      walletId = added?.id ?? "";
      createdWallet = true;
    }
  });

  afterAll(async () => {
    for (const { fileId, threadId } of stored) {
      await getStorageAdapter().deleteFile(fileId, threadId);
    }
    await db.delete(storedFileLinkAudit).where(
      inArray(
        storedFileLinkAudit.threadId,
        stored.map(({ threadId }) => threadId),
      ),
    );
    await db
      .delete(creditTransactions)
      .where(inArray(creditTransactions.id, ledgerIds));
    if (createdWallet) {
      await db.delete(creditWallets).where(eq(creditWallets.id, walletId));
    }
    await db.delete(leads).where(inArray(leads.id, [ownLead, sharedLead]));
    for (const { user } of [admin, payer, stranger]) {
      await deleteTestUser(user.id);
    }
  });

  it("finds an incognito file by account, email, lead and charge", async () => {
    const video = await store({ leadId: ownLead });
    await store({ leadId: ownLead }, "my-holiday.mp4");
    const chargeId = await charge(video.threadId, -440);

    for (const search of [payer.user.id, ownLead, payer.email, chargeId]) {
      const result = await list(search);
      expect(result.success).toBe(true);
      if (!result.success) {
        return;
      }
      expect(result.data.files).toHaveLength(1);
      expect(result.data.files[0]).toMatchObject({
        file: video.file,
        fileOwner: ownLead,
        kind: "video",
        bytes: 11,
        model: VideoGenModelId.WAN_3_0_UNCENSORED,
        credits: 440,
        chargeSource: "time",
      });
      const text = JSON.stringify(result.data);
      expect(text).not.toContain("holiday");
      expect(text).not.toContain("sig=");
    }
    const byLead = await list(ownLead);
    expect(byLead.success && byLead.data.hiddenFiles).toBe(1);
  });

  it("reads model and credits from the Studio record and never its prompt", async () => {
    const image = await store(
      { userId: stranger.user.id },
      `generated-image-${Date.now()}.png`,
    );
    const [row] = await db
      .insert(studioGenerations)
      .values({
        userId: stranger.user.id,
        kind: "image",
        model: "z-image-base",
        title: "secret prompt words",
        status: "completed",
        url: `/api/en-GLOBAL/vibe/agent/chat/threads/files/${image.file}`,
        credits: 0.7,
      })
      .returning({ id: studioGenerations.id });
    const result = await list(row?.id ?? "");
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.lookup).toBe("generation");
      expect(result.data.ownerUserId).toBe(stranger.user.id);
      expect(result.data.files).toHaveLength(1);
      expect(result.data.files[0]).toMatchObject({
        file: image.file,
        model: "z-image-base",
        credits: 0.7,
        chargeSource: "record",
      });
      expect(JSON.stringify(result.data)).not.toContain("secret prompt");
    }
  });

  it("reads model and credits from the chat's own result", async () => {
    const threadId = randomUUID();
    const video = await store({ userId: payer.user.id }, undefined, threadId);
    await db.insert(chatThreads).values({
      id: threadId,
      title: "secret chat title",
      userId: payer.user.id,
      leadId: payer.user.leadId,
      rootFolderId: DefaultFolderId.PRIVATE,
    });
    await db.insert(chatMessages).values({
      threadId,
      role: ChatMessageRole.TOOL,
      metadata: {
        toolCall: {
          toolCallId: "owner-files-call",
          toolName: "execute-tool",
          args: {
            toolName: VIDEO_GEN_ALIAS,
            input: { prompt: "secret prompt words" },
          },
          result: {
            result: {
              videoUrl: `/api/en-GLOBAL/vibe/agent/chat/threads/files/${video.file}`,
              model: VideoGenModelId.WAN_3_0_UNCENSORED,
              creditCost: 12,
            },
          },
        },
      },
    });
    const result = await list(payer.user.id);
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
    expect(result.success).toBe(true);
    if (result.success) {
      expect(
        result.data.files.find(({ file }) => file === video.file),
      ).toMatchObject({ credits: 12, chargeSource: "record" });
      expect(JSON.stringify(result.data)).not.toContain("secret");
    }
  });

  it("signs one file for 7 days and records admin, owner and file", async () => {
    const video = await store({ leadId: ownLead });
    const before = Math.floor(Date.now() / 1000);
    const result = await link(payer.user.id, video.file);
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    const url = new URL(result.data.url);
    const expires = Number(url.searchParams.get("expires"));
    const sig = url.searchParams.get("sig") ?? "";
    const [threadId, filename] = url.pathname.split("/").slice(-2);
    expect(`${threadId}/${filename}`).toBe(video.file);
    expect(expires - before).toBeGreaterThanOrEqual(V1_MEDIA_URL_TTL_SECONDS);
    expect(expires - before).toBeLessThan(V1_MEDIA_URL_TTL_SECONDS + 30);
    expect(result.data.expiresAt.getTime()).toBe(expires * 1000);
    const valid = (name: string, at: number): boolean =>
      verifyMediaSignature(threadId ?? "", name, expires, sig, at);
    expect(valid(filename ?? "", expires)).toBe(true);
    expect(valid(filename ?? "", expires + 1)).toBe(false);
    expect(valid(`${randomUUID()}.mp4`, expires)).toBe(false);

    const rows = await auditRows(video.threadId);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      actorUserId: admin.user.id,
      ownerUserId: payer.user.id,
      filename,
      platform: Platform.CLI,
    });
    expect(rows[0]?.expiresAt.getTime()).toBe(expires * 1000);
    expect(JSON.stringify(rows)).not.toContain(sig);
  });

  it("refuses another owner's file, uploads and missing files", async () => {
    const video = await store({ userId: payer.user.id });
    const upload = await store({ userId: payer.user.id }, "my-holiday.mp4");
    const foreign = await link(stranger.user.id, video.file);
    expect(foreign.success).toBe(false);
    expect(!foreign.success && foreign.errorType).toBe(
      ErrorResponseTypes.FORBIDDEN,
    );
    for (const file of [
      upload.file,
      `${video.threadId}/${randomUUID()}.mp4`,
      `${video.threadId}/${video.fileId}.png`,
    ]) {
      const missing = await link(payer.user.id, file);
      expect(!missing.success && missing.errorType).toBe(
        ErrorResponseTypes.NOT_FOUND,
      );
    }
    expect(await auditRows(video.threadId)).toHaveLength(0);
    expect(await auditRows(upload.threadId)).toHaveLength(0);
  });

  it("a browser two accounts used is reachable by lead or charge only", async () => {
    const video = await store({ leadId: sharedLead });
    const chargeId = await charge(video.threadId, -440);
    const byUser = await list(stranger.user.id);
    expect(byUser.success).toBe(true);
    if (byUser.success) {
      expect(byUser.data.sharedLeadIds).toEqual([sharedLead]);
      expect(byUser.data.files.map(({ file }) => file)).not.toContain(
        video.file,
      );
    }
    const refused = await link(stranger.user.id, video.file);
    expect(!refused.success && refused.errorType).toBe(
      ErrorResponseTypes.FORBIDDEN,
    );
    const byCharge = await list(chargeId);
    expect(byCharge.success && byCharge.data.files[0]?.fileOwner).toBe(
      sharedLead,
    );
    expect((await link(sharedLead, video.file)).success).toBe(true);
  });

  it("lets only admins in", async () => {
    const video = await store({ userId: payer.user.id });
    const toolExecutionContext = makeHeadlessContext(undefined, undefined, "UTC");
    const listed = await sendTestRequest({
      endpoint: definitions.GET,
      data: { owner: payer.user.id, page: 1 },
      user: payer.user,
      toolExecutionContext,
    });
    const linked = await sendTestRequest({
      endpoint: definitions.POST,
      data: { owner: payer.user.id, file: video.file },
      user: payer.user,
      toolExecutionContext,
    });
    expect(!listed.success && listed.errorType).toBe(
      ErrorResponseTypes.FORBIDDEN,
    );
    expect(!linked.success && linked.errorType).toBe(
      ErrorResponseTypes.FORBIDDEN,
    );
    expect(await auditRows(video.threadId)).toHaveLength(0);
  });
});

describe("generated file rules", () => {
  it("tells results from uploads", () => {
    expect(generatedFileFeatures("generated-video-1766213464211.mp4")).toEqual([
      VIDEO_GEN_ALIAS,
    ]);
    expect(generatedFileFeatures("upscaled-2x-1766213464211.png")).toHaveLength(
      1,
    );
    expect(generatedFileFeatures("video-audio-mux-1766213464211.mp4")).toEqual(
      [],
    );
    for (const upload of [
      "holiday.mp4",
      "IMG-1766213464211.jpg",
      "generated-video.mp4",
      "voice-sample.mp3",
    ]) {
      expect(generatedFileFeatures(upload)).toBeNull();
    }
  });

  it("pairs each file with its own charge and sums split payments", () => {
    const at = (ms: number): Date => new Date(1_766_213_464_000 + ms);
    const row = (
      id: string,
      ms: number,
      amount: number,
      threadId = "a",
    ): LedgerCharge => ({
      id,
      threadId,
      createdAt: at(ms),
      feature: VIDEO_GEN_ALIAS,
      modelId: "wan",
      toolCallId: id.slice(0, 1),
      amount,
    });
    const file = (key: string, ms: number): Parameters<
      typeof matchChargesByTime
    >[0][number] => ({
      key,
      threadId: "a",
      storedAt: at(ms),
      features: [VIDEO_GEN_ALIAS],
    });
    const matched = matchChargesByTime(
      [file("first", 0), file("second", 30_000), file("late", 200_000)],
      [
        row("x1", 100, -4),
        row("x2", 100, -1),
        row("y1", 30_100, -440),
        row("z1", 200_050, -9, "b"),
      ],
    );
    expect(matched.get("first")).toMatchObject({ credits: 5, ids: ["x1", "x2"] });
    expect(matched.get("second")?.credits).toBe(440);
    expect(matched.has("late")).toBe(false);
  });
});
