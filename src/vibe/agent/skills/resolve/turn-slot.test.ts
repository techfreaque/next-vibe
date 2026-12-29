/**
 * Which saved slot a turn runs with, against the database (disposable users).
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ChatModelId } from "../../ai-stream/models";
import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { chatSettings } from "../../chat/settings/db";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedThread,
} from "../../chat/testing/e2e-seed";
import { ThreadByIdRepository } from "../../chat/threads/[threadId]/repository";
import { Platform } from "../../../platforms/platforms";
import { ModelSelectionType } from "../enum";
import { chatFavorites } from "../favorites/db";
import { buildFavoriteConfig } from "../favorites/repository";
import { resolveAgentContext } from "./resolve-context";
import {
  rememberThreadSlot,
  resolveTurnSlot,
  type TurnSlotParams,
} from "./turn-slot";

const logger = createEndpointLogger(false, defaultLocale);
const SKILL = "uncensored-coder";
const TURN_SKILL = `${SKILL}__deepseek`;
const MODEL = ChatModelId.KIMI_K3;
const TOOL = "ai-run";

let owner: E2EAccount;
let stranger: E2EAccount;

const seedSlot = async (
  user: JwtPrivatePayloadType,
  slug: string,
  values: Partial<typeof chatFavorites.$inferInsert> = {},
): Promise<string> => {
  const id = crypto.randomUUID();
  await db.insert(chatFavorites).values({
    id,
    userId: user.id,
    slug,
    skillId: SKILL,
    variantId: "deepseek",
    position: 0,
    modelSelection: {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: MODEL,
    },
    ...values,
  });
  return id;
};
const setAccountSlot = (user: JwtPrivatePayloadType, slug: string): Promise<void> =>
  db
    .insert(chatSettings)
    .values({ userId: user.id, activeFavoriteId: slug })
    .onConflictDoUpdate({
      target: chatSettings.userId,
      set: { activeFavoriteId: slug },
    })
    .then(() => undefined);
const newThread = async (
  account: E2EAccount,
  withReply = true,
): Promise<string> => {
  const threadId = await seedThread(account, {
    rootFolderId: DefaultFolderId.PRIVATE,
    title: "Slot test",
  });
  if (withReply) {
    await db.insert(chatMessages).values({
      id: crypto.randomUUID(),
      threadId,
      role: ChatMessageRole.ASSISTANT,
      content: "Synthetic answer",
      model: MODEL,
      skill: TURN_SKILL,
      isAI: true,
    });
  }
  return threadId;
};
const slotOf = async (
  params: Partial<TurnSlotParams> = {},
): Promise<string | null> =>
  (
    await resolveTurnSlot({
      user: owner.user,
      favoriteIdOverride: undefined,
      clientFavorite: null,
      threadId: undefined,
      isIncognito: false,
      hasHistory: false,
      interactive: true,
      skill: TURN_SKILL,
      model: MODEL,
      logger,
      ...params,
    })
  )?.id ?? null;
const pick = async (
  threadId: string,
  defaultFavoriteId: string | null | undefined,
): Promise<void> => {
  const result = await ThreadByIdRepository.updateThread(
    {
      rootFolderId: DefaultFolderId.PRIVATE,
      defaultModel: MODEL,
      defaultSkill: TURN_SKILL,
      defaultFavoriteId,
    },
    threadId,
    owner.user,
    defaultLocale,
    logger,
    false,
    Platform.NEXT_API,
  );
  expect(result.success).toBe(true);
};
const remembered = async (threadId: string): Promise<string | null> =>
  (
    await db
      .select({ id: chatThreads.defaultFavoriteId })
      .from(chatThreads)
      .where(eq(chatThreads.id, threadId))
  )[0]?.id ?? null;

describe("the slot of a turn", () => {
  let plain: string;
  let tuned: string;
  let elsewhere: string;

  beforeAll(async () => {
    const tag = crypto.randomUUID().slice(0, 8);
    owner = await createE2EUser(`e2e-slot-${tag}@example.com`);
    stranger = await createE2EUser(`e2e-slot2-${tag}@example.com`);
    plain = await seedSlot(owner.user, "coder");
    tuned = await seedSlot(owner.user, "coder-2", {
      position: 1,
      availableTools: [{ toolId: TOOL, requiresConfirmation: false }],
      promptAppend: "Synthetic extra text",
      memoryLimit: 7,
    });
    elsewhere = await seedSlot(owner.user, "researcher-fast", {
      position: 2,
      skillId: "researcher",
      variantId: "fast",
    });
    await setAccountSlot(owner.user, "researcher-fast");
  });
  afterAll(async () => {
    await deleteE2EUser(owner);
    await deleteE2EUser(stranger);
  });

  it("is the one picked in the chat, whatever the account has active", async () => {
    const threadId = await newThread(owner);
    await pick(threadId, "coder-2");
    expect(await remembered(threadId)).toBe(tuned);
    const slot = await resolveTurnSlot({
      user: owner.user,
      favoriteIdOverride: undefined,
      clientFavorite: null,
      threadId,
      isIncognito: false,
      hasHistory: false,
      interactive: true,
      skill: TURN_SKILL,
      model: MODEL,
      logger,
    });
    // Every setting of the slot comes with it, not only the tools.
    expect(slot).toMatchObject({
      id: tuned,
      promptAppend: "Synthetic extra text",
      memoryLimit: 7,
    });
    const context = await resolveAgentContext({
      favoriteConfig: slot,
      skillId: TURN_SKILL,
      user: owner.user,
      rootFolderId: DefaultFolderId.PRIVATE,
      logger,
    });
    expect(context.availableTools?.map(({ toolId }) => toolId)).toContain(TOOL);
    // A resumed, queued or headless turn of this chat reads the same row.
    expect(await slotOf({ threadId, interactive: false })).toBe(tuned);
  });

  it("does not move when another chat or the account picks", async () => {
    const [first, second] = [await newThread(owner), await newThread(owner)];
    await pick(first, "coder");
    await pick(second, "coder-2");
    expect(await slotOf({ threadId: first })).toBe(plain);
    expect(await slotOf({ threadId: second })).toBe(tuned);
    await setAccountSlot(owner.user, "coder-2");
    expect(await slotOf({ threadId: first })).toBe(plain);
    await setAccountSlot(owner.user, "researcher-fast");
  });

  it("is none in an old chat with two equal slots, and the only one otherwise", async () => {
    const threadId = await newThread(owner);
    expect(await slotOf({ threadId })).toBeNull();
    expect(
      await slotOf({ threadId, skill: "researcher__fast" }),
    ).toBe(elsewhere);
    expect(
      await slotOf({
        threadId,
        skill: "researcher__fast",
        model: ChatModelId.GEMINI_4_NEON,
      }),
    ).toBeNull();
  });

  it("is the account's in a new chat, which then remembers it", async () => {
    await setAccountSlot(owner.user, "coder-2");
    expect(await slotOf({ threadId: crypto.randomUUID() })).toBe(tuned);
    // A chat without a reply or a pick still shows the account's slot.
    const threadId = await newThread(owner, false);
    expect(await slotOf({ threadId })).toBe(tuned);
    await rememberThreadSlot({
      threadId,
      userId: owner.user.id,
      slot: buildFavoriteConfig({ id: tuned, skillId: SKILL }),
    });
    await setAccountSlot(owner.user, "coder");
    expect(await slotOf({ threadId })).toBe(tuned);
    // Never over an existing pick.
    await rememberThreadSlot({
      threadId,
      userId: owner.user.id,
      slot: buildFavoriteConfig({ id: plain, skillId: SKILL }),
    });
    expect(await remembered(threadId)).toBe(tuned);
    await setAccountSlot(owner.user, "researcher-fast");
  });

  it("never gives a sub-agent the account's slot", async () => {
    await setAccountSlot(owner.user, "coder-2");
    const threadId = crypto.randomUUID();
    expect(await slotOf({ threadId, interactive: false })).toBeNull();
    // A run by skill name carries a stand-in without settings.
    expect(
      await slotOf({
        threadId,
        interactive: false,
        clientFavorite: buildFavoriteConfig({
          id: TURN_SKILL,
          skillId: TURN_SKILL,
        }),
      }),
    ).toBeNull();
    expect(
      await slotOf({ threadId, interactive: false, favoriteIdOverride: "coder" }),
    ).toBe(plain);
    await setAccountSlot(owner.user, "researcher-fast");
  });

  it("goes when the slot is deleted or turned into another skill", async () => {
    const [gone, moved] = [
      await seedSlot(owner.user, "gone"),
      await seedSlot(owner.user, "moved"),
    ];
    const [a, b] = [await newThread(owner), await newThread(owner)];
    await pick(a, "gone");
    await pick(b, "moved");
    expect(await slotOf({ threadId: a })).toBe(gone);
    expect(await slotOf({ threadId: b })).toBe(moved);
    await db.delete(chatFavorites).where(eq(chatFavorites.id, gone));
    await db
      .update(chatFavorites)
      .set({ skillId: "companion", variantId: null })
      .where(eq(chatFavorites.id, moved));
    expect(await slotOf({ threadId: a })).toBeNull();
    expect(await slotOf({ threadId: b })).toBeNull();
    await db.delete(chatFavorites).where(eq(chatFavorites.id, moved));
  });

  it("is never taken from someone else, neither stored nor used nor shown", async () => {
    const foreign = await seedSlot(stranger.user, "coder-foreign", {
      promptAppend: "Not yours",
    });
    const threadId = await newThread(owner);
    await pick(threadId, foreign);
    expect(await remembered(threadId)).toBeNull();

    await pick(threadId, "coder-2");
    // The other person writes in this chat: only an own slot can fit.
    expect(await slotOf({ user: stranger.user, threadId })).toBe(foreign);
    await db.delete(chatFavorites).where(eq(chatFavorites.id, foreign));
    expect(await slotOf({ user: stranger.user, threadId })).toBeNull();

    const admin = {
      ...stranger.user,
      roles: [UserPermissionRole.ADMIN],
    };
    const [own, theirs] = await Promise.all(
      [owner.user, admin].map((user) =>
        ThreadByIdRepository.getThreadById(threadId, user, defaultLocale, logger),
      ),
    );
    expect(own?.success ? own.data.defaultFavoriteId : null).toBe("coder-2");
    expect(theirs?.success ? theirs.data.defaultFavoriteId : null).toBeNull();
  });

  it("is forgotten by a pick that names none", async () => {
    const threadId = await newThread(owner);
    await pick(threadId, "coder-2");
    await pick(threadId, undefined);
    expect(await remembered(threadId)).toBeNull();
  });

  it("is the guest's own, and after signup the one that fits", async () => {
    const guest = {
      isPublic: true as const,
      leadId: owner.user.leadId,
      roles: [UserPermissionRole.PUBLIC],
    };
    const local = buildFavoriteConfig({
      id: "guest-local",
      skillId: TURN_SKILL,
      promptAppend: "Guest text",
    });
    expect(await slotOf({ user: guest, clientFavorite: local })).toBe(
      "guest-local",
    );
    expect(
      await slotOf({
        user: guest,
        clientFavorite: local,
        skill: "researcher__fast",
      }),
    ).toBeNull();
    // Signed up: the chat still names the browser's id.
    const threadId = await newThread(owner);
    await db
      .update(chatThreads)
      .set({ defaultFavoriteId: "guest-local" })
      .where(eq(chatThreads.id, threadId));
    expect(await slotOf({ threadId, skill: "researcher__fast" })).toBe(
      elsewhere,
    );
  });

  it("in an incognito chat comes from the account on the first turn only", async () => {
    await setAccountSlot(owner.user, "coder-2");
    const incognito = { threadId: crypto.randomUUID(), isIncognito: true };
    expect(await slotOf(incognito)).toBe(tuned);
    expect(await slotOf({ ...incognito, hasHistory: true })).toBeNull();
    await setAccountSlot(owner.user, "researcher-fast");
  });
});
