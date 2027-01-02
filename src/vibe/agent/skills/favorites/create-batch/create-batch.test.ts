/**
 * Onboarding adds every variant of the picked skills in ONE request, and a
 * resend of that request (same idempotency key, as callApi sends after a lost
 * response) replays the first answer without creating any favorite twice.
 * prod 12-19: one POST per variant meant ~40 sequential writes per signup.
 */

import "server-only";

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq } from "drizzle-orm";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createGenericHandler } from "next-vibe/core/route/handler";
import { IDEMPOTENCY_KEY_HEADER_NAME } from "next-vibe/core/route/idempotency/constants";
import { idempotentRequests } from "next-vibe/core/route/idempotency/db";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { NextRequest } from "next-vibe/ui/lib/request";

import { formatSkillId } from "../../../chat/slugify";
import { COMPANION_SKILLS } from "../../config";
import type { FavoriteCreateRequestOutput } from "../create/definition";
import { scopedTranslation as createScopedTranslation } from "../create/i18n";
import { FavoritesCreateRepository } from "../create/repository";
import { chatFavorites } from "../db";
import createBatchDefinitions from "./definition";
import { FavoritesCreateBatchRepository } from "./repository";

const endpoint: CreateApiEndpointAny = createBatchDefinitions.POST;
const logger = createEndpointLogger(false, defaultLocale);
const companion = COMPANION_SKILLS[0];
const favorites = (companion?.variants ?? []).map((variant) => ({
  skillId: formatSkillId(companion?.id ?? "thea", variant.id),
}));

let user: JwtPrivatePayloadType;
beforeAll(async () => {
  const account = await createTestUser(
    `favorites-batch-${crypto.randomUUID()}@example.com`,
    "Favorites batch tester",
  );
  if (!account.success) {
    throw new Error(account.message);
  }
  user = account.data.user;
});
afterAll(async () => {
  await db.delete(idempotentRequests).where(eq(idempotentRequests.userId, user.id));
  await db.delete(chatFavorites).where(eq(chatFavorites.userId, user.id));
  await deleteTestUser(user.id);
});

function call(
  key: string,
): Parameters<ReturnType<typeof createGenericHandler<CreateApiEndpointAny>>>[0] {
  return {
    data: { favorites },
    urlPathParams: {},
    locale: defaultLocale,
    logger,
    platform: Platform.NEXT_API,
    user,
    request: new NextRequest(
      "https://example.test/api/en-US/vibe/agent/skills/favorites/create-batch",
      { method: "POST", headers: { [IDEMPOTENCY_KEY_HEADER_NAME]: key } },
    ),
    toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
  };
}

describe("favorites batch create", () => {
  it("seeds every variant in one request and a resend replays without duplicates", async () => {
    expect(favorites.length).toBeGreaterThan(1);
    const handler = createGenericHandler<CreateApiEndpointAny>({
      endpoint,
      handler: ({ data, user: caller, logger: log, t, locale }) =>
        FavoritesCreateBatchRepository.createFavorites(
          data,
          caller,
          log,
          t,
          locale,
        ),
    });
    const key = crypto.randomUUID();

    const first = await handler(call(key));
    const rowsAfterFirst = await db
      .select({ skillId: chatFavorites.skillId, variantId: chatFavorites.variantId })
      .from(chatFavorites)
      .where(eq(chatFavorites.userId, user.id));

    expect(first).toMatchObject({ success: true });
    expect(rowsAfterFirst).toHaveLength(favorites.length);

    const resend = await handler(call(key));
    const rowsAfterResend = await db
      .select({ id: chatFavorites.id })
      .from(chatFavorites)
      .where(eq(chatFavorites.userId, user.id));

    expect(resend).toEqual(first);
    expect(rowsAfterResend).toHaveLength(favorites.length);
  });

  it("never stores the same entry twice, not even for two requests at once", async () => {
    const [first] = favorites;
    if (!first) {
      expect.unreachable("The companion needs a variant");
    }
    const { t } = createScopedTranslation.scopedT(defaultLocale);
    const create = (
      data: FavoriteCreateRequestOutput,
    ): ReturnType<typeof FavoritesCreateRepository.createFavorite> =>
      FavoritesCreateRepository.createFavorite(
        data,
        user,
        logger,
        t,
        defaultLocale,
      );
    const stored = async (): Promise<string[]> =>
      (
        await db
          .select({ slug: chatFavorites.slug })
          .from(chatFavorites)
          .where(eq(chatFavorites.userId, user.id))
      ).map((row) => row.slug);
    const before = await stored();

    const again = await create(first);
    expect(again.success && before.includes(again.data.id)).toBe(true);
    expect(await stored()).toHaveLength(before.length);

    const named = { ...first, customVariantName: "Mine" };
    const [one, two] = await Promise.all([create(named), create(named)]);
    expect(one.success && two.success && one.data.id === two.data.id).toBe(
      true,
    );
    expect(await stored()).toHaveLength(before.length + 1);

    const other = await create({ ...first, customVariantName: "Other" });
    expect(other.success).toBe(true);
    expect(await stored()).toHaveLength(before.length + 2);
  });

  it("stores a mode named only by its id like one sent with its selections", async () => {
    const variant = companion?.variants.at(-1);
    if (!companion || !variant) {
      expect.unreachable("The companion needs a variant");
    }
    const { t } = createScopedTranslation.scopedT(defaultLocale);
    const skillId = formatSkillId(companion.id, variant.id);
    const storedFor = async (
      data: FavoriteCreateRequestOutput,
    ): Promise<Partial<typeof chatFavorites.$inferSelect>> => {
      await db.delete(chatFavorites).where(eq(chatFavorites.userId, user.id));
      const created = await FavoritesCreateRepository.createFavorite(
        data,
        user,
        logger,
        t,
        defaultLocale,
      );
      expect(created.success).toBe(true);
      const [row] = await db
        .select({
          modelSelection: chatFavorites.modelSelection,
          imageVisionModelSelection: chatFavorites.imageVisionModelSelection,
          videoVisionModelSelection: chatFavorites.videoVisionModelSelection,
          audioVisionModelSelection: chatFavorites.audioVisionModelSelection,
        })
        .from(chatFavorites)
        .where(
          and(
            eq(chatFavorites.userId, user.id),
            eq(chatFavorites.variantId, variant.id),
          ),
        );
      return row ?? {};
    };

    const echoed = await storedFor({
      skillId,
      modelSelection: variant.modelSelection,
      imageVisionModelSelection: variant.imageVisionModelSelection,
      videoVisionModelSelection: variant.videoVisionModelSelection,
      audioVisionModelSelection: variant.audioVisionModelSelection,
    });
    expect(await storedFor({ skillId })).toEqual(echoed);
  });
});
