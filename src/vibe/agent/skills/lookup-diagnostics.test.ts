import { expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";

import { SkillOwnershipType } from "./enum";

const select = mock(() => ({
  from: () => ({
    where: () => ({
      limit,
    }),
  }),
}));
const limit = mock<() => Promise<Array<{ ownershipType: string }>>>();
void mock.module("next-vibe/database", () => ({ db: { select } }));

it.each([
  {
    id: "missing-skill",
    loggedId: "missing-skill",
    idShape: "slug",
    hidden: null,
    variant: null,
  },
  {
    id: "private-skill__sample",
    loggedId: "private-skill",
    idShape: "slug",
    hidden: SkillOwnershipType.USER,
    variant: "sample",
  },
  {
    id: "invalid/?content=" + "x".repeat(2_000),
    loggedId: null,
    idShape: "other",
    hidden: null,
    variant: null,
  },
])(
  "keeps the public skill 404 and reports bounded $idShape diagnostics",
  async ({ id, loggedId, idShape, hidden, variant }) => {
    const { SkillsRepository } = await import("./repository");
    limit.mockResolvedValueOnce([]);
    limit.mockResolvedValueOnce(hidden ? [{ ownershipType: hidden }] : []);
    const warn = mock<EndpointLogger["warn"]>();
    const logger = { ...createEndpointLogger(false, defaultLocale), warn };
    const result = await SkillsRepository.getSkillById(
      { id },
      {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      logger,
      defaultLocale,
    );

    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    expect(warn).toHaveBeenCalledWith(
      "Skill lookup found no skill visible to this user",
      expect.objectContaining({
        skillId: loggedId,
        skillIdLength: loggedId?.length ?? id.length,
        idShape,
        existsHidden: hidden,
        variantId: variant,
        hasExplicitVariant: variant !== null,
      }),
    );
  },
);
