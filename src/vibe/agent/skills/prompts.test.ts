import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { DEFAULT_SKILLS } from "./config";
import { getBuiltInSkillPrompts } from "./prompts";
import { SkillsRepository } from "./repository";

describe("prompts of the built-in skills", () => {
  // Every turn, incognito included, and the skill's details read this answer.
  it("reach every reader through getSkillById", async () => {
    const guest = {
      isPublic: true as const,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    };
    const logger = createEndpointLogger(false, defaultLocale);
    for (const skill of DEFAULT_SKILLS) {
      for (const id of [
        skill.id,
        ...skill.variants.map((variant) => `${skill.id}__${variant.id}`),
      ]) {
        const answer = await SkillsRepository.getSkillById(
          { id },
          guest,
          logger,
          defaultLocale,
          "system-prompt",
        );
        const prompt = getBuiltInSkillPrompts(skill.id)?.systemPrompt;
        expect(prompt, id).toBeTruthy();
        expect(answer.success && answer.data.systemPrompt, id).toBe(
          prompt ?? "",
        );
      }
    }
  });

  it("are no part of what the browser gets with the skill list", () => {
    for (const skill of DEFAULT_SKILLS) {
      expect(Object.keys(skill), skill.id).not.toContain("systemPrompt");
      expect(Object.keys(skill), skill.id).not.toContain("companionPrompt");
    }
  });
});
