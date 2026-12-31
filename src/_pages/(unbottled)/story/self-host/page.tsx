/**
 * /story/self-host - run unbottled.ai on your own machine.
 *
 * Reader: someone who already pays for ChatGPT, Claude or Google and wants
 * one private chat with agents on top, or a developer who wants to own the
 * stack. Order: hero (problem, one download CTA, a real chat answer with its
 * owner receipt, a text link for visitors without a plan) -> pick your AI
 * (subscription CLIs with models from the catalog, an unbottled.ai account
 * for uncensored models, own keys) -> download -> control (cost, pacing,
 * reserve, what leaves the machine) -> what the install contains -> developer and
 * server commands -> FAQ ->
 * closing CTA. Model names, counts and prices come from code; only the
 * download buttons, copy buttons and prereq tabs hydrate.
 */

import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { BookOpen } from "next-vibe/ui/components/icons/BookOpen";
import { Bot } from "next-vibe/ui/components/icons/Bot";
import { Check } from "next-vibe/ui/components/icons/Check";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { Clock } from "next-vibe/ui/components/icons/Clock";
import { Code as CodeIcon } from "next-vibe/ui/components/icons/Code";
import { CreditCard } from "next-vibe/ui/components/icons/CreditCard";
import { Database } from "next-vibe/ui/components/icons/Database";
import { Github } from "next-vibe/ui/components/icons/Github";
import { Key } from "next-vibe/ui/components/icons/Key";
import { Laptop } from "next-vibe/ui/components/icons/Laptop";
import { Lock } from "next-vibe/ui/components/icons/Lock";
import { MessageSquare } from "next-vibe/ui/components/icons/MessageSquare";
import { Receipt } from "next-vibe/ui/components/icons/Receipt";
import { ShieldOff } from "next-vibe/ui/components/icons/ShieldOff";
import { Sliders } from "next-vibe/ui/components/icons/Sliders";
import { Terminal } from "next-vibe/ui/components/icons/Terminal";
import { Upload } from "next-vibe/ui/components/icons/Upload";
import { UserCheck } from "next-vibe/ui/components/icons/UserCheck";
import { Users } from "next-vibe/ui/components/icons/Users";
import { JsonLd } from "next-vibe/ui/components/json-ld";
import { ExternalLink, Link } from "next-vibe/ui/components/link";
import { Section } from "next-vibe/ui/components/section";
import { Span } from "next-vibe/ui/components/span";
import { Summary } from "next-vibe/ui/components/summary";
import { H1, H2, H3, P } from "next-vibe/ui/components/typography";
import type { IconComponent } from "next-vibe/ui/lib/helper";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";
import type { JSX } from "react";

import { GITHUB_REPO_URL, NEXT_VIBE_SINCE_YEAR } from "@/env/constants";
import { configScopedTranslation } from "@/env/i18n";
import { getSubscriptionTiers } from "@/products/repository-client";
import { buildFaqStructuredData } from "@/seo/faq-structured-data";
import { renderRich } from "@/v1/reference/_components/doc-blocks";

import type { InstallerDownloads } from "../_shared/installer-download/download-model";
import { scopedTranslation as downloadScopedTranslation } from "../_shared/installer-download/i18n";
import { InstallerDownload } from "../_shared/installer-download/installer-download";
import { getInstallerDownloads } from "../_shared/installer-download/releases";
import {
  CardLink,
  Cta,
  CtaRow,
  Eyebrow,
  PageSection,
} from "../_shared/marketing";
import { QUICKSTART_FROM_PARENT } from "../_shared/quickstart/commands";
import { Prereqs } from "../_shared/quickstart/prereqs";
import { TerminalCard } from "../_shared/quickstart/terminal";
import { SITE_CONTAINER } from "../constants";
import { CopyDownloadLink, HeroDownload } from "./hero-download";
import { scopedTranslation } from "./i18n";
import {
  getReceiptExamplePricing,
  getSubscriptionModels,
  SUBSCRIPTION_ACCOUNTS,
  type SubscriptionAccount,
  type SubscriptionModel,
} from "./subscription-models";
import { AI_SUBSCRIPTION_GUIDE_PATH } from "./subscription-path";
import { SubscriptionReceipt } from "./subscription-receipt";

export interface SelfHostPageData {
  locale: CountryLanguage;
  /** Cheapest monthly plan, formatted for the locale. */
  subPrice: string;
  receiptPricing: ReturnType<typeof getReceiptExamplePricing>;
  subscriptionModels: Record<SubscriptionAccount, SubscriptionModel[]>;
  downloads: InstallerDownloads;
}

export async function tanstackLoader({
  params,
}: {
  params: Promise<{ locale: CountryLanguage }>;
}): Promise<SelfHostPageData> {
  const { locale } = await params;
  return {
    locale,
    subPrice: getSubscriptionTiers(locale)[0]?.priceLabel ?? "",
    receiptPricing: getReceiptExamplePricing(),
    subscriptionModels: {
      chatgpt: getSubscriptionModels("chatgpt"),
      claude: getSubscriptionModels("claude"),
      google: getSubscriptionModels("google"),
    },
    downloads: await getInstallerDownloads(),
  };
}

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
    path: "story/self-host",
    title: t("meta.title", { appName }),
    category: t("meta.category"),
    description: t("meta.description", { appName }),
    imageAlt: t("meta.imageAlt", { appName }),
    keywords: [t("meta.keywords", { appName })],
  });
}

/** Shell prompt shown before each sign-in command. */
const SHELL_PROMPT = "$";

/** The default local URL `vibe dev` serves on. */
const LOCAL_URL = "localhost:3000";

const SERVER_COMMANDS = [
  { key: "start", command: "vibe build && vibe start" },
  { key: "update", command: "vibe rebuild" },
] as const;

/** How each plan's CLI is signed in on the host. */
const PLAN_ROWS: Record<
  SubscriptionAccount,
  { icon: IconKey; signIn: string }
> = {
  chatgpt: { icon: "si-openai", signIn: "codex login" },
  claude: { icon: "si-anthropic", signIn: "claude" },
  google: { icon: "si-google", signIn: "agy acp --login" },
};

const KEY_PROVIDERS = ["openrouter", "venice", "nanogpt"] as const;
const CONTROL_CARDS = [
  { key: "receipt", icon: Receipt },
  { key: "pace", icon: Clock },
  { key: "reserve", icon: UserCheck },
  { key: "override", icon: Sliders },
] as const;
const LOCAL_DATA = ["chats", "books", "logs"] as const;
const REMOTE_DATA = ["calls", "sync"] as const;
const SERVER_POINTS = ["proxy", "env", "connect"] as const;
const FAQ_ITEMS = [
  "terms",
  "tokens",
  "gpu",
  "requirements",
  "updates",
  "team",
  "uncensored",
] as const;

/** Chat features listed on the chat card, mirroring the agent card's rows. */
const CHAT_ROWS = ["memory", "browserDesktop", "media"] as const;
/** Example jobs on the agent card: each uses one of Thea's real tools. */
const AGENT_JOBS = ["inbox", "server", "prices"] as const;
/** The business modules below the two lead cards. */
const SUITE_MODULES = [
  { key: "books", icon: BookOpen },
  { key: "customers", icon: Users },
  { key: "payments", icon: CreditCard },
  { key: "build", icon: CodeIcon },
] as const;

function IconTile({
  icon: TileIcon,
  muted = false,
}: {
  icon: IconComponent;
  muted?: boolean;
}): JSX.Element {
  return (
    <Span
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
        muted ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary",
      )}
    >
      <TileIcon className="h-5 w-5" />
    </Span>
  );
}

/** The demo's list value, formatted like the receipt line prints it. */
function formatReceiptValue(locale: CountryLanguage, usd: number): string {
  return new Intl.NumberFormat(toIntlLocale(locale), {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 6,
  }).format(usd);
}

function Hero({
  locale,
  subPrice,
  receiptPricing,
}: {
  locale: CountryLanguage;
  subPrice: string;
  receiptPricing: ReturnType<typeof getReceiptExamplePricing>;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Section className="border-b border-border bg-background">
      <Div
        className={cn(
          SITE_CONTAINER,
          "grid items-center gap-7 py-9 md:gap-10 md:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14",
        )}
      >
        <Div className="min-w-0">
          <Eyebrow icon={Github}>
            {t("hero.badge", { sinceYear: NEXT_VIBE_SINCE_YEAR })}
          </Eyebrow>
          <H1 className="mt-5 text-4xl font-semibold tracking-tight text-balance text-foreground md:text-5xl md:leading-[1.08] xl:text-6xl xl:leading-[1.04]">
            {t("hero.title")}{" "}
            <Span className="block text-primary">
              {t("hero.titleHighlight")}
            </Span>
          </H1>
          <P className="mt-5 max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">
            {t("hero.subtitle")}
          </P>
          <CtaRow className="mt-6">
            <HeroDownload
              label={t("hero.ctaStart")}
              copyLabel={t("hero.copyLink")}
              copiedLabel={t("hero.copied")}
              shareLabel={t("hero.shareLink")}
            />
            <Cta
              href={GITHUB_REPO_URL}
              label={t("hero.ctaGithub")}
              icon={Github}
              variant="secondary"
              className="hidden sm:inline-flex"
              external
            />
          </CtaRow>
          <Div className="flex flex-wrap gap-x-4 sm:hidden">
            <ExternalLink
              href="#desktop-installers"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              {t("desktopInstallers")}
              <ArrowRight className="size-4 shrink-0" />
            </ExternalLink>
            <CardLink
              href={GITHUB_REPO_URL}
              label={t("hero.ctaGithub")}
              external
            />
          </Div>
          <P className="mt-3 text-sm text-muted-foreground">
            {t("hero.ctaMeta")}
          </P>
          <P className="mt-5 border-t border-border pt-4 text-sm">
            <Link
              href="#account"
              className="font-medium text-primary underline-offset-4 hover:underline dark:text-foreground dark:underline"
            >
              {t("hero.noPlan", { subPrice })}
              <ArrowRight className="ml-1 inline h-4 w-4 align-[-3px]" />
            </Link>{" "}
            <Span className="text-muted-foreground">
              {t("hero.creditBilling")}
            </Span>
          </P>
        </Div>

        <Div className="min-w-0">
          <Div className="overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
            <Div className="flex items-center gap-3 border-b border-border bg-muted/50 px-4 py-2.5">
              <Div className="flex gap-1.5">
                <Span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/25" />
                <Span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/25" />
                <Span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/25" />
              </Div>
              <Span className="flex min-w-0 items-center gap-1.5 truncate rounded-md bg-background px-2.5 py-0.5 font-mono text-xs text-muted-foreground">
                <Laptop className="h-3 w-3 shrink-0" />
                {LOCAL_URL}
              </Span>
            </Div>
            <Div className="pb-4">
              <SubscriptionReceipt
                locale={locale}
                listValueUsd={receiptPricing.listValueUsd}
              />
            </Div>
            <Details className="group border-t border-border [&_summary::-webkit-details-marker]:hidden">
              <Summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 text-sm font-medium">
                <Span className="flex items-center gap-2">
                  <Receipt className="size-4 shrink-0 text-primary" />
                  {t("hero.receipt.calculationTitle")}
                </Span>
                <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
              </Summary>
              <P className="px-4 pb-4 text-sm leading-relaxed text-muted-foreground">
                {t("hero.receipt.calculation", {
                  model: receiptPricing.model,
                  inputTokens: new Intl.NumberFormat(
                    toIntlLocale(locale),
                  ).format(receiptPricing.inputTokens),
                  outputTokens: new Intl.NumberFormat(
                    toIntlLocale(locale),
                  ).format(receiptPricing.outputTokens),
                  inputRate: formatReceiptValue(
                    locale,
                    receiptPricing.inputRate,
                  ),
                  outputRate: formatReceiptValue(
                    locale,
                    receiptPricing.outputRate,
                  ),
                })}
              </P>
            </Details>
          </Div>
        </Div>
      </Div>
    </Section>
  );
}

const PROOF_POINTS = ["same", "license"] as const;

/** Verifiable facts next to the closing download ask: origin and license. */
function ProofRow({
  locale,
  appName,
  className,
}: {
  locale: CountryLanguage;
  appName: string;
  className?: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div
      className={cn(
        "flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:gap-x-6",
        className,
      )}
    >
      {PROOF_POINTS.map((key) => (
        <Span key={key} className="inline-flex items-center gap-2">
          <Check className="h-4 w-4 shrink-0 text-primary" />
          {t(`proof.${key}`, { appName, sinceYear: NEXT_VIBE_SINCE_YEAR })}
        </Span>
      ))}
    </Div>
  );
}

function PlanRow({
  locale,
  account,
  models,
}: {
  locale: CountryLanguage;
  account: SubscriptionAccount;
  models: SubscriptionModel[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const row = PLAN_ROWS[account];
  const chips = (
    <Div className="flex flex-wrap items-center gap-1.5">
      {models.map(({ name, icon }) => (
        <Span
          key={name}
          className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-border bg-muted/50 px-2 py-1 text-xs font-medium leading-snug text-foreground [overflow-wrap:anywhere]"
        >
          <Icon icon={icon} className="h-3 w-3 shrink-0" />
          {name}
        </Span>
      ))}
    </Div>
  );
  return (
    <Div className="flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-xs md:px-5">
      <Div className="flex flex-wrap items-center justify-between gap-3">
        <Div className="flex min-w-0 items-center gap-3">
          <Span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
            <Icon icon={row.icon} className="h-5 w-5" />
          </Span>
          <Div className="min-w-0">
            <H3 className="text-base font-semibold leading-tight tracking-tight">
              {t(`power.plans.rows.${account}.account`)}
            </H3>
            <P className="text-sm text-muted-foreground">
              {t("power.plans.cli", {
                cli: t(`power.plans.rows.${account}.cli`),
              })}
            </P>
          </Div>
        </Div>
        <Span className="flex items-center gap-2 rounded-md border border-zinc-800 bg-zinc-950 px-3 py-1.5 font-mono text-xs text-zinc-100 dark:border-zinc-500 dark:bg-black">
          <Span className="select-none text-zinc-500">{SHELL_PROMPT}</Span>
          {row.signIn}
        </Span>
      </Div>
      <Div className="hidden sm:block">{chips}</Div>
      <Details className="group border-t border-border pt-1 sm:hidden [&_summary::-webkit-details-marker]:hidden">
        <Summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-sm font-medium">
          {t("power.plans.models", { count: models.length })}
          <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
        </Summary>
        {chips}
      </Details>
    </Div>
  );
}

function PowerSection({
  locale,
  appName,
  subPrice,
  subscriptionModels,
}: {
  locale: CountryLanguage;
  appName: string;
  subPrice: string;
  subscriptionModels: Record<SubscriptionAccount, SubscriptionModel[]>;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const vars = { appName };
  return (
    <PageSection
      id="subscriptions"
      label={t("power.eyebrow")}
      title={t("power.title")}
      intro={t("power.intro")}
    >
      <Div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)] lg:gap-8">
        <Div className="min-w-0">
          <H3 className="text-xl font-semibold tracking-tight">
            {t("power.plans.title")}
          </H3>
          <P className="mt-2 text-sm leading-relaxed text-muted-foreground md:text-base">
            {t("power.plans.body")}
          </P>
          <Div className="mt-4 flex flex-col gap-2">
            {SUBSCRIPTION_ACCOUNTS.map((account) => (
              <PlanRow
                key={account}
                locale={locale}
                account={account}
                models={subscriptionModels[account]}
              />
            ))}
          </Div>
          <Div className="mt-5 flex flex-col gap-2 text-sm">
            <Span className="flex items-start gap-2 font-medium text-foreground">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              {t("power.plans.cost")}
            </Span>
            <Span className="flex items-start gap-2 text-muted-foreground">
              <Lock className="mt-0.5 h-4 w-4 shrink-0" />
              {t("power.plans.admin")}
            </Span>
          </Div>
          <Div className="mt-2">
            <CardLink
              href={`/${locale}${AI_SUBSCRIPTION_GUIDE_PATH}`}
              label={t("subscriptionGuide.link")}
            />
          </Div>
        </Div>

        <Div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <Div
            id="account"
            className="flex min-w-0 scroll-mt-24 flex-col gap-3 rounded-2xl border border-primary/40 bg-card p-5 shadow-xs ring-1 ring-primary/15 md:p-6"
          >
            <Div className="flex flex-wrap items-center gap-3">
              <IconTile icon={ShieldOff} />
              <H3 className="text-base font-semibold tracking-tight">
                {t("power.account.title", vars)}
              </H3>
              <Span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary dark:bg-primary/25 dark:text-foreground">
                {t("power.account.badge")}
              </Span>
            </Div>
            <P className="text-sm leading-relaxed text-muted-foreground">
              {t("power.account.body", vars)}
            </P>
            <Div className="mt-auto">
              <CardLink
                href={`/${locale}/subscription/buy`}
                label={t("power.account.cta", { subPrice })}
              />
            </Div>
          </Div>
          <Div className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-xs md:p-6">
            <Div className="flex items-center gap-3">
              <IconTile icon={Key} muted />
              <H3 className="text-base font-semibold tracking-tight">
                {t("power.keys.title")}
              </H3>
            </Div>
            <P className="text-sm leading-relaxed text-muted-foreground">
              {t("power.keys.body", vars)}
            </P>
            <Div className="mt-auto flex flex-wrap gap-1.5 pt-1">
              {KEY_PROVIDERS.map((key) => (
                <Span
                  key={key}
                  className="rounded-md border border-border bg-muted/50 px-2 py-1 text-xs font-medium text-foreground"
                >
                  {t(`power.keys.providers.${key}`)}
                </Span>
              ))}
            </Div>
          </Div>
        </Div>
      </Div>
    </PageSection>
  );
}

function SuiteSection({
  locale,
  appName,
}: {
  locale: CountryLanguage;
  appName: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const vars = { appName };
  return (
    <PageSection
      id="suite"
      tone="muted"
      label={t("suite.eyebrow")}
      title={t("suite.title")}
      intro={t("suite.intro")}
    >
      <Div className="grid gap-4 lg:grid-cols-2">
        <Div className="flex min-w-0 flex-col rounded-2xl border border-border bg-card p-6 shadow-xs md:p-7">
          <Div className="flex items-center gap-3">
            <IconTile icon={MessageSquare} />
            <H3 className="text-lg font-semibold tracking-tight">
              {t("suite.chat.title")}
            </H3>
          </Div>
          <P className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {t("suite.chat.body", vars)}
          </P>
          <Div className="mt-5 flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border">
            {CHAT_ROWS.map((key) => (
              <Div
                key={key}
                className="flex flex-col gap-1 bg-muted/30 px-4 py-3 sm:flex-row sm:items-center sm:gap-3"
              >
                <Span className="flex min-w-36 shrink-0 items-center gap-2 text-xs font-semibold text-foreground">
                  <Check className="h-4 w-4 shrink-0 text-primary" />
                  {t(`suite.chat.rows.${key}.label`)}
                </Span>
                <Span className="min-w-0 text-sm text-muted-foreground">
                  {t(`suite.chat.rows.${key}.text`)}
                </Span>
              </Div>
            ))}
          </Div>
        </Div>

        <Div className="flex min-w-0 flex-col rounded-2xl border border-border bg-card p-6 shadow-xs md:p-7">
          <Div className="flex items-center gap-3">
            <IconTile icon={Bot} />
            <H3 className="text-lg font-semibold tracking-tight">
              {t("suite.agent.title")}
            </H3>
          </Div>
          <P className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {t("suite.agent.body")}
          </P>
          <Div className="mt-5 flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border">
            {AGENT_JOBS.map((key) => (
              <Div
                key={key}
                className="flex flex-col gap-1 bg-muted/30 px-4 py-3 sm:flex-row sm:items-center sm:gap-3"
              >
                <Span className="flex min-w-36 shrink-0 items-center gap-2 whitespace-nowrap font-mono text-xs text-muted-foreground">
                  <Clock className="h-4 w-4 shrink-0 text-primary" />
                  {t(`suite.agent.jobs.${key}.when`)}
                </Span>
                <Span className="min-w-0 text-sm text-foreground">
                  {t(`suite.agent.jobs.${key}.task`)}
                </Span>
              </Div>
            ))}
          </Div>
          <P className="mt-4 text-xs leading-relaxed text-muted-foreground">
            {t("suite.agent.note")}
          </P>
        </Div>
      </Div>

      <Div className="mt-4 rounded-2xl border border-border bg-card p-5 shadow-xs md:px-6">
        <Div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
          <H3 className="text-base font-semibold tracking-tight">
            {t("suite.modules.title")}
          </H3>
          <CardLink
            href={`/${locale}/story/business`}
            label={t("suite.link")}
          />
        </Div>
        <Div className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
          {SUITE_MODULES.map(({ key, icon: ModuleIcon }) => (
            <Div key={key} className="flex min-w-0 gap-3">
              <ModuleIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <Div className="min-w-0">
                <P className="text-sm font-semibold text-foreground">
                  {t(`suite.cards.${key}.title`)}
                </P>
                <P className="text-sm leading-relaxed text-muted-foreground">
                  {t(`suite.cards.${key}.body`, vars)}
                </P>
              </Div>
            </Div>
          ))}
        </Div>
      </Div>
    </PageSection>
  );
}

function ControlSection({
  locale,
  appName,
}: {
  locale: CountryLanguage;
  appName: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const cards = CONTROL_CARDS.map(({ key, icon }) => ({
    key,
    element: (
      <Div
        className={cn(
          "flex gap-4 border-border p-4",
          key === "receipt"
            ? "rounded-xl border bg-card"
            : "border-t first:border-t-0 sm:rounded-xl sm:border sm:bg-card",
        )}
      >
        <IconTile icon={icon} />
        <Div className="min-w-0">
          <H3 className="text-base font-semibold tracking-tight">
            {t(`control.cards.${key}.title`)}
          </H3>
          <P className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {t(`control.cards.${key}.body`)}
          </P>
        </Div>
      </Div>
    ),
  }));
  const quotaCards = cards.filter(({ key }) => key !== "receipt");
  return (
    <PageSection
      id="control"
      label={t("control.eyebrow")}
      title={t("control.title")}
      intro={t("control.intro")}
    >
      <Div className="grid gap-6 rounded-2xl border border-border bg-muted/40 p-5 md:gap-8 md:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-12">
        <Div className="min-w-0">
          <IconTile icon={Database} />
          <H3 className="mt-4 text-2xl font-semibold leading-tight tracking-tight">
            {t("control.data.title")}
          </H3>
          <P className="mt-2 text-sm leading-relaxed text-muted-foreground md:text-base">
            {t("control.data.body")}
          </P>
        </Div>
        <Div className="grid gap-6 sm:grid-cols-2">
          <Div className="min-w-0">
            <Div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-primary">
              <Laptop className="h-4 w-4" />
              {t("control.data.local.label")}
            </Div>
            <Div className="mt-3 flex flex-col gap-2.5">
              {LOCAL_DATA.map((key) => (
                <Div key={key} className="flex gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <P className="text-sm leading-relaxed text-foreground/90">
                    {t(`control.data.local.points.${key}`)}
                  </P>
                </Div>
              ))}
            </Div>
          </Div>
          <Div className="min-w-0">
            <Div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <Upload className="h-4 w-4" />
              {t("control.data.remote.label")}
            </Div>
            <Div className="mt-3 flex flex-col gap-2.5">
              {REMOTE_DATA.map((key) => (
                <Div key={key} className="flex gap-2.5">
                  <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <P className="text-sm leading-relaxed text-muted-foreground">
                    {t(`control.data.remote.points.${key}`, { appName })}
                  </P>
                </Div>
              ))}
            </Div>
          </Div>
        </Div>
      </Div>
      <Div className="mt-4 flex flex-col gap-3 sm:grid sm:grid-cols-2 md:mt-6">
        {cards.find(({ key }) => key === "receipt")?.element}
        {quotaCards.map(({ key, element }) => (
          <Div key={key} className="hidden sm:block">
            {element}
          </Div>
        ))}
        <Details className="group rounded-xl border border-border bg-card sm:hidden [&_summary::-webkit-details-marker]:hidden">
          <Summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium">
            {t("control.quota")}
            <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
          </Summary>
          <Div className="divide-y divide-border border-t border-border">
            {quotaCards.map(({ key, element }) => (
              <Div key={key}>{element}</Div>
            ))}
          </Div>
        </Details>
      </Div>
    </PageSection>
  );
}

function StartSection({
  locale,
  appName,
}: {
  locale: CountryLanguage;
  appName: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const vars = { appName, url: LOCAL_URL };
  return (
    <PageSection
      id="start"
      label={t("start.eyebrow")}
      title={t("start.title")}
      intro={t("start.intro", vars)}
    >
      <Div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-12">
        <Div className="flex min-w-0 flex-col gap-4">
          <H3 className="text-lg font-semibold tracking-tight">
            {t("start.local")}
          </H3>
          <TerminalCard
            title={t("start.terminal.title")}
            rows={QUICKSTART_FROM_PARENT.map(({ key, command }) => ({
              comment: t(`start.terminal.rows.${key}`),
              command,
            }))}
            copyLabel={t("start.terminal.copy")}
            copiedLabel={t("start.terminal.copied")}
            copyAllLabel={t("start.terminal.copyAll")}
            copyAll={false}
          />
          <Details className="group rounded-xl border border-border bg-card shadow-xs">
            <Summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-foreground [&::-webkit-details-marker]:hidden">
              <Span className="flex min-w-0 items-center gap-2">
                <Terminal className="h-4 w-4 shrink-0 text-primary" />
                {t("start.prereqs.summary")}
              </Span>
              <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
            </Summary>
            <Div className="flex flex-col gap-3 border-t border-border p-4">
              <P className="text-sm leading-relaxed text-muted-foreground">
                {t("start.prereqs.body")}
              </P>
              <Prereqs locale={locale} />
              <P className="text-sm leading-relaxed text-muted-foreground">
                {t("start.prereqs.newTerminal")}
              </P>
            </Div>
          </Details>
          <Div className="flex gap-3">
            <Database className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <P className="text-sm leading-relaxed text-foreground/90">
              {t("server.points.db")}
            </P>
          </Div>
        </Div>

        <Div id="server" className="flex min-w-0 scroll-mt-24 flex-col gap-4">
          <H3 className="text-lg font-semibold tracking-tight">
            {t("server.title")}
          </H3>
          <TerminalCard
            title={t("server.terminalTitle")}
            rows={SERVER_COMMANDS.map(({ key, command }) => ({
              comment: t(`server.rows.${key}`),
              command,
            }))}
            copyAll={false}
            copyLabel={t("start.terminal.copy")}
            copiedLabel={t("start.terminal.copied")}
            copyAllLabel={t("start.terminal.copyAll")}
          />
          <Div className="flex flex-col gap-3">
            {SERVER_POINTS.map((key) => (
              <Div key={key} className="flex gap-3">
                <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <P className="text-sm leading-relaxed text-foreground/90">
                  {t(`server.points.${key}`, vars)}
                </P>
              </Div>
            ))}
          </Div>
        </Div>
      </Div>
    </PageSection>
  );
}

function FaqSection({
  locale,
  appName,
}: {
  locale: CountryLanguage;
  appName: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const faq = FAQ_ITEMS.map((key) => ({
    question: t(`faq.items.${key}.q`),
    answer: t(`faq.items.${key}.a`, { appName }),
  }));
  return (
    <PageSection
      id="faq"
      tone="muted"
      label={t("faq.eyebrow")}
      title={t("faq.title")}
    >
      <JsonLd
        id="self-host-faq"
        data={buildFaqStructuredData(
          faq.map(({ question, answer }) => ({
            question,
            answer: answer.replaceAll("`", ""),
          })),
        )}
      />
      <Div className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        {faq.map(({ question, answer }, index) => (
          <Details
            key={question}
            className="group"
            open={FAQ_ITEMS[index] === "terms"}
          >
            <Summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-base font-medium md:px-6 text-foreground [&::-webkit-details-marker]:hidden">
              {question}
              <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
            </Summary>
            <P className="max-w-3xl px-5 pb-5 text-sm leading-relaxed text-muted-foreground md:px-6 md:text-base">
              {renderRich(answer)}
            </P>
          </Details>
        ))}
      </Div>
    </PageSection>
  );
}

export function TanstackPage({
  locale,
  subPrice,
  receiptPricing,
  subscriptionModels,
  downloads,
}: SelfHostPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: downloadT } = downloadScopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");

  return (
    <Div className="min-h-screen bg-background">
      <Hero
        locale={locale}
        subPrice={subPrice}
        receiptPricing={receiptPricing}
      />

      <PowerSection
        locale={locale}
        appName={appName}
        subPrice={subPrice}
        subscriptionModels={subscriptionModels}
      />

      <PageSection
        id="download"
        className="border-t border-border py-8 md:py-12"
        label={downloadT("eyebrow")}
        title={downloadT("title")}
        intro={downloadT("intro")}
      >
        <Div className="-mt-2 mb-6 flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-xs sm:hidden">
          <P className="text-sm leading-relaxed text-muted-foreground">
            {t("downloadMobile")}
          </P>
          <CopyDownloadLink
            copyLabel={t("hero.copyLink")}
            copiedLabel={t("hero.copied")}
          />
        </Div>
        <ProofRow locale={locale} appName={appName} className="mb-5" />
        <InstallerDownload
          locale={locale}
          downloads={downloads}
          appName={appName}
          developerHref="#start"
          desktopInstallersLabel={t("desktopInstallers")}
        />
      </PageSection>

      <ControlSection locale={locale} appName={appName} />

      <SuiteSection locale={locale} appName={appName} />

      <StartSection locale={locale} appName={appName} />

      <FaqSection locale={locale} appName={appName} />

      <Section id="help" className="scroll-mt-20 pt-12 pb-16 md:pt-16 md:pb-20">
        <Div className={SITE_CONTAINER}>
          <Div className="rounded-2xl border border-border bg-card px-6 py-10 text-center md:px-12 md:py-14">
            <H2 className="mx-auto max-w-2xl border-none pb-0 text-3xl font-semibold tracking-tight text-balance md:text-4xl">
              {t("final.title")}
            </H2>
            <P className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-pretty text-muted-foreground md:text-lg">
              {t("final.subtitle")}
            </P>
            <CtaRow centered className="mt-8">
              <HeroDownload
                label={t("hero.ctaStart")}
                copyLabel={t("hero.copyLink")}
                copiedLabel={t("hero.copied")}
                shareLabel={t("hero.shareLink")}
              />
              <Cta
                href={GITHUB_REPO_URL}
                label={t("hero.ctaGithub")}
                icon={Github}
                variant="secondary"
                external
              />
            </CtaRow>
            <Div className="mx-auto mt-8 flex max-w-xl flex-col items-center gap-1 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row sm:justify-center sm:gap-3">
              <Span className="inline-flex items-center gap-2">
                <MessageSquare className="h-4 w-4 shrink-0" />
                {t("help.title")}
              </Span>
              <CardLink
                href={`/${locale}/help#contact`}
                label={t("help.cta")}
              />
            </Div>
          </Div>
        </Div>
      </Section>
    </Div>
  );
}

export default async function SelfHostPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
