// oxlint-disable boilerplate/route-pattern -- Markdown endpoint serves raw Response, cannot use endpointsHandler
/**
 * Skill Skill Manifest - Dynamic Route
 * GET /api/[locale]/vibe/platforms/ai/skills/[skill-id]-skill.md
 *
 * Returns a per-skill manifest listing only the tools that skill
 * has configured in its availableTools list. For generic skills (no availableTools),
 * falls back to the full public-user tier.
 *
 * Examples:
 *   /api/en/vibe/platforms/ai/skills/research-agent-skill.md
 *   /api/en/vibe/platforms/ai/skills/writer-skill.md
 *
 * Returns 404 for unknown, admin-only, or instance-filtered skills.
 */

import type { CountryLanguage } from "../../../../core/i18n/core/config";
import { defaultLocale } from "../../../../core/i18n/core/config";
import { parseError } from "../../../../core/utils/parse-error";
import {
  generateSkillAiRunMarkdown,
  generateSkillSkillMarkdown,
  getSkillManifestCacheControl,
} from "../markdown-generator";

const CACHE_MAX_AGE = 300; // 5 minutes

type SegmentType = "skill" | "ai-run";

/**
 * Extract character ID and doc type from segments like:
 *   "research-agent-skill.md"  → { id: "research-agent", type: "skill" }
 *   "research-agent-ai-run.md" → { id: "research-agent", type: "ai-run" }
 */
function parseSkillSegment(
  segment: string | undefined,
): { id: string; type: SegmentType } | null {
  if (!segment) {
    return null;
  }
  if (segment.endsWith("-skill.md")) {
    const id = segment.slice(0, -"-skill.md".length);
    return id ? { id, type: "skill" } : null;
  }
  if (segment.endsWith("-ai-run.md")) {
    const id = segment.slice(0, -"-ai-run.md".length);
    return id ? { id, type: "ai-run" } : null;
  }
  return null;
}

export async function GET(
  // oxlint-disable-next-line no-unused-vars
  request: Request,
  {
    params,
  }: { params: Promise<{ locale: CountryLanguage; characterSkill: string }> },
): Promise<Response> {
  const { locale, characterSkill } = await params.catch(() => ({
    locale: defaultLocale,
    characterSkill: "",
  }));

  const parsed = parseSkillSegment(characterSkill);
  if (!parsed) {
    return new Response(
      "# Not Found\n\nInvalid file name. Expected `[skill-id]-skill.md` or `[skill-id]-ai-run.md`.",
      {
        status: 404,
        headers: { "Content-Type": "text/markdown; charset=utf-8" },
      },
    );
  }

  const { id: skillId, type: docType } = parsed;

  try {
    const markdown =
      docType === "ai-run"
        ? await generateSkillAiRunMarkdown(skillId, locale ?? defaultLocale)
        : await generateSkillSkillMarkdown(skillId, locale ?? defaultLocale);

    if (!markdown) {
      return new Response(
        `# Not Found\n\nSkill \`${skillId}\` does not exist, is admin-only, or is not publicly accessible.`,
        {
          status: 404,
          headers: { "Content-Type": "text/markdown; charset=utf-8" },
        },
      );
    }

    return new Response(markdown, {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Cache-Control": getSkillManifestCacheControl(CACHE_MAX_AGE),
        "X-Skill-Tier": docType === "ai-run" ? "skill-ai-run" : "skill",
        "X-Skill-Id": skillId,
      },
    });
  } catch (error) {
    const parsedErr = parseError(error);
    return new Response(
      `# Error\n\nFailed to generate \`${characterSkill}\`.\n\n\`\`\`\n${parsedErr.message}\n\`\`\``,
      {
        status: 500,
        headers: { "Content-Type": "text/markdown; charset=utf-8" },
      },
    );
  }
}
