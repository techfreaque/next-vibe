/**
 * Prompts of the built-in skills, server only.
 *
 * The chat page needs every built-in skill's name, icon and models, and used
 * to download all of their prompts with them. A prompt is read by the model
 * and by a person who opens the skill's details or edits a copy; both get it
 * from the server (GET /skills/[id]).
 */

import "server-only";

import { DEFAULT_SKILL_PROMPTS } from "@/generated/skills/prompts";

/** The texts of a built-in skill, in `skill.prompt.ts` next to its `skill.ts`. */
export interface SkillPrompts {
  systemPrompt: string;
  /** Short soul fragment (50-200 tokens) prepended to sub-agent system prompt when this companion invokes ai-run. */
  companionPrompt?: string;
}

/** The prompts of a built-in skill, or null for any other id. */
export function getBuiltInSkillPrompts(skillId: string): SkillPrompts | null {
  return DEFAULT_SKILL_PROMPTS.get(skillId) ?? null;
}
