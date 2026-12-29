import "server-only";

import {
  loadSkillLandingPage as loadSkill,
  loadSkillPageMetadata as loadMetadata,
  resolveSkillLandingRequest,
  type SkillLandingPageData,
  type SkillPageProps,
} from "next-vibe/agent/skills/[id]/landing/loader";
import type {
  LeadMagnetConfigData,
  SkillFaqItem,
} from "next-vibe/agent/skills/[id]/landing/types";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { hreflangFor } from "next-vibe/core/i18n/core/seo-locales";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { JsonLdNode } from "next-vibe/ui/components/json-ld";

import { configScopedTranslation } from "@/env/i18n";
import {
  buildBreadcrumbList,
  organizationId,
  pageUrl,
  websiteId,
} from "@/seo/page-structured-data";

export { resolveSkillLandingRequest };

export async function loadSkillPageMetadata({
  params,
}: SkillPageProps): Promise<ReturnType<typeof metadataGenerator>> {
  const route = await params;
  const { t } = configScopedTranslation.scopedT(route.locale);
  return loadMetadata(route, t("appName"));
}

export function loadSkillLandingPage(
  request: Awaited<ReturnType<typeof resolveSkillLandingRequest>>,
): Promise<SkillLandingPageData> {
  return loadSkill(request, { loadLeadMagnetConfig, buildStructuredData });
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function loadLeadMagnetConfig(
  baseSkillId: string,
  logger: EndpointLogger,
): Promise<LeadMagnetConfigData | null> {
  // creatorProfile is only populated for USER-owned skills, so look up the
  // owner directly to handle PUBLIC-owned community skills too.
  try {
    const { db } = await import("next-vibe/database");
    const { leadMagnetConfigs } = await import("@/lead-magnet/db");
    const { customSkills } = await import("next-vibe/agent/skills/db");
    const { eq, or } = await import("drizzle-orm");
    const [skillRow] = await db
      .select({ userId: customSkills.userId })
      .from(customSkills)
      .where(
        UUID_RE.test(baseSkillId)
          ? or(
              eq(customSkills.id, baseSkillId),
              eq(customSkills.slug, baseSkillId),
            )
          : eq(customSkills.slug, baseSkillId),
      )
      .limit(1);
    if (!skillRow) {
      return null;
    }
    const [cfg] = await db
      .select({
        headline: leadMagnetConfigs.headline,
        buttonText: leadMagnetConfigs.buttonText,
        isActive: leadMagnetConfigs.isActive,
      })
      .from(leadMagnetConfigs)
      .where(eq(leadMagnetConfigs.userId, skillRow.userId))
      .limit(1);
    return cfg?.isActive
      ? { headline: cfg.headline, buttonText: cfg.buttonText }
      : null;
  } catch (error) {
    logger.warn("Skill page: loading lead magnet config failed", {
      error: parseError(error),
      page: "skill",
      skillId: baseSkillId,
    });
    return null;
  }
}

function buildStructuredData(
  locale: CountryLanguage,
  skillId: string,
  name: string,
  info: {
    description: string;
    skillsLabel: string;
    faq: SkillFaqItem[];
  },
): JsonLdNode {
  const path = `/skill/${encodeURIComponent(skillId)}`;
  const url = pageUrl(locale, path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      buildBreadcrumbList(locale, [
        { name: info.skillsLabel, path: "/skills" },
        { name, path },
      ]),
      {
        "@type": "WebPage",
        "@id": url,
        url,
        name,
        description: info.description,
        inLanguage: hreflangFor(locale),
        isPartOf: { "@id": websiteId(locale) },
        // A skill is a persona + prompt that runs on the platform, not an
        // installable app. CreativeWork, not SoftwareApplication: Google's
        // Software App rich result demands ratings we do not have.
        mainEntity: {
          "@type": "CreativeWork",
          "@id": `${url}#skill`,
          name,
          description: info.description,
          inLanguage: hreflangFor(locale),
          publisher: { "@id": organizationId(locale) },
        },
      },
      ...(info.faq.length > 0
        ? [
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              inLanguage: hreflangFor(locale),
              mainEntity: info.faq.map((item) => ({
                "@type": "Question",
                name: item.question,
                acceptedAnswer: { "@type": "Answer", text: item.answer },
              })),
            },
          ]
        : []),
    ],
  };
}
