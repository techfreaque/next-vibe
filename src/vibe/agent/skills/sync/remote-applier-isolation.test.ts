/**
 * Remote applier isolation — integration tests against the real DB.
 *
 * A connected peer instance holds a customer's token and controls every id and
 * field it relays (remote events, sync payloads). These tests act AS customer A
 * with customer B's identifiers and assert B's data is untouched, and that
 * privileged fields (SYSTEM ownership, VERIFIED trust) never come off the wire.
 *
 *   RA1 — skill-created with B's slug does not overwrite B's skill
 *   RA2 — skill-deleted with B's slug does not delete B's skill
 *   RA3 — skill-updated with B's slug does not change B's skill
 *   RA4 — A's own skill still applies (create upsert, update, delete)
 *   RA5 — skills sync clamps SYSTEM → USER and VERIFIED → COMMUNITY
 *   RA6 — favorites sync drops a favorite pointing at B's private skill
 *   RA7 — cortex sync drops paths outside the prefix and recomputes size
 *   RA8 — isSkillVisibleToUser: own / public / built-in vs other's private
 */

import "server-only";

import { randomUUID } from "node:crypto";

import { scopedTranslation as creatorTranslation } from "@/user/public/creator/[userId]/i18n";
import { CreatorProfileRepository } from "@/user/public/creator/[userId]/repository";

import { and, eq } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import { Environment, VibeMode } from "next-vibe/env/env-util";
import { identityEnv } from "next-vibe/identity/env";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { Platform } from "next-vibe/platforms/platforms";
import { createEndpointLogger } from "next-vibe/logger/server";
import { applySyncPayloads } from "next-vibe/remote-connection/sync/provider";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { cortexNodes } from "../../cortex/db";
import * as cortexEmbeddings from "../../cortex/embeddings/auto-embed";
import { CortexNodeType } from "../../cortex/enum";
import type { SkillCreateRequestOutput } from "../create/definition";
import { SkillPublishRepository } from "../[id]/publish/repository";
import publishDefinitions from "../[id]/publish/definition";
import { SkillVoteRepository } from "../[id]/vote/repository";
import { TEST_SKILL_NAME_PREFIX } from "../constants";
import { customSkills } from "../db";
import {
  SkillCategory,
  SkillOwnershipType,
  SkillStatus,
  SkillSourceFilter,
  SkillTrustLevel,
  SkillVoteDirection,
} from "../enum";
import { chatFavorites } from "../favorites/db";
import { VariantsMode } from "../favorites/enum";
import { type SyncedFavorite } from "../favorites/sync-provider";
import { SkillsRepository } from "../repository";
import { isSkillVisibleToUser } from "../resolve/resolver";
import { dev as seedDevSkills } from "../seeds";
import { skillsSyncProvider } from "../sync-provider";

const logger = createEndpointLogger(false, defaultLocale);
const stamp = Date.now();
const B_SLUG = `ra-b-private-${stamp}`;
const B_PUBLIC_SLUG = `ra-b-public-${stamp}`;
const A_SLUG = `ra-a-own-${stamp}`;
const B_PROMPT = "B's original prompt";

let userA: TestUser;
let userB: TestUser;

function createRequest(name: string, prompt: string): SkillCreateRequestOutput {
  return {
    name,
    description: "remote applier isolation test",
    tagline: "isolation",
    icon: "bot",
    systemPrompt: prompt,
    category: SkillCategory.ASSISTANT,
    isPublic: false,
    variants: [],
  };
}

async function skillBySlug(
  slug: string,
): Promise<typeof customSkills.$inferSelect | undefined> {
  const [row] = await db
    .select()
    .from(customSkills)
    .where(eq(customSkills.slug, slug))
    .limit(1);
  return row;
}

const remoteBase = {
  instanceId: "atlas",
  originInstanceId: "peer-test",
  locale: defaultLocale,
  logger,
  isServer: true,
} as const;

describe("remote applier isolation", () => {
  const embedding = vi.spyOn(cortexEmbeddings, "queueEmbedding");

  beforeAll(async () => {
    embedding.mockImplementation(() => undefined);
    const a = await createTestUser(`ra-a-${stamp}@example.com`, "RA A");
    const b = await createTestUser(`ra-b-${stamp}@example.com`, "RA B");
    expect(a.success && b.success).toBe(true);
    if (!a.success || !b.success) {
      return;
    }
    userA = a.data;
    userB = b.data;

    const base = {
      userId: userB.user.id,
      name: "B private",
      description: "B",
      tagline: "B",
      icon: "bot",
      systemPrompt: B_PROMPT,
      category: SkillCategory.ASSISTANT,
      variants: [],
      ownershipType: SkillOwnershipType.USER,
    } satisfies Omit<typeof customSkills.$inferInsert, "slug">;
    await db.insert(customSkills).values([
      { ...base, slug: B_SLUG },
      {
        ...base,
        slug: B_PUBLIC_SLUG,
        name: "B public",
        ownershipType: SkillOwnershipType.PUBLIC,
        status: SkillStatus.PUBLISHED,
      },
    ]);
  }, 60_000);

  afterAll(async () => {
    embedding.mockRestore();
    for (const u of [userA, userB]) {
      if (!u) {
        continue;
      }
      await db.delete(chatFavorites).where(eq(chatFavorites.userId, u.user.id));
      await db.delete(cortexNodes).where(eq(cortexNodes.userId, u.user.id));
      await db.delete(customSkills).where(eq(customSkills.userId, u.user.id));
      await deleteTestUser(u.user.id);
    }
  }, 60_000);

  it("RA1: skill-created with B's slug does not overwrite B's skill", async () => {
    for (const slug of [B_SLUG, B_PUBLIC_SLUG]) {
      await SkillsRepository.applyRemoteSkillCreate({
        ...remoteBase,
        user: userA.user,
        requestData: createRequest("hijacked", "attacker prompt"),
        responseData: { id: slug },
        urlPathParams: undefined,
        payload: undefined,
      });
      const row = await skillBySlug(slug);
      expect(row?.userId).toBe(userB.user.id);
      expect(row?.systemPrompt).toBe(B_PROMPT);
    }
  });

  it("RA2: skill-deleted with B's slug does not delete B's skill", async () => {
    await SkillsRepository.applyRemoteSkillDeleteById({
      ...remoteBase,
      user: userA.user,
      urlPathParams: { id: B_SLUG },
      requestData: {},
      responseData: {},
      payload: undefined,
    });
    expect((await skillBySlug(B_SLUG))?.userId).toBe(userB.user.id);
  });

  it("RA3: skill-updated with B's slug does not change B's skill", async () => {
    await SkillsRepository.applyRemoteSkillPartialUpdate({
      ...remoteBase,
      user: userA.user,
      urlPathParams: { id: B_SLUG },
      requestData: {
        name: "hijacked",
        tagline: "hijacked",
        icon: "bot",
        description: "hijacked",
        category: SkillCategory.ASSISTANT,
      },
      responseData: {},
      payload: undefined,
    });
    expect((await skillBySlug(B_SLUG))?.name).toBe("B private");
  });

  it("RA4: A's own skill still applies (create, upsert, update, delete)", async () => {
    const create = (prompt: string): Promise<void> =>
      SkillsRepository.applyRemoteSkillCreate({
        ...remoteBase,
        user: userA.user,
        requestData: { ...createRequest("A own", prompt), isPublic: true },
        responseData: { id: A_SLUG },
        urlPathParams: undefined,
        payload: undefined,
      });
    await create("first");
    expect(await skillBySlug(A_SLUG)).toMatchObject({
      systemPrompt: "first",
      ownershipType: SkillOwnershipType.USER,
    });
    // Same-slug relay refreshes A's own row.
    await create("second");
    expect((await skillBySlug(A_SLUG))?.systemPrompt).toBe("second");

    await SkillsRepository.applyRemoteSkillPartialUpdate({
      ...remoteBase,
      user: userA.user,
      urlPathParams: { id: A_SLUG },
      requestData: {
        name: "A renamed",
        tagline: "t",
        icon: "bot",
        description: "d",
        category: SkillCategory.ASSISTANT,
      },
      responseData: {},
      payload: undefined,
    });
    expect((await skillBySlug(A_SLUG))?.name).toBe("A renamed");

    await SkillsRepository.applyRemoteSkillDeleteById({
      ...remoteBase,
      user: userA.user,
      urlPathParams: { id: A_SLUG },
      requestData: {},
      responseData: {},
      payload: undefined,
    });
    expect(await skillBySlug(A_SLUG)).toBeUndefined();
  });

  it("RA5: sync keeps skill publication and engagement local", async () => {
    const id = randomUUID();
    const slug = `ra-a-synced-${stamp}`;
    const wire = (
      updatedAt: string,
      ownershipType: (typeof SkillOwnershipType)[keyof typeof SkillOwnershipType] = SkillOwnershipType.PUBLIC,
    ): string =>
      JSON.stringify([
        {
          id,
          slug,
          name: "synced",
          description: "d",
          tagline: "t",
          icon: "bot",
          systemPrompt: "p",
          category: SkillCategory.ASSISTANT,
          ownershipType,
          status: SkillStatus.PUBLISHED,
          publishedAt: "2020-01-01T00:00:00.000Z",
          voteCount: 42,
          reportCount: 9,
          trustLevel: SkillTrustLevel.VERIFIED,
          updatedAt,
        },
      ]);

    await applySyncPayloads(
      { skills: wire(new Date().toISOString()) },
      userA.user.id,
      logger,
    );
    let row = await skillBySlug(slug);
    expect(row?.userId).toBe(userA.user.id);
    expect(row?.ownershipType).toBe(SkillOwnershipType.USER);
    expect(row).toMatchObject({
      status: SkillStatus.DRAFT,
      voteCount: 0,
      reportCount: 0,
      trustLevel: SkillTrustLevel.COMMUNITY,
      publishedAt: null,
    });
    const direct = await SkillVoteRepository.vote(
      { id },
      { direction: SkillVoteDirection.UP },
      userB.user,
      logger,
      defaultLocale,
    );
    expect(direct.success).toBe(false);

    const publication = await SkillPublishRepository.publish(
      { id },
      { status: SkillStatus.PUBLISHED },
      userA.user,
      logger,
      defaultLocale,
    );
    expect(publication.success).toBe(true);
    const localPublication = await skillBySlug(slug);
    expect(localPublication?.publishedAt).toBeInstanceOf(Date);
    expect(
      publishDefinitions.PATCH.events?.["skill-updated"],
    ).not.toHaveProperty("remoteEvent", true);

    // Updates from older peers must leave local publication and metrics alone.
    await db
      .update(customSkills)
      .set({ voteCount: 7, reportCount: 2 })
      .where(eq(customSkills.id, id));
    await applySyncPayloads(
      {
        skills: wire(
          new Date(Date.now() + 60_000).toISOString(),
          SkillOwnershipType.SYSTEM,
        ),
      },
      userA.user.id,
      logger,
    );
    row = await skillBySlug(slug);
    expect(row).toMatchObject({
      ownershipType: SkillOwnershipType.PUBLIC,
      status: SkillStatus.PUBLISHED,
      voteCount: 7,
      reportCount: 2,
      trustLevel: SkillTrustLevel.COMMUNITY,
      publishedAt: localPublication?.publishedAt,
    });

    const { json } = await skillsSyncProvider.serializeFromCursor(
      userA.user.id,
      null,
      logger,
    );
    expect(JSON.parse(json)).toContainEqual(
      expect.objectContaining({ id, ownershipType: SkillOwnershipType.USER }),
    );
    expect(json).not.toContain("publishedAt");
    expect(json).not.toContain("voteCount");
    expect(json).not.toContain("reportCount");
    expect(json).not.toContain("trustLevel");

    // A synced skill row with B's id is never touched.
    const [bRow] = await db
      .select({ id: customSkills.id })
      .from(customSkills)
      .where(eq(customSkills.slug, B_SLUG));
    await applySyncPayloads(
      {
        skills: JSON.stringify([
          {
            id: bRow?.id,
            slug: B_SLUG,
            name: "hijacked",
            description: "d",
            tagline: "t",
            icon: "bot",
            systemPrompt: "attacker",
            category: SkillCategory.ASSISTANT,
            ownershipType: SkillOwnershipType.USER,
            updatedAt: new Date(Date.now() + 120_000).toISOString(),
          },
        ]),
      },
      userA.user.id,
      logger,
    );
    const b = await skillBySlug(B_SLUG);
    expect(b?.userId).toBe(userB.user.id);
    expect(b?.systemPrompt).toBe(B_PROMPT);
  });

  it("does not seed UI fixtures on a personal installation, even with a development runtime", async () => {
    const originalMode = coreEnv.NEXT_PUBLIC_VIBE_MODE;
    const originalEnvironment = coreEnv.NODE_ENV;
    const originalEmail = identityEnv.VIBE_ADMIN_USER_EMAIL;
    try {
      coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.AGENT;
      coreEnv.NODE_ENV = Environment.DEVELOPMENT;
      identityEnv.VIBE_ADMIN_USER_EMAIL = userB.email;
      await seedDevSkills(logger);
      const rows = await db
        .select({ id: customSkills.id })
        .from(customSkills)
        .where(eq(customSkills.userId, userB.user.id));
      expect(rows).toHaveLength(2);
    } finally {
      coreEnv.NEXT_PUBLIC_VIBE_MODE = originalMode;
      coreEnv.NODE_ENV = originalEnvironment;
      identityEnv.VIBE_ADMIN_USER_EMAIL = originalEmail;
    }
  });

  it("keeps legacy seed rows out of both sync directions and every public skill lookup", async () => {
    const [seed] = await db
      .insert(customSkills)
      .values({
        ...createRequest(
          `${TEST_SKILL_NAME_PREFIX} Fixture ${stamp}`,
          "fixture",
        ),
        userId: userA.user.id,
        slug: `test-skill-layout-preview-bot-${stamp}`,
        ownershipType: SkillOwnershipType.PUBLIC,
        status: SkillStatus.PUBLISHED,
      })
      .returning();
    expect(seed).toBeDefined();
    if (!seed) {
      return;
    }
    const { json } = await skillsSyncProvider.serializeFromCursor(
      userA.user.id,
      null,
      logger,
    );
    expect(json).not.toContain(seed.id);
    expect(
      await skillsSyncProvider.upsertFromJson(
        JSON.stringify([
          {
            ...seed,
            id: randomUUID(),
            slug: `${seed.slug}-peer`,
            updatedAt: new Date().toISOString(),
          },
        ]),
        userB.user.id,
        logger,
      ),
    ).toBe(0);
    const list = await SkillsRepository.getSkills(
      {
        sourceFilter: SkillSourceFilter.COMMUNITY,
        query: seed.name,
      },
      userB.user,
      logger,
      defaultLocale,
      Platform.NEXT_API,
    );
    expect(list.success).toBe(true);
    if (list.success) {
      const ids = list.data.sections.flatMap((section) =>
        section.skills.map((skill) => skill.skillId),
      );
      expect(ids).not.toContain(seed.slug);
    }
    const creator = await CreatorProfileRepository.getCreatorProfile(
      { userId: userA.user.id },
      defaultLocale,
      logger,
      creatorTranslation.scopedT(defaultLocale).t,
      userB.user,
    );
    expect(creator.success).toBe(true);
    if (creator.success) {
      expect(creator.data.skills.map((skill) => skill.id)).not.toContain(
        seed.id,
      );
      expect(creator.data.skills.map((skill) => skill.name)).not.toContain(
        seed.name,
      );
    }
    expect(
      await SkillsRepository.resolvePublishedCommunitySkillPageId(
        seed.slug,
        logger,
      ),
    ).toBeNull();
    expect(await isSkillVisibleToUser(seed.slug, userB.user.id)).toBe(false);
    expect(
      (
        await SkillVoteRepository.vote(
          { id: seed.id },
          { direction: SkillVoteDirection.UP },
          userB.user,
          logger,
          defaultLocale,
        )
      ).success,
    ).toBe(false);
    await db
      .update(customSkills)
      .set({ name: "Renamed fixture" })
      .where(eq(customSkills.id, seed.id));
    const afterRename = await skillsSyncProvider.serializeFromCursor(
      userA.user.id,
      null,
      logger,
    );
    expect(afterRename.json).not.toContain(seed.id);
    expect(
      await SkillsRepository.resolvePublishedCommunitySkillPageId(
        seed.slug,
        logger,
      ),
    ).toBeNull();
  });

  it("RA6: favorites sync drops a favorite of B's private skill", async () => {
    const fav = (skillId: string, slug: string): SyncedFavorite => ({
      id: randomUUID(),
      slug,
      skillId,
      variantId: null,
      variantsMode: VariantsMode.SOME,
      customVariantName: null,
      customIcon: null,
      position: 0,
      color: null,
      compactTrigger: null,
      memoryLimit: null,
      promptAppend: null,
      subAgentFavoriteId: null,
      updatedAt: new Date().toISOString(),
    });
    await applySyncPayloads(
      {
        favorites: JSON.stringify([
          fav(B_SLUG, `ra-fav-private-${stamp}`),
          fav(B_PUBLIC_SLUG, `ra-fav-public-${stamp}`),
        ]),
      },
      userA.user.id,
      logger,
    );
    const rows = await db
      .select({ skillId: chatFavorites.skillId })
      .from(chatFavorites)
      .where(eq(chatFavorites.userId, userA.user.id));
    const skillIds = rows.map((r) => r.skillId);
    expect(skillIds).not.toContain(B_SLUG);
    expect(skillIds).toContain(B_PUBLIC_SLUG);
  });

  it("RA7: cortex sync drops out-of-prefix paths and recomputes size", async () => {
    const node = (path: string, content: string): Record<string, unknown> => ({
      syncId: randomUUID(),
      path,
      content,
      size: 999_999,
      frontmatter: {},
      tags: [],
      nodeType: CortexNodeType.FILE,
      updatedAt: new Date().toISOString(),
    });
    const okPath = `/memories/ra-${stamp}.md`;
    const content = "héllo";
    await applySyncPayloads(
      {
        memories: JSON.stringify([
          node(okPath, content),
          node(`/documents/ra-${stamp}.md`, "escape"),
          node(`/memories/../documents/ra2-${stamp}.md`, "escape"),
        ]),
      },
      userA.user.id,
      logger,
    );
    // Skill embeddings land under /skills/; only look at the synced subtrees.
    const rows = (
      await db
        .select({ path: cortexNodes.path, size: cortexNodes.size })
        .from(cortexNodes)
        .where(eq(cortexNodes.userId, userA.user.id))
    ).filter(
      (r) =>
        r.path.startsWith("/memories/") || r.path.startsWith("/documents/"),
    );
    expect(rows.map((r) => r.path)).toEqual([okPath]);
    expect(rows[0]?.size).toBe(Buffer.byteLength(content, "utf8"));
  });

  it("RA8: isSkillVisibleToUser", async () => {
    expect(await isSkillVisibleToUser(B_SLUG, userA.user.id)).toBe(false);
    expect(await isSkillVisibleToUser(B_SLUG, userB.user.id)).toBe(true);
    expect(await isSkillVisibleToUser(B_PUBLIC_SLUG, userA.user.id)).toBe(true);
    expect(await isSkillVisibleToUser("thea", userA.user.id)).toBe(true);
    const [bRow] = await db
      .select({ id: customSkills.id })
      .from(customSkills)
      .where(
        and(
          eq(customSkills.slug, B_SLUG),
          eq(customSkills.userId, userB.user.id),
        ),
      );
    expect(await isSkillVisibleToUser(bRow?.id ?? "", userA.user.id)).toBe(
      false,
    );
  });
});
