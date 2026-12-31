/**
 * AI Skills Page
 * Standalone page for browsing AI skills.
 * Same content as the popover, but as a full page with back navigation.
 */

export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import type { SkillListResponseOutput } from "next-vibe/agent/skills/definition";
import {
  SkillCategory,
  SkillCategoryDB,
  type SkillCategoryValue,
  SkillSourceFilter,
} from "next-vibe/agent/skills/enum";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { JsonLd } from "next-vibe/ui/components/json-ld";
import { Link } from "next-vibe/ui/components/link";
import { Section } from "next-vibe/ui/components/section";
import { Span } from "next-vibe/ui/components/span";
import { H2, H3, P } from "next-vibe/ui/components/typography";
import { getEndpointHref } from "next-vibe/unified-ui/hooks/navigation-url-state";
import type { JSX } from "react";

import { buildBreadcrumbTrail } from "@/_pages/(unbottled)/story/_shared/breadcrumbs";
import { GuideCardGrid } from "@/_pages/(unbottled)/story/blog/guide-links";
import { TOPIC_HUB_PATHS } from "@/_pages/(unbottled)/story/blog/topics";
import { configScopedTranslation } from "@/env/i18n";
import { getReferralRateParams } from "@/referral/config";
import type { BlogPostSlug } from "@/seo/blog-posts";
import { buildFaqStructuredData } from "@/seo/faq-structured-data";
import { buildBreadcrumbList, buildItemList } from "@/seo/page-structured-data";

import { scopedTranslation } from "./i18n";
import { SkillsPageClient } from "./page-client";

interface SkillsPageProps {
  params: Promise<{ locale: CountryLanguage }>;
}

export async function generateMetadata({
  params,
}: SkillsPageProps): Promise<Metadata> {
  const { locale } = await params;
  const { t: translate } = scopedTranslation.scopedT(locale);
  const rates = getReferralRateParams(locale);
  const t: typeof translate = (key, values) =>
    translate(key, { ...rates, ...values });
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  return metadataGenerator(locale, {
    path: "skills",
    title: t("meta.title", { appName }),
    description: t("meta.description"),
    category: t("meta.category"),
    imageAlt: t("meta.imageAlt", { appName }),
    keywords: [t("meta.keywords", { appName })],
  });
}

export interface SkillsPageData {
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
  /** Where "Create a skill" leads before the list can open its form. */
  createHref: string;
  /** Built-in skills resolved server-side so the list paints on first load. */
  initialData: SkillListResponseOutput | undefined;
  builtIn: SkillDirectoryEntry[];
  community: SkillDirectoryEntry[];
}

interface SkillDirectoryEntry {
  id: string;
  name: string;
  tagline: string;
  category: typeof SkillCategoryValue;
}

/** Directory order: everyday helpers first, edgy characters last. */
const CATEGORY_ORDER: readonly (typeof SkillCategoryValue)[] = [
  SkillCategory.COMPANION,
  SkillCategory.ASSISTANT,
  SkillCategory.CODING,
  SkillCategory.WRITING,
  SkillCategory.CREATIVE,
  SkillCategory.ANALYSIS,
  SkillCategory.EDUCATION,
  SkillCategory.ROLEPLAY,
  SkillCategory.CONTROVERSIAL,
  ...SkillCategoryDB,
].filter((category, index, all) => all.indexOf(category) === index);

/** Guides that match what people do with skills: characters and writing. */
const SKILL_GUIDES: readonly BlogPostSlug[] = [
  "ai-roleplay-without-filter",
  "character-ai-alternatives",
  "uncensored-ai-writer",
  "skill-sharing-economy",
  "best-uncensored-llm",
  "venice-ai-alternatives",
];

export async function tanstackLoader({
  params,
}: SkillsPageProps): Promise<SkillsPageData> {
  const { locale } = await params;
  const logger = createEndpointLogger(false, locale);

  const user = await AuthRepository.getAuthMinimalUser(
    [UserRole.PUBLIC, UserRole.CUSTOMER],
    { platform: Platform.NEXT_PAGE, locale },
    logger,
  );

  // Dynamic import: the skills repository's import tree cycles when pulled
  // in at page module top-level (same reason skills-content is lazy).
  const { SkillsRepository } =
    await import("next-vibe/agent/skills/repository");
  const { default: createSkill } =
    await import("next-vibe/agent/skills/create/definition");
  const [skills, community] = await Promise.all([
    SkillsRepository.getSkills(
      { sourceFilter: SkillSourceFilter.BUILT_IN },
      user,
      logger,
      locale,
      Platform.NEXT_PAGE,
    ),
    SkillsRepository.listPublishedCommunitySkillPages(logger, locale),
  ]);

  return {
    locale,
    user,
    platform: Platform.NEXT_PAGE,
    createHref:
      (!user.isPublic &&
        getEndpointHref(
          createSkill.POST,
          {},
          { pathname: `/${locale}/skills`, locale },
        )) ||
      `/${locale}/user/signup`,
    initialData: skills.success ? skills.data : undefined,
    builtIn: SkillsRepository.listPublicDefaultSkillPages(locale),
    community: community.success
      ? community.data
          .map(({ id, name, tagline, category }) => ({
            id,
            name,
            tagline,
            category,
          }))
          .toSorted((a, b) => a.name.localeCompare(b.name, locale))
      : [],
  };
}

/** Skill page path for the structured-data item list. */
function toListItem({ id, name }: SkillDirectoryEntry): {
  path: string;
  name: string;
} {
  return { path: `/skill/${encodeURIComponent(id)}`, name };
}

export function TanstackPage(data: SkillsPageData): JSX.Element {
  const { locale } = data;
  const { t: translate } = scopedTranslation.scopedT(locale);
  const rates = getReferralRateParams(locale);
  const t: typeof translate = (key, values) =>
    translate(key, { ...rates, ...values });
  const crumbs = [{ name: t("breadcrumb"), path: "/skills" }];

  // Every skill the page lists (built-in by category, then published
  // community skills) for the ItemList. The visible list is the widget,
  // which server-renders the built-in skills as links to /skill/<id>.
  const listItems = [
    ...CATEGORY_ORDER.flatMap((category) =>
      data.builtIn.filter((entry) => entry.category === category),
    ),
    ...data.community,
  ].map(toListItem);

  const faq = (["what", "model", "cost", "build"] as const).map((key) => ({
    question: t(`faq.${key}.q`),
    answer: t(`faq.${key}.a`),
  }));
  const more = [
    {
      href: `/${locale}/story/build-a-skill`,
      title: t("more.build.title"),
      body: t("more.build.body"),
    },
    {
      href: `/${locale}/models/guide`,
      title: t("more.guide.title"),
      body: t("more.guide.body"),
    },
    {
      href: `/${locale}/models`,
      title: t("more.models.title"),
      body: t("more.models.body"),
    },
    {
      href: `/${locale}${TOPIC_HUB_PATHS.uncensored}`,
      title: t("more.uncensored.title"),
      body: t("more.uncensored.body"),
    },
  ];

  return (
    <>
      <JsonLd
        id="skills-structured-data"
        data={{
          "@context": "https://schema.org",
          "@graph": [
            buildBreadcrumbList(locale, crumbs),
            buildItemList(locale, listItems),
          ],
        }}
      />
      <JsonLd id="skills-faq" data={buildFaqStructuredData(faq)} />
      <SkillsPageClient
        {...data}
        breadcrumbs={buildBreadcrumbTrail(locale, crumbs)}
        after={
          <Div className="mt-12 flex flex-col gap-12">
            <Section>
              <H2 className="mb-4 border-none p-0 text-xl font-semibold tracking-tight">
                {t("more.title")}
              </H2>
              <Div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {more.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex h-full flex-col rounded-xl border bg-card p-4 transition-colors hover:border-primary/40"
                  >
                    <H3 className="m-0 text-base font-semibold">
                      {item.title}
                    </H3>
                    <P className="mt-2 mb-0 text-sm leading-relaxed text-muted-foreground">
                      {item.body}
                    </P>
                    <Span className="mt-auto pt-3 text-primary">
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </Span>
                  </Link>
                ))}
              </Div>
            </Section>
            <Section>
              <H2 className="mb-4 border-none p-0 text-xl font-semibold tracking-tight">
                {t("faq.title")}
              </H2>
              <Div className="grid gap-6 sm:grid-cols-2">
                {faq.map((item) => (
                  <Div key={item.question}>
                    <H3 className="m-0 text-base font-semibold">
                      {item.question}
                    </H3>
                    <P className="mt-2 mb-0 text-sm leading-relaxed text-muted-foreground">
                      {item.answer}
                    </P>
                  </Div>
                ))}
              </Div>
            </Section>
            <Section>
              <H2 className="mb-4 border-none p-0 text-xl font-semibold tracking-tight">
                {t("guides.title")}
              </H2>
              <GuideCardGrid locale={locale} slugs={SKILL_GUIDES} />
            </Section>
          </Div>
        }
      />
    </>
  );
}

export default async function SkillsPage({
  params,
}: SkillsPageProps): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
