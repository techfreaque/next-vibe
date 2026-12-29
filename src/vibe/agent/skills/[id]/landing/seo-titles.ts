/**
 * Pure metadata map for built-in specialized AI agent landing pages.
 * Kept out of loader.ts (which is server-only) so blog related-skill cards,
 * hub pages and /llms.txt share the exact same priority list and localized
 * SEO titles without pulling repositories or system prompts into client bundles.
 */

/**
 * Built-in skills with a hand-written search title (page i18n `seoTitles`):
 * the 14 high-demand "<job> AI agent" pages. Everything else gets
 * "<name>: <role>".
 */
export const SEO_TITLE_KEYS = {
  "uncensored-agent": "uncensoredAgent",
  "uncensored-coder": "uncensoredCoder",
  "fanfic-writer": "fanficWriter",
  "game-master": "gameMaster",
  "contract-reviewer": "contractReviewer",
  coder: "coder",
  "legal-assistant": "legalAssistant",
  "financial-advisor": "financialAdvisor",
  "business-advisor": "businessAdvisor",
  "health-wellness": "healthWellness",
  hacker: "hacker",
  "uncensored-writer": "uncensoredWriter",
  "roleplay-skill": "roleplaySkill",
  "devils-advocate": "devilsAdvocate",
} as const;

export type SeoTitleSkillId = keyof typeof SEO_TITLE_KEYS;

export const PRIORITY_SKILL_IDS: readonly SeoTitleSkillId[] = [
  "uncensored-agent",
  "uncensored-coder",
  "fanfic-writer",
  "game-master",
  "contract-reviewer",
  "coder",
  "legal-assistant",
  "financial-advisor",
  "business-advisor",
  "health-wellness",
  "hacker",
  "uncensored-writer",
  "roleplay-skill",
  "devils-advocate",
];

export function isSeoTitleSkillId(id: string): id is SeoTitleSkillId {
  return Object.hasOwn(SEO_TITLE_KEYS, id);
}

/** First paragraph of a skill description (the rest is the "About" story). */
export function firstParagraph(text: string | null | undefined): string {
  return (text ?? "").trim().split(/\n\s*\n/u)[0] ?? "";
}
