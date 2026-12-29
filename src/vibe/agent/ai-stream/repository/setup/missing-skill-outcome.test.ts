import { expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import * as accountAccess from "next-vibe/identity/auth/account-access";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";

import * as favoritesRepo from "../../../skills/favorites/repository";
import * as skillResolver from "../../../skills/resolve/resolver";
import { scopedTranslation } from "../../stream/i18n";
import { resolveModelSkill } from "../model-choice/modality-resolver";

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
      expect(httpFailureSource(result)).toEqual({
        stage: "handler-result",
        denialCode: "model-source-skill-not-found",
        evidence: { requestedVariant: false },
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

// Prod 2-sPL7igmwHUOJoE: the refusal spoke of --skill and --favoriteId and
// named no skill; the shown name of a skill or a favorite's slug was refused.
it("runs the skill a shown name stands for and names real skills otherwise", async () => {
  const base = {
    model: undefined,
    favoriteId: undefined,
    favoriteConfig: null,
    user: guest,
    locale: defaultLocale,
    logger: createEndpointLogger(false, defaultLocale),
    t,
    modelCaller: true,
  };
  const named = await resolveModelSkill({ ...base, skill: "Skill Creator" });
  expect(named.success && named.data.skill).toBe("skill-creator");

  const missing = await resolveModelSkill({ ...base, skill: "code-wizard" });
  expect(missing.success).toBe(false);
  if (!missing.success) {
    expect(missing.message).toContain(
      "There is no skill 'code-wizard'. Skills you can use: coder",
    );
    expect(missing.message).toContain("The skills tool");
    expect(missing.message).not.toContain("--");
  }
});

it("takes a favorite's slug passed as skill as that favorite", async () => {
  const suspension = spyOn(
    accountAccess,
    "isAgentAccessSuspended",
  ).mockResolvedValue(false);
  const lookup = spyOn(
    favoritesRepo,
    "resolveFavoriteConfig",
  ).mockImplementation((id) =>
    Promise.resolve(
      id === "my-cheap-one"
        ? favoritesRepo.buildFavoriteConfig({ id: "my-cheap-one", skillId: "skill-creator" })
        : null,
    ),
  );
  const favorite = spyOn(skillResolver, "resolveFavorite").mockResolvedValue(
    null,
  );
  try {
    await resolveModelSkill({
      model: undefined,
      skill: "my-cheap-one",
      favoriteId: undefined,
      favoriteConfig: null,
      user: {
        isPublic: false,
        id: crypto.randomUUID(),
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.CUSTOMER],
      },
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      t,
      modelCaller: true,
    });
    expect(favorite.mock.calls[0]?.[0]).toBe("my-cheap-one");
  } finally {
    lookup.mockRestore();
    favorite.mockRestore();
    suspension.mockRestore();
  }
});

it("identifies a missing favorite without adding its identifier to the receipt", async () => {
  const suspension = spyOn(accountAccess, "isAgentAccessSuspended")
    .mockResolvedValue(false);
  const favorite = spyOn(skillResolver, "resolveFavorite").mockResolvedValue(null);
  try {
    const result = await resolveModelSkill({
      model: undefined,
      skill: undefined,
      favoriteId: crypto.randomUUID(),
      favoriteConfig: null,
      user: {
        isPublic: false,
        id: crypto.randomUUID(),
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.CUSTOMER],
      },
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      t,
      modelCaller: true,
    });
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    expect(httpFailureSource(result)).toEqual({
      stage: "handler-result",
      denialCode: "model-source-favorite-not-found",
    });
  } finally {
    favorite.mockRestore();
    suspension.mockRestore();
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
