import type { Metadata } from "next";
import { FEATURED_MODELS } from "next-vibe/agent/ai-stream/models";
import { getEnvAvailability } from "next-vibe/agent/availability/env-availability";
import { ModelIcon } from "next-vibe/agent/models/public-catalog/model-badges";
import {
  listModelFacts,
  type ModelFacts,
} from "next-vibe/agent/models/public-catalog/model-facts";
import { tierName } from "next-vibe/agent/models/public-catalog/model-format";
import { ContentLevel } from "next-vibe/agent/skills/enum";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { Mail } from "next-vibe/ui/components/icons/Mail";
import { Section } from "next-vibe/ui/components/section";
import { Span } from "next-vibe/ui/components/span";
import { H1, H2, H3, P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

import { STORY_DEMO_VISITOR } from "@/_pages/_components/samples/demo-visitor";
import { getApiAccessPrices } from "@/api-keys/access";
import { ContactSubject } from "@/contact/enum";
import { FOUNDED_YEAR } from "@/env/constants";
import { configScopedTranslation } from "@/env/i18n";
import { getReferralRateParams } from "@/referral/config";

import { ContactFormSection } from "../_components/contact-form-section";
import {
  CardLink,
  CONTAINER,
  Cta,
  CtaRow,
  Eyebrow,
} from "../_shared/marketing";
import {
  loadUsFacts,
  type UsParams,
  usParams,
} from "../compare/_shared/us-facts";
import { scopedTranslation } from "./i18n";

// Revalidate every hour (ISR)
export const dynamic = "force-static";
export const revalidate = 3600;

/** Smallest investment we talk about, in US dollars. */
const MIN_TICKET_USD = 5000;

const CONTACT_ANCHOR = "contact";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

function formatTicket(locale: CountryLanguage): string {
  return new Intl.NumberFormat(toIntlLocale(locale), {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
    // Spanish, Polish and Portuguese group four digits only when told to.
    useGrouping: "always",
  }).format(MIN_TICKET_USD);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  return metadataGenerator(locale, {
    path: "story/invest",
    title: t("meta.title", { appName }),
    category: t("meta.category"),
    description: t("meta.description", {
      appName,
      ticket: formatTicket(locale),
    }),
    // The default share picture carries an English line.
    image: `${configT("websiteUrl").replace(/\/+$/, "")}/images/share-wordmark.jpg`,
    imageAlt: t("meta.imageAlt", { appName }),
    keywords: [t("meta.keywords", { appName })],
  });
}

/** The filter levels a user picks from, strictest first. */
const TIERS = [
  { key: "mainstream", content: ContentLevel.MAINSTREAM },
  { key: "open", content: ContentLevel.OPEN },
  { key: "uncensored", content: ContentLevel.UNCENSORED },
] as const;

const EXAMPLES_PER_TIER = 2;

interface TierChoice {
  key: (typeof TIERS)[number]["key"];
  name: string;
  examples: Pick<ModelFacts, "name" | "icon">[];
}

export interface InvestPageData {
  locale: CountryLanguage;
  facts: UsParams;
  tiers: TierChoice[];
}

export async function tanstackLoader({
  params,
}: Props): Promise<InvestPageData> {
  const { locale } = await params;
  const facts = {
    ...usParams(await loadUsFacts(locale)),
    ...getReferralRateParams(locale),
    // Whole prices read cleaner in a sentence ("$5", not "$5.00").
    packPrice: getApiAccessPrices(locale).packPrice,
    ticket: formatTicket(locale),
    foundedYear: FOUNDED_YEAR,
  };
  const models = listModelFacts(await getEnvAvailability()).filter(
    (model) => !model.isLegacy,
  );
  const tiers = TIERS.map(({ key, content }) => {
    const inTier = models.filter((model) => model.content === content);
    const featured = FEATURED_MODELS[key].flatMap(
      (name) => inTier.find((model) => model.name === name) ?? [],
    );
    return {
      key,
      name: tierName(content, locale),
      examples: (featured.length > 0 ? featured : inTier)
        .slice(0, EXAMPLES_PER_TIER)
        .map(({ name, icon }) => ({ name: name.trim(), icon })),
    };
  }).filter((tier) => tier.examples.length > 0);
  return { locale, facts, tiers };
}

const AUDIENCE = ["blunt", "writers", "builders"] as const;
const REASONS = ["models", "live", "team"] as const;
const MOAT = ["rules", "labs", "open"] as const;
const INCOME = ["free", "plans", "packs", "margin", "referrals"] as const;
const USE_OF_MONEY = ["reach", "product", "terms"] as const;
const RISKS = ["loss", "founder", "providers", "law", "rivals"] as const;
const STEPS = ["write", "talk", "decide"] as const;

/** One investor question: the heading beside its answers, stacked on phones. */
function Question({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <Section className="border-t border-border py-12 md:py-16">
      <Div
        className={cn(
          CONTAINER,
          "grid grid-cols-1 gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]",
        )}
      >
        <Div>
          <H2 className="border-none pb-0 text-3xl font-semibold tracking-tight text-balance">
            {title}
          </H2>
          {intro !== undefined && (
            <P className="mt-3 max-w-md leading-relaxed text-pretty text-muted-foreground">
              {intro}
            </P>
          )}
        </Div>
        <Div className="flex min-w-0 flex-col divide-y divide-border">
          {children}
        </Div>
      </Div>
    </Section>
  );
}

function Answer({
  title,
  children,
  footer,
}: {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}): JSX.Element {
  return (
    <Div className="grid min-w-0 gap-x-6 gap-y-1 py-4 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:first:pt-1">
      <H3 className="text-base font-semibold leading-relaxed tracking-normal">
        {title}
      </H3>
      <Div className="min-w-0">
        <P className="m-0 leading-relaxed text-pretty text-muted-foreground">
          {children}
        </P>
        {footer}
      </Div>
    </Div>
  );
}

/** The choice the product is about, filled from the live model catalog. */
function ModelChoice({
  locale,
  tiers,
}: {
  locale: CountryLanguage;
  tiers: TierChoice[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="min-w-0 rounded-xl border border-border bg-card p-5 shadow-xs md:p-6">
      <H2 className="border-none pb-0 text-lg font-semibold tracking-tight">
        {t("choice.title")}
      </H2>
      <Div className="mt-4 flex flex-col divide-y divide-border">
        {tiers.map((tier) => (
          <Div key={tier.key} className="py-4 first:pt-0">
            <Span className="font-semibold">{tier.name}</Span>
            <P className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
              {t(`choice.tiers.${tier.key}`)}
            </P>
            <Div className="mt-3 flex flex-col gap-2">
              {tier.examples.map((model) => (
                <Div key={model.name} className="flex items-center gap-3">
                  <ModelIcon facts={model} size="sm" />
                  <Span className="min-w-0 text-sm">{model.name}</Span>
                </Div>
              ))}
            </Div>
          </Div>
        ))}
      </Div>
      <CardLink href={`/${locale}/models`} label={t("choice.link")} />
    </Div>
  );
}

export function TanstackPage({
  locale,
  facts,
  tiers,
}: InvestPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);

  return (
    <Div className="min-w-0 bg-background">
      <Div
        className={cn(
          CONTAINER,
          "grid grid-cols-1 items-center gap-10 py-10 md:py-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16",
        )}
      >
        <Div className="min-w-0 max-w-3xl">
          <Eyebrow>{t("hero.eyebrow", facts)}</Eyebrow>
          <H1 className="mt-4 text-4xl font-semibold tracking-tight text-balance md:text-6xl md:leading-[1.05]">
            {t("hero.title")}
          </H1>
          <P className="mt-5 max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground">
            {t("hero.subtitle", facts)}
          </P>
          <CtaRow className="mt-7 sm:items-center">
            <Cta
              href={`#${CONTACT_ANCHOR}`}
              label={t("hero.cta")}
              icon={Mail}
              arrow={false}
            />
            <Span className="text-sm font-medium">
              {t("hero.ticket", facts)}
            </Span>
          </CtaRow>
        </Div>
        <ModelChoice locale={locale} tiers={tiers} />
      </Div>

      <Question title={t("who.title")} intro={t("who.intro", facts)}>
        {AUDIENCE.map((key) => (
          <Answer key={key} title={t(`who.items.${key}.title`)}>
            {t(`who.items.${key}.body`)}
          </Answer>
        ))}
      </Question>

      <Question title={t("why.title")}>
        {REASONS.map((key) => (
          <Answer
            key={key}
            title={t(`why.items.${key}.title`)}
            footer={
              key === "team" ? (
                <CardLink
                  href={`/${locale}/story/blog/ai-agent-runs-a-startup`}
                  label={t("why.teamLink")}
                />
              ) : undefined
            }
          >
            {t(`why.items.${key}.body`, facts)}
          </Answer>
        ))}
      </Question>

      <Question title={t("moat.title")}>
        {MOAT.map((key) => (
          <Answer key={key} title={t(`moat.items.${key}.title`)}>
            {t(`moat.items.${key}.body`, facts)}
          </Answer>
        ))}
      </Question>

      <Question
        title={t("income.title", facts)}
        intro={t("income.intro", facts)}
      >
        {INCOME.map((key) => (
          <Answer key={key} title={t(`income.items.${key}.title`)}>
            {t(`income.items.${key}.body`, facts)}
          </Answer>
        ))}
      </Question>

      <Question title={t("money.title")}>
        {USE_OF_MONEY.map((key) => (
          <Answer key={key} title={t(`money.items.${key}.title`)}>
            {t(`money.items.${key}.body`)}
          </Answer>
        ))}
      </Question>

      <Question title={t("risks.title")} intro={t("risks.intro")}>
        {RISKS.map((key) => (
          <Answer key={key} title={t(`risks.items.${key}.title`)}>
            {t(`risks.items.${key}.body`)}
          </Answer>
        ))}
      </Question>

      <Section
        id={CONTACT_ANCHOR}
        className="scroll-mt-16 border-t border-border bg-muted/50 py-12 md:py-16"
      >
        <Div
          className={cn(
            CONTAINER,
            "grid grid-cols-1 gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]",
          )}
        >
          <Div>
            <H2 className="border-none pb-0 text-3xl font-semibold tracking-tight text-balance">
              {t("start.title")}
            </H2>
            <Div className="mt-6 flex max-w-md flex-col gap-5">
              {STEPS.map((key, index) => (
                <Div
                  key={key}
                  className="grid grid-cols-[1.5rem_minmax(0,1fr)]"
                >
                  <Span className="font-semibold text-primary">
                    {index + 1}
                  </Span>
                  <Div>
                    <H3 className="text-base font-semibold tracking-normal">
                      {t(`start.steps.${key}.title`)}
                    </H3>
                    <P className="mt-1 leading-relaxed text-muted-foreground">
                      {t(`start.steps.${key}.body`)}
                    </P>
                  </Div>
                </Div>
              ))}
            </Div>
            <P className="mt-8 max-w-md text-sm leading-relaxed text-muted-foreground">
              {t("start.notice")}
            </P>
          </Div>
          <Div className="min-w-0 rounded-xl border border-border bg-card p-5 md:p-7">
            <ContactFormSection
              locale={locale}
              user={STORY_DEMO_VISITOR}
              platform={Platform.NEXT_PAGE}
              subject={ContactSubject.INVESTMENT}
              embedded
            />
          </Div>
        </Div>
      </Section>
    </Div>
  );
}

export default async function InvestPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
