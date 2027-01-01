import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { appGlyphTone } from "next-vibe/help-tool/shell/app-tones";
import { launcherGroupOrder } from "next-vibe/help-tool/shell/apps";
import { scopedTranslation as launcherTranslation } from "next-vibe/help-tool/shell/i18n";
import { LauncherAppTile } from "next-vibe/help-tool/shell/launcher";
import { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { ArrowDown } from "next-vibe/ui/components/icons/ArrowDown";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { Server } from "next-vibe/ui/components/icons/Server";
import { JsonLd, type JsonLdNode } from "next-vibe/ui/components/json-ld";
import { Link } from "next-vibe/ui/components/link";
import { Nav } from "next-vibe/ui/components/nav";
import { Section } from "next-vibe/ui/components/section";
import { Span } from "next-vibe/ui/components/span";
import { H1, H2, H3, H4, P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { JSX } from "react";

import { STORY_DEMO_VISITOR } from "@/_pages/_components/samples/demo-visitor";
import { configScopedTranslation } from "@/env/i18n";
import { scopedTranslation as productsTranslation } from "@/products/i18n";
import { ProductIds, productsRepository } from "@/products/platform-products";
import { buildBusinessStructuredData } from "@/seo/page-structured-data";
import { PROFILE_COUNTRIES } from "@/tax/compliance/profiles";

import { ContactFormSection } from "../_components/contact-form-section";
import {
  CONTAINER,
  Cta,
  CtaRow,
  Eyebrow,
  PageSection,
} from "../_shared/marketing";
import {
  BUSINESS_APP_GROUPS,
  type BusinessApp,
  businessApps,
} from "./business-apps";
import type { BusinessDemo } from "./demo-data";
import { BusinessDemoWidget } from "./demo-widget";
import { scopedTranslation } from "./i18n";

export const dynamic = "force-static";
export const revalidate = 3600;

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

interface BusinessPageData {
  locale: CountryLanguage;
  structuredData: JsonLdNode;
}

export async function tanstackLoader({
  params,
}: Props): Promise<BusinessPageData> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  return {
    locale,
    structuredData: buildBusinessStructuredData({
      locale,
      description: t("meta.description"),
    }),
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  return metadataGenerator(locale, {
    path: "story/business",
    title: t("meta.title", { appName: configT("appName") }),
    category: t("meta.category"),
    description: t("meta.description"),
    imageAlt: configT("appName"),
    keywords: [
      t("meta.category"),
      ...BUSINESS_APP_GROUPS.map(({ id }) => t(`groups.${id}.label`)),
    ],
  });
}

function SamplePanel({
  app,
  demo,
  locale,
}: {
  app: BusinessApp;
  demo: BusinessDemo;
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div
      id={`app-${app.key}`}
      tabIndex={-1}
      className="min-w-0 scroll-mt-24 overflow-hidden rounded-xl border border-border bg-card shadow-sm target:border-primary/60 target:ring-2 target:ring-primary/30 focus-visible:outline-2 focus-visible:outline-primary"
    >
      <Div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-border bg-muted/30 px-4 py-3 sm:px-5">
        <H4 className="flex min-w-0 items-center gap-2 text-base font-semibold">
          <Icon
            icon={app.icon}
            className={cn("size-5 shrink-0", appGlyphTone(app.key))}
          />
          {app.label}
        </H4>
        <Span className="text-xs text-muted-foreground">
          {t("workflow.sample")}
        </Span>
      </Div>
      <Div className="grid min-w-0 gap-2 border-b border-border bg-muted/15 px-4 py-4 sm:px-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-8">
        <Div>
          <P className="text-xl font-semibold tracking-tight text-balance">
            {t(`features.${demo}.title`)}
          </P>
          <P className="mt-1 text-sm font-medium leading-relaxed">
            {t(`features.${demo}.subline`)}
          </P>
        </Div>
        <Div>
          <P className="text-sm leading-relaxed text-muted-foreground">
            {t(`features.${demo}.body`)}
          </P>
          <Link
            href={`#sample-${demo}`}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            {t(`features.${demo}.cta`)}
            <ArrowRight className="size-4 shrink-0" />
          </Link>
        </Div>
      </Div>
      <Div
        id={`sample-${demo}`}
        tabIndex={-1}
        className="min-w-0 scroll-mt-24 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary"
      >
        <BusinessDemoWidget demo={demo} locale={locale} />
      </Div>
    </Div>
  );
}

export function TanstackPage({
  locale,
  structuredData,
}: BusinessPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: launcherT } = launcherTranslation.scopedT(locale);
  const apps = businessApps(locale);
  const launcherGroups = launcherGroupOrder.flatMap((group) => {
    const groupApps = apps.filter((app) => app.launcherGroup === group);
    return groupApps.length > 0 ? [{ group, apps: groupApps }] : [];
  });
  const intlLocale = toIntlLocale(locale);
  const countries = new Intl.DisplayNames(intlLocale, { type: "region" });
  const countryList = new Intl.ListFormat(intlLocale).format(
    PROFILE_COUNTRIES.filter((country) => country !== "XX").map(
      (country) => countries.of(country) ?? country,
    ),
  );
  const { t: productT } = productsTranslation.scopedT(locale);
  const starter = productsRepository.getProduct(
    ProductIds.SUBSCRIPTION,
    locale,
  );
  const price = new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency: starter.currency,
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
    currencyDisplay: starter.currency === "USD" ? "code" : "symbol",
  }).format(starter.price);
  return (
    <Div className="min-w-0 bg-background">
      <JsonLd id="business-software" data={structuredData} />
      <Div className="border-b border-border bg-muted/30">
        <Div className={`${CONTAINER} min-w-0 py-10 md:py-14`}>
          <Div className="max-w-3xl">
            <Eyebrow>{t("hero.label")}</Eyebrow>
            <H1 className="mt-4 text-4xl font-semibold tracking-tight text-balance md:text-6xl md:leading-[1.05]">
              {t("hero.title")}
            </H1>
            <P className="mt-5 max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground">
              {t("hero.subtitle")}
            </P>
            <CtaRow className="mt-7">
              <Cta
                href="#workflow"
                label={t("hero.demo")}
                icon={ArrowDown}
                arrow={false}
              />
              <Cta href="#start" label={t("hero.start")} variant="secondary" />
            </CtaRow>
          </Div>
          <Nav
            id="business-apps"
            aria-label={launcherT("apps")}
            className="mt-10 min-w-0 scroll-mt-24 overflow-hidden rounded-xl border border-border bg-background shadow-sm"
          >
            <Div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-border bg-card px-4 py-3 sm:px-5">
              <Span className="text-sm font-semibold">{launcherT("apps")}</Span>
              <Span className="text-xs text-muted-foreground">
                {t("launcher.hint")}
              </Span>
            </Div>
            <Div className="flex flex-wrap gap-x-8 gap-y-5 bg-muted/30 px-2 py-4 sm:p-5">
              {launcherGroups.map(({ group, apps: groupApps }) => (
                <Div
                  key={group}
                  data-business-launcher-group={group}
                  className="flex w-full min-w-0 flex-col gap-2 sm:w-auto"
                >
                  <Div className="flex items-center gap-3 px-1.5">
                    <H2 className="m-0 border-none p-0 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      {launcherT(`launcherGroups.${group}`)}
                    </H2>
                    <Div className="h-px flex-1 bg-border sm:hidden" />
                  </Div>
                  <Div className="grid grid-cols-3 gap-x-2 gap-y-3 sm:auto-cols-[5.75rem] sm:grid-flow-col sm:grid-cols-none">
                    {groupApps.map((app) => (
                      <LauncherAppTile
                        key={app.key}
                        app={app}
                        href={`#app-${app.key}`}
                      />
                    ))}
                  </Div>
                </Div>
              ))}
            </Div>
          </Nav>
        </Div>
      </Div>

      <PageSection
        id="workflow"
        className="md:py-14"
        title={t("workflow.title")}
        intro={t("workflow.intro")}
      >
        <Div className="flex flex-col gap-14 md:gap-20">
          {BUSINESS_APP_GROUPS.map((group) => {
            const groupApps = group.apps.flatMap(
              (key) => apps.find((app) => app.key === key) ?? [],
            );
            return (
              <Section
                key={group.id}
                id={`group-${group.id}`}
                aria-labelledby={`group-${group.id}-title`}
                className="flex min-w-0 scroll-mt-24 flex-col gap-6"
              >
                <Div className="max-w-2xl">
                  <Span className="text-xs font-semibold tracking-wide text-primary uppercase">
                    {t(`groups.${group.id}.label`)}
                  </Span>
                  <H3
                    id={`group-${group.id}-title`}
                    className="mt-2 text-2xl font-semibold tracking-tight text-balance md:text-3xl"
                  >
                    {t(`groups.${group.id}.title`)}
                  </H3>
                  <P className="mt-2 leading-relaxed text-pretty text-muted-foreground">
                    {t(`groups.${group.id}.intro`)}
                  </P>
                </Div>
                {groupApps.map((app) => (
                  <SamplePanel
                    key={app.key}
                    app={app}
                    demo={app.demo}
                    locale={locale}
                  />
                ))}
              </Section>
            );
          })}
        </Div>
      </PageSection>

      <PageSection tone="muted" id="coverage" title={t("coverage.title")}>
        <Div className="grid gap-4 md:grid-cols-3">
          {(["tax", "einvoice", "banks"] as const).map((topic) => (
            <Div
              key={topic}
              className="min-w-0 rounded-xl border border-border bg-card p-5 md:p-6"
            >
              <H3 className="text-lg font-semibold">
                {t(`coverage.${topic}.title`)}
              </H3>
              <P className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {topic === "tax"
                  ? t("coverage.tax.body", { countries: countryList })
                  : t(`coverage.${topic}.body`)}
              </P>
            </Div>
          ))}
        </Div>
      </PageSection>

      <PageSection id="start" title={t("start.title")} intro={t("start.intro")}>
        <Div className="grid gap-4 md:grid-cols-2">
          <Div className="rounded-xl border border-border bg-card p-5 md:p-7">
            <H3 className="text-xl font-semibold">
              {t("start.selfHostTitle")}
            </H3>
            <P className="mt-2 mb-5 text-muted-foreground">
              {t("start.selfHostBody")}
            </P>
            <Cta
              href={`/${locale}/story/self-host`}
              label={t("start.selfHostCta")}
              icon={Server}
            />
          </Div>
          <Div className="rounded-xl border border-border bg-card p-5 md:p-7">
            <H3 className="text-xl font-semibold">{t("start.plansTitle")}</H3>
            <P className="mt-2 mb-5 text-muted-foreground">
              {t("start.plansBody", { plan: productT(starter.name), price })}
            </P>
            <CtaRow>
              <Cta
                href={`/${locale}/subscription/overview`}
                variant="secondary"
                label={t("start.plansCta")}
              />
            </CtaRow>
          </Div>
        </Div>
      </PageSection>

      <PageSection
        id="help"
        tone="muted"
        title={t("help.title")}
        intro={t("help.body")}
        narrow
        centeredHeader
      >
        <Div className="rounded-xl border border-border bg-card p-5 md:p-7">
          <ContactFormSection
            locale={locale}
            user={STORY_DEMO_VISITOR}
            platform={Platform.NEXT_PAGE}
            embedded
          />
        </Div>
      </PageSection>
    </Div>
  );
}

export default async function BusinessPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
