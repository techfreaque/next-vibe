import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Li } from "next-vibe/ui/components/li";
import { ExternalLink, Link } from "next-vibe/ui/components/link";
import { Section } from "next-vibe/ui/components/section";
import { Span } from "next-vibe/ui/components/span";
import { H1, H3, P } from "next-vibe/ui/components/typography";
import { Ul } from "next-vibe/ui/components/ul";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

import { DeferredVisual } from "@/_pages/(unbottled)/story/_components/deferred-visual";
import { GITHUB_REPO_URL } from "@/env/constants";

import { ChosenFieldProvider } from "./_components/chosen-field";
import {
  EnquiryButton,
  EnquiryDraftProvider,
} from "./_components/enquiry-draft";
import { EnquiryForm } from "./_components/enquiry-form";
import { FieldPicker, SECURITY_ID } from "./_components/field-picker";
import { CONTACT_ID, CONTAINER, SiteFrame } from "./_components/frame";
import { OperatorMail } from "./_components/operator";
import { ApprovalSample } from "./_components/sample-chat";
import { SAMPLE_COLOURS } from "./_components/sample-colours";
import { SiteSection } from "./_components/section";
import { ToolPlaces } from "./_components/tool-places";
import { scopedTranslation } from "./i18n";
import { ORDER_PATH, prices } from "./offer";
import { site } from "./site";

export const dynamic = "force-static";
export const revalidate = 3600;

const CHECK_STEPS = ["build", "test", "run"] as const;
const CONTROL_ITEMS = [
  "rights",
  "budgets",
  "ask",
  "models",
  "server",
  "exit",
] as const;

const BUTTON = "h-auto min-h-12 w-full px-6 text-base sm:w-auto";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

interface StartPageData {
  locale: CountryLanguage;
}

export async function tanstackLoader({
  params,
}: Props): Promise<StartPageData> {
  const { locale } = await params;
  return { locale };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const siteName = toTranslatedKey(site.name);
  return metadataGenerator(locale, {
    path: "",
    title: t("meta.title", site),
    description: t("meta.description"),
    category: t("meta.category"),
    imageAlt: siteName,
    keywords: [siteName],
  });
}

function PriceRow({
  label,
  price,
}: {
  label: string;
  price: string;
}): JSX.Element {
  return (
    <Li className="flex flex-col gap-1 border-t border-border py-4">
      <Span className="text-base text-muted-foreground">{label}</Span>
      <Span className="shrink-0 text-lg font-semibold tabular-nums">
        {price}
      </Span>
    </Li>
  );
}

function PriceBlock({
  name,
  text,
  rows,
  action,
}: {
  name: string;
  text: string;
  rows: ReadonlyArray<{ label: string; price: string }>;
  action?: ReactNode;
}): JSX.Element {
  return (
    <Div className="flex flex-col">
      <H3 className="text-xl font-semibold tracking-tight">{name}</H3>
      <P className="mt-1 mb-5 text-base text-muted-foreground lg:min-h-28">
        {text}
      </P>
      <Ul>
        {rows.map((row) => (
          <PriceRow key={row.label} {...row} />
        ))}
      </Ul>
      {action !== undefined && (
        <Div className="mt-3 lg:mt-auto lg:pt-3">{action}</Div>
      )}
    </Div>
  );
}

export function TanstackPage({ locale }: StartPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const money = new Intl.NumberFormat(toIntlLocale(locale), {
    style: "currency",
    currency: prices.currency,
    maximumFractionDigits: 0,
  });
  const monthly = (amount: number): string =>
    t("prices.monthly", { price: money.format(amount) });
  const setupLabel = t("prices.setup", { hours: prices.setupHours });
  const setupPrice = t("prices.once", { price: money.format(prices.setup) });
  const firstYear = (amount: number): { label: string; price: string } => ({
    label: t("prices.firstYear"),
    price: money.format(prices.setup + 12 * amount),
  });

  return (
    <SiteFrame locale={locale} home>
      <ChosenFieldProvider>
        <Section>
          <Div className={cn(CONTAINER, "py-12 md:pt-16 md:pb-24")}>
            <H1 className="text-4xl font-semibold leading-[1.08] tracking-tight whitespace-pre-line text-balance sm:text-5xl xl:text-6xl">
              {t("hero.title")}
            </H1>
            <P className="mt-5 max-w-3xl text-lg leading-relaxed text-pretty text-muted-foreground">
              {t("hero.text", site)}
            </P>
            <Div className="mt-7 mb-12 flex flex-col gap-x-6 gap-y-3 sm:flex-row sm:items-center">
              <Button asChild size="lg" className={BUTTON}>
                <Link href={`#${CONTACT_ID}`}>{t("hero.cta")}</Link>
              </Button>
              <P className="text-sm text-muted-foreground">{t("hero.note")}</P>
            </Div>
            <FieldPicker locale={locale} />
          </Div>
        </Section>

        <SiteSection
          id="places"
          title={t("places.title")}
          text={t("places.text", site)}
          wide
        >
          <ToolPlaces locale={locale} />
        </SiteSection>

        <SiteSection id="control" title={t("control.title")} wide>
          <Div className="grid items-start gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
            <Div>
              <Div className="grid gap-x-10 gap-y-6 sm:grid-cols-2 sm:gap-y-9">
                {CONTROL_ITEMS.map((item) => (
                  <Div key={item}>
                    <H3 className="text-lg font-semibold tracking-tight">
                      {t(`control.items.${item}.title`)}
                    </H3>
                    <P className="mt-2 text-base leading-relaxed text-pretty text-muted-foreground">
                      {t(`control.items.${item}.text`)}
                    </P>
                  </Div>
                ))}
              </Div>
            </Div>
            <Div className="min-w-0">
              <Div className="flex flex-wrap items-baseline justify-between gap-x-4 pb-3">
                <P className="text-base font-medium">{t("ask.caption")}</P>
                <P className="text-sm text-muted-foreground">
                  {t("ask.sample")}
                </P>
              </Div>
              <Div
                className={cn(
                  SAMPLE_COLOURS,
                  "-mx-3 sm:-mx-4 lg:min-h-[28rem]",
                )}
              >
                <DeferredVisual placeholderClassName="min-h-[28rem]">
                  <ApprovalSample locale={locale} />
                </DeferredVisual>
              </Div>
            </Div>
          </Div>
        </SiteSection>

        <SiteSection
          title={t("check.title", site)}
          text={t("check.text", site)}
        >
          <Ul>
            {CHECK_STEPS.map((step, index) => (
              <Li
                key={step}
                className="grid grid-cols-[2.5rem_minmax(0,1fr)] border-t border-border py-6 first:border-t-0 first:pt-1"
              >
                <Span className="text-lg font-semibold text-primary tabular-nums">
                  {index + 1}
                </Span>
                <Div>
                  <H3 className="text-lg font-semibold tracking-tight">
                    {t(`check.steps.${step}.title`)}
                  </H3>
                  <P className="mt-1 text-base leading-relaxed text-muted-foreground">
                    {t(`check.steps.${step}.text`)}
                  </P>
                </Div>
              </Li>
            ))}
          </Ul>
        </SiteSection>

        <EnquiryDraftProvider>
          <SiteSection
            id="prices"
            title={t("prices.title")}
            text={t("prices.net")}
            wide
          >
            <Div className="grid gap-x-12 gap-y-14 lg:grid-cols-3">
              <PriceBlock
                name={t("prices.cloud.name", site)}
                text={t("prices.cloud.text", site)}
                rows={[
                  { label: setupLabel, price: setupPrice },
                  {
                    label: t("prices.cloud.monthly"),
                    price: monthly(prices.ourServerMonthly),
                  },
                  firstYear(prices.ourServerMonthly),
                ]}
                action={
                  <Button asChild size="lg" className={BUTTON}>
                    <Link href={`/${locale}/${ORDER_PATH}`}>
                      {t("prices.cloud.cta", site)}
                    </Link>
                  </Button>
                }
              />
              <PriceBlock
                name={t("prices.server.name", site)}
                text={t("prices.server.text")}
                rows={[
                  { label: setupLabel, price: setupPrice },
                  {
                    label: t("prices.server.monthly"),
                    price: monthly(prices.yourServerMonthly),
                  },
                  firstYear(prices.yourServerMonthly),
                ]}
                action={
                  <EnquiryButton
                    sentence={t("prices.server.enquiry", site)}
                    className={cn(BUTTON, "bg-card")}
                  >
                    {t("prices.server.cta")}
                  </EnquiryButton>
                }
              />
              <PriceBlock
                name={t("prices.self.name")}
                text={t("prices.self.text", site)}
                rows={[
                  {
                    label: t("prices.self.label"),
                    price: t("prices.self.price"),
                  },
                ]}
                action={
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className={cn(BUTTON, "bg-card")}
                  >
                    <ExternalLink href={GITHUB_REPO_URL}>
                      {t("prices.self.cta")}
                    </ExternalLink>
                  </Button>
                }
              />
            </Div>
            <Div className="mt-14 grid gap-x-12 gap-y-4 border-t border-border pt-6 text-base text-muted-foreground lg:grid-cols-3">
              <P>{t("prices.usage")}</P>
              <P>{t("prices.hour", { price: money.format(prices.hour) })}</P>
              <P>{t("prices.pay")}</P>
            </Div>
          </SiteSection>

          <SiteSection id={SECURITY_ID} title={t("security.title")}>
            <P className="text-lg leading-relaxed text-pretty text-muted-foreground">
              {t("security.text")}
            </P>
            <EnquiryButton
              sentence={t("security.enquiry")}
              className={cn(BUTTON, "mt-6 bg-card")}
            >
              {t("security.cta")}
            </EnquiryButton>
          </SiteSection>

          <SiteSection
            id={CONTACT_ID}
            title={t("contact.title")}
            text={t("contact.text")}
            aside={
              <>
                <Ul className="mt-5 flex flex-col gap-3">
                  {(["first", "second", "third"] as const).map(
                    (step, index) => (
                      <Li
                        key={step}
                        className="grid grid-cols-[1.75rem_1fr] text-base"
                      >
                        <Span className="font-semibold text-primary tabular-nums">
                          {index + 1}
                        </Span>
                        <Span>{t(`contact.steps.${step}`)}</Span>
                      </Li>
                    ),
                  )}
                </Ul>
                <Div className="mt-6 text-base">
                  <P className="text-muted-foreground">{t("contact.direct")}</P>
                  <OperatorMail locale={locale} />
                </Div>
              </>
            }
          >
            <EnquiryForm locale={locale} />
          </SiteSection>
        </EnquiryDraftProvider>
      </ChosenFieldProvider>
    </SiteFrame>
  );
}

export default async function StartPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
