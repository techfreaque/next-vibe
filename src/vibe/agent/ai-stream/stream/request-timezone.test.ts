import { expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";

import { parseSkillId } from "../../chat/slugify";
import { LEGACY_NO_SKILL_SLUG, NO_SKILL_ID } from "../../skills/constants";
import { SkillCategory, SkillOwnershipType } from "../../skills/enum";
import definitions from "./definition";

it("defaults an omitted timezone without filling missing chat identity fields", () => {
  const sample = definitions.POST.examples.requests.default;
  const { timezone, rootFolderId, threadId, ...input } = sample;
  const schema = definitions.POST.requestSchema;

  expect(schema.safeParse({ ...input, rootFolderId, threadId })).toMatchObject({
    success: true,
    data: { timezone: "UTC" },
  });
  expect(schema.safeParse(sample)).toMatchObject({
    success: true,
    data: { timezone },
  });
  expect(schema.safeParse(input).success).toBe(false);
});

it("accepts legacy no-skill selections without changing explicit skill IDs", () => {
  const sample = definitions.POST.examples.requests.default;
  for (const skill of [null, "enums.skill.none", NO_SKILL_ID]) {
    expect(
      definitions.POST.requestSchema.safeParse({ ...sample, skill }),
    ).toMatchObject({
      success: true,
      data: { skill: NO_SKILL_ID },
    });
  }
  expect(parseSkillId("enums.skill.none")).toEqual({
    skillId: NO_SKILL_ID,
    variantId: null,
  });
  for (const skill of [LEGACY_NO_SKILL_SLUG, "thea__brilliant"]) {
    expect(
      definitions.POST.requestSchema.safeParse({ ...sample, skill }),
    ).toMatchObject({
      success: true,
      data: { skill },
    });
  }
  expect(parseSkillId("thea__brilliant")).toEqual({
    skillId: "thea",
    variantId: "brilliant",
  });
});

it("uses the legacy slug as a fallback without replacing a visible custom skill", async () => {
  const customSkill = {
    id: crypto.randomUUID(),
    slug: LEGACY_NO_SKILL_SLUG,
    userId: crypto.randomUUID(),
    name: "Custom selection",
    category: SkillCategory.CODING,
    ownershipType: SkillOwnershipType.PUBLIC,
    variants: null,
  };
  const limit = mock((): Promise<(typeof customSkill)[]> =>
    Promise.resolve([]),
  );
  const where = mock(() =>
    Object.assign(Promise.resolve([{ count: 0 }]), { limit }),
  );
  const from = (): { where: typeof where } => ({ where });
  const select = (): { from: typeof from } => ({ from });
  void mock.module("next-vibe/database", () => ({
    db: { select },
  }));
  const { SkillsRepository } = await import("../../skills/repository");
  const user: JWTPublicPayloadType = {
    isPublic: true,
    leadId: crypto.randomUUID(),
    roles: [],
  };
  const logger = createEndpointLogger(false, defaultLocale);
  const lookup = (): ReturnType<typeof SkillsRepository.getSkillById> =>
    SkillsRepository.getSkillById(
      { id: LEGACY_NO_SKILL_SLUG },
      user,
      logger,
      defaultLocale,
    );
  expect(await lookup()).toMatchObject({
    success: true,
    data: { internalId: null, name: null },
  });
  limit.mockResolvedValueOnce([customSkill]);
  expect(await lookup()).toMatchObject({
    success: true,
    data: { internalId: customSkill.id, name: customSkill.name },
  });
  expect(
    await SkillsRepository.filterResolvableSkillIds(
      [LEGACY_NO_SKILL_SLUG],
      user,
    ),
  ).toContain(LEGACY_NO_SKILL_SLUG);
});
