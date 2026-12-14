import { expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import * as accountAccess from "next-vibe/identity/auth/account-access";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";

import * as favoritesRepo from "../../../skills/favorites/repository";
import * as skillResolver from "../../../skills/resolver";
import { scopedTranslation } from "../../stream/i18n";
import { resolveModelSkill } from "./modality-resolver";

const { t } = scopedTranslation.scopedT(defaultLocale);
const guest = {
  isPublic: true as const,
  leadId: crypto.randomUUID(),
  roles: [],
};

// Prod 12-08 02:14: a guest's GLM turn called ai-run with the invented skill
// "manga-hunter" and read the refusal back as its tool result.
it("counts a model's invented skill as a model outcome and keeps other callers at warn", async () => {
  const lookup = spyOn(skillResolver, "resolveSkillVariant").mockResolvedValue(
    null,
  );
  try {
    for (const modelCaller of [true, false]) {
      const logger = createEndpointLogger(false, defaultLocale);
      const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
      const info = spyOn(logger, "info").mockImplementation(() => undefined);
      const result = await resolveModelSkill({
        model: undefined,
        skill: "manga-hunter",
        favoriteId: undefined,
        favoriteConfig: null,
        user: guest,
        locale: defaultLocale,
        logger,
        t,
        modelCaller,
      });
      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
      if (modelCaller) {
        expect(warn).not.toHaveBeenCalled();
        expect(info).toHaveBeenCalledWith(
          OperationalOutcome.MODEL_SKILL_LOOKUP_REFUSED,
          expect.objectContaining({
            reason: "[resolveModelSkill] Skill not found",
            skill: "manga-hunter",
          }),
        );
      } else {
        expect(warn).toHaveBeenCalledWith(
          "[resolveModelSkill] Skill not found",
          expect.objectContaining({ skill: "manga-hunter" }),
        );
      }
    }
  } finally {
    lookup.mockRestore();
  }
});

// Prod 2026-12-14 lBxFuSbES08I3irP: caller passed built-in skill-variant
// "thea__hacker" in favoriteId without a skill.
it("routes a built-in skill-variant passed in favoriteId through skill resolution", async () => {
  const suspendedCheck = spyOn(
    accountAccess,
    "isAgentAccessSuspended",
  ).mockResolvedValue(false);
  const favLookup = spyOn(
    favoritesRepo,
    "resolveFavoriteConfig",
  ).mockResolvedValue(null);
  const logger = createEndpointLogger(false, defaultLocale);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  try {
    const result = await resolveModelSkill({
      model: undefined,
      skill: undefined,
      favoriteId: "thea__hacker",
      favoriteConfig: null,
      user: {
        isPublic: false,
        id: crypto.randomUUID(),
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.CUSTOMER],
      },
      locale: defaultLocale,
      logger,
      t,
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.skill).toBe("thea__hacker");
    }
    expect(error).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      "[resolveModelSkill] Built-in skill passed as favoriteId, using it as the skill",
      expect.objectContaining({ favoriteId: "thea__hacker" }),
    );
  } finally {
    suspendedCheck.mockRestore();
    favLookup.mockRestore();
    error.mockRestore();
    info.mockRestore();
  }
});
