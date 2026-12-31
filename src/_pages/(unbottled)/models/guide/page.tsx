/**
 * Public task-to-model guide: /[locale]/models/guide
 * Maps everyday tasks (animate a photo, edit an image, uncensored fiction,
 * roleplay, coding, research, music & voice) to live catalog models with
 * current credit prices and direct launch links.
 */

import type { Metadata } from "next";
import { getEnvAvailability } from "next-vibe/agent/availability/env-availability";
import {
  buildModelGuideData,
  MODEL_GUIDE_PATH,
  type ModelGuidePageData,
} from "next-vibe/agent/models/public-catalog/guide-data";
import {
  ModelIcon,
  TierBadge,
} from "next-vibe/agent/models/public-catalog/model-badges";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { Sparkles } from "next-vibe/ui/components/icons/Sparkles";
import { JsonLd } from "next-vibe/ui/components/json-ld";
import { Link } from "next-vibe/ui/components/link";
import { Section } from "next-vibe/ui/components/section";
import { Span } from "next-vibe/ui/components/span";
import { H2, H3, P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { configScopedTranslation } from "@/env/i18n";
import { buildBreadcrumbList } from "@/seo/page-structured-data";

import { buildBreadcrumbTrail } from "../../story/_shared/breadcrumbs";
import { CardLink, PageHero } from "../../story/_shared/marketing";
import { SITE_CONTAINER } from "../../story/constants";
import {
  ModelApiDocsLink,
  ModelPricingLink,
} from "../_shared/model-research-links";
import { scopedTranslation } from "./i18n";

export const dynamic = "force-static";
export const revalidate = 3600;

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  return metadataGenerator(locale, {
    path: MODEL_GUIDE_PATH.slice(1),
    title: t("meta.title", { appName }),
    description: t("meta.description", { appName }),
    category: t("meta.category"),
    imageAlt: t("meta.imageAlt", { appName }),
    keywords: [t("meta.keywords", { appName })],
  });
}

export async function tanstackLoader({
  params,
}: Props): Promise<ModelGuidePageData> {
  const { locale } = await params;
  const availability = await getEnvAvailability();
  return buildModelGuideData(locale, availability);
}

export function TanstackPage(data: ModelGuidePageData): JSX.Element {
  const { locale, sections, totalCatalogModels } = data;
  const { t } = scopedTranslation.scopedT(locale);
  const crumbs = [
    { name: t("breadcrumb.models"), path: "/models" },
    { name: t("breadcrumb.guide"), path: MODEL_GUIDE_PATH },
  ];

  return (
    <>
      <JsonLd
        id="model-guide-structured-data"
        data={{
          "@context": "https://schema.org",
          ...buildBreadcrumbList(locale, crumbs),
        }}
      />
      <PageHero
        title={t("hero.title")}
        subtitle={t("hero.subtitle")}
        breadcrumbs={buildBreadcrumbTrail(locale, crumbs)}
      />
      <Div className={cn(SITE_CONTAINER, "flex flex-col gap-10 pb-16")}>
        <Div className="flex flex-wrap gap-x-6 border-b border-border pb-4">
          <ModelPricingLink locale={locale} />
          <ModelApiDocsLink locale={locale} />
          <CardLink
            href={`/${locale}/models`}
            label={t("actions.browseAll", { count: totalCatalogModels })}
          />
          <CardLink
            href={`/${locale}/models/compare`}
            label={t("actions.compareModels")}
          />
        </Div>

        <Div className="rounded-xl border border-primary/20 bg-primary/5 p-5">
          <Div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <Div>
              <H2 className="m-0 border-none p-0 text-base font-semibold text-foreground">
                {t("tip.title")}
              </H2>
              <P className="mt-1.5 mb-0 text-sm leading-relaxed text-muted-foreground">
                {t("tip.body")}
              </P>
            </Div>
          </Div>
        </Div>

        <Div className="flex flex-wrap gap-2">
          {sections.map((section) => (
            <Link
              key={section.id}
              href={`#${section.id}`}
              className="rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
            >
              {t(`tasks.${section.id}.title`)}
            </Link>
          ))}
        </Div>

        <Div className="flex flex-col gap-12">
          {sections.map((section) => (
            <Section
              key={section.id}
              id={section.id}
              data-task-guide={section.id}
              className="scroll-mt-24 border-t border-border pt-8 first:border-t-0 first:pt-0"
            >
              <Div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <Div className="max-w-2xl">
                  <H2 className="m-0 border-none p-0 text-2xl font-semibold tracking-tight text-foreground">
                    {t(`tasks.${section.id}.title`)}
                  </H2>
                  <P className="mt-2 mb-0 text-base leading-relaxed text-muted-foreground">
                    {t(`tasks.${section.id}.summary`)}
                  </P>
                  <P className="mt-1.5 mb-0 text-sm leading-relaxed text-muted-foreground">
                    {t(`tasks.${section.id}.how`)}
                  </P>
                </Div>
                <Link
                  href={section.actionHref}
                  className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/15 sm:self-auto"
                >
                  <Span>{t(`tasks.${section.id}.cta`)}</Span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Div>

              <Div className="mt-5 grid gap-4 md:grid-cols-3">
                {section.picks.map((pick) => (
                  <Div
                    key={pick.id}
                    data-guide-pick={pick.id}
                    className="flex flex-col rounded-xl border border-border bg-card p-4"
                  >
                    <Div className="flex items-start justify-between gap-2">
                      <Span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        {t(`roles.${pick.role}`)}
                      </Span>
                      <TierBadge content={pick.content} locale={locale} />
                    </Div>

                    <Div className="mt-3 flex items-center gap-3">
                      <ModelIcon facts={{ icon: pick.icon }} size="sm" />
                      <Div className="min-w-0">
                        <H3 className="m-0 truncate text-base font-semibold text-foreground">
                          <Link
                            href={pick.modelPageHref}
                            className="hover:text-primary hover:underline"
                          >
                            {pick.name}
                          </Link>
                        </H3>
                        <P className="m-0 text-xs text-muted-foreground">
                          {pick.labName}
                        </P>
                      </Div>
                    </Div>

                    <P className="mt-3 mb-0 text-sm font-medium tabular-nums text-foreground">
                      {pick.priceLabel}
                    </P>

                    <Div className="mt-auto flex flex-wrap items-center gap-3 pt-4 text-sm">
                      <Link
                        href={pick.tryHref}
                        className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
                      >
                        <Span>{t("actions.tryModel")}</Span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href={pick.modelPageHref}
                        className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                      >
                        {t("actions.details")}
                      </Link>
                    </Div>
                  </Div>
                ))}
              </Div>
            </Section>
          ))}
        </Div>
      </Div>
    </>
  );
}

export default async function ModelGuidePage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
