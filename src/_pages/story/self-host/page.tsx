/**
 * /story/self-host - run unbottled.ai on your own machine.
 *
 * Reader: someone who already pays for ChatGPT, Claude or Google and wants
 * one private chat with agents on top, or a developer who wants to own the
 * stack. Order: hero (problem, install CTA, a real chat answer with its owner
 * receipt) -> which AI powers it (subscription CLIs with their models from
 * the catalog, an unbottled.ai account for uncensored models, own keys) ->
 * control (pacing, reserve, what leaves the machine) -> install (desktop
 * installer, terminal + wizard) -> agent showcase -> suite -> server -> FAQ
 * -> closing CTA and help form. Model names, counts, prices and limits come
 * from code; only the receipt demo, the download OS highlight, copy buttons
 * and prereq tabs hydrate.
 */

import type { Metadata } from "next";
import { getEnvAvailability } from "next-vibe/agent/env-availability";
import { getAvailableChatModelCount } from "next-vibe/agent/models/all-models";
import { coreClientEnv as envClient } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { REMOTE_CUSTOMER_LIMITS } from "next-vibe/remote-connection/customer-access/access";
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
import { Github } from "next-vibe/ui/components/icons/Github";
import { Key } from "next-vibe/ui/components/icons/Key";
import { Laptop } from "next-vibe/ui/components/icons/Laptop";
import { MessageSquare } from "next-vibe/ui/components/icons/MessageSquare";
import { Monitor } from "next-vibe/ui/components/icons/Monitor";
import { PauseCircle } from "next-vibe/ui/components/icons/PauseCircle";
import { Receipt } from "next-vibe/ui/components/icons/Receipt";
import { Rocket } from "next-vibe/ui/components/icons/Rocket";
import { Shield } from "next-vibe/ui/components/icons/Shield";
import { ShieldOff } from "next-vibe/ui/components/icons/ShieldOff";
import { Terminal } from "next-vibe/ui/components/icons/Terminal";
import { Upload } from "next-vibe/ui/components/icons/Upload";
import { Users } from "next-vibe/ui/components/icons/Users";
import { JsonLd } from "next-vibe/ui/components/json-ld";
import { Section } from "next-vibe/ui/components/section";
import { Span } from "next-vibe/ui/components/span";
import { Summary } from "next-vibe/ui/components/summary";
import { H1, H3, P } from "next-vibe/ui/components/typography";
import type { IconComponent } from "next-vibe/ui/lib/helper";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";
import type { JSX } from "react";

import { buildFaqStructuredData } from "@/_pages/_components/faq-structured-data";
import { GITHUB_REPO_URL, NEXT_VIBE_SINCE_YEAR } from "@/env/constants";
import { configScopedTranslation } from "@/env/i18n";
import { getSubscriptionTiers } from "@/products/repository-client";

import { renderRich } from "../../docs/api/_components/doc-blocks";
import type { InstallerDownloads } from "../_shared/installer-download/download-model";
import { scopedTranslation as downloadScopedTranslation } from "../_shared/installer-download/i18n";
import { InstallerDownload } from "../_shared/installer-download/installer-download";
import { getInstallerDownloads } from "../_shared/installer-download/releases";
import {
  CardLink,
  Cta,
  CtaBand,
  CtaRow,
  Eyebrow,
  PageSection,
} from "../_shared/marketing";
import { Prereqs } from "../_shared/quickstart/prereqs";
import { QUICKSTART_COMMANDS } from "../_shared/quickstart/quickstart";
import { TerminalCard } from "../_shared/quickstart/terminal";
import { SITE_CONTAINER } from "../constants";
import { HeroDownload } from "./hero-download";
import { scopedTranslation } from "./i18n";
import {
  getReceiptListValueUsd,
  getSubscriptionModels,
  SUBSCRIPTION_ACCOUNTS,
  type SubscriptionAccount,
  type SubscriptionModel,
} from "./subscription-models";
import { AI_SUBSCRIPTION_GUIDE_PATH } from "./subscription-path";
import { SubscriptionReceipt } from "./subscription-receipt";

export interface SelfHostPageData {
  locale: CountryLanguage;
  modelCount: number;
  maxConnections: number;
  /** Cheapest monthly plan, formatted for the locale. */
  subPrice: string;
  receiptValueUsd: number;
  subscriptionModels: Record<SubscriptionAccount, SubscriptionModel[]>;
  downloads: InstallerDownloads;
}

export async function tanstackLoader({
  params,
}: {
  params: Promise<{ locale: CountryLanguage }>;
}): Promise<SelfHostPageData> {
  const { locale } = await params;
  const modelCount = getAvailableChatModelCount(
    false,
    await getEnvAvailability(),
  );
  return {
    locale,
    modelCount,
    maxConnections: REMOTE_CUSTOMER_LIMITS.maxConnections,
    subPrice: getSubscriptionTiers(locale)[0]?.priceLabel ?? "",
    receiptValueUsd: getReceiptListValueUsd(),
    subscriptionModels: {
      chatgpt: getSubscriptionModels("chatgpt"),
      claude: getSubscriptionModels("claude"),
      google: getSubscriptionModels("google"),
    },
    downloads: await getInstallerDownloads(),
  };
}

export const revalidate = 3600;

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  const modelCount = getAvailableChatModelCount(
    false,
    await getEnvAvailability(),
  );
  return metadataGenerator(locale, {
    path: "story/self-host",
    title: t("meta.title", { appName }),
    category: t("meta.category"),
    description: t("meta.description", { appName, modelCount }),
    image: `${envClient.NEXT_PUBLIC_APP_URL}/images/home-hero.jpg`,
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

const HERO_FACTS = ["free", "noKey", "uncensored", "data"] as const;
const ACCOUNT_POINTS = ["models", "local", "sync", "paid"] as const;
const KEY_PROVIDERS = ["openrouter", "venice", "nanogpt"] as const;
const CONTROL_CARDS = [
  { key: "receipt", icon: Receipt },
  { key: "pace", icon: Clock },
  { key: "reserve", icon: Shield },
  { key: "override", icon: PauseCircle },
] as const;
const LOCAL_DATA = ["chats", "books", "logs"] as const;
const REMOTE_DATA = ["calls", "sync"] as const;
const SERVER_POINTS = ["proxy", "env", "connect", "db"] as const;
const BROWSER_STEPS = ["open", "admin", "ai", "extras"] as const;
const FAQ_ITEMS = [
  "free",
  "tokens",
  "team",
  "uncensored",
  "requirements",
] as const;

/** Chat features listed on the chat card, mirroring the agent card's rows. */
const CHAT_ROWS = ["memory", "search", "media"] as const;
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

/**
 * Phones show the same answer with the first step in full and the later
 * steps cut to their bold heading plus an ellipsis, so the trim is visible
 * and the receipt line stays near the fold.
 */
function trimForPhones(answer: string): string {
  return answer
    .split("\n\n")
    .map((part) =>
      part.startsWith("1.")
        ? part
            .split("\n")
            .map((line, index) => {
              const end = line.indexOf("**", line.indexOf("**") + 2);
              return index === 0 || end === -1
                ? line
                : `${line.slice(0, end + 2)} …`;
            })
            .join("\n")
        : part,
    )
    .join("\n\n");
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
  downloads,
  subPrice,
  receiptValueUsd,
}: {
  locale: CountryLanguage;
  downloads: InstallerDownloads;
  subPrice: string;
  receiptValueUsd: number;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Section className="relative overflow-hidden border-b border-border bg-linear-to-b from-primary/[0.07] via-background to-background">
      <Div
        className={cn(
          SITE_CONTAINER,
          "grid items-center gap-12 pt-12 pb-16 md:pt-20 md:pb-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14",
        )}
      >
        <Div className="min-w-0">
          <Eyebrow icon={Github}>{t("hero.badge")}</Eyebrow>
          <H1 className="mt-5 text-4xl font-semibold tracking-tight text-balance text-foreground md:text-5xl md:leading-[1.08] xl:text-6xl xl:leading-[1.04]">
            {t("hero.title")}{" "}
            <Span className="text-primary">{t("hero.titleHighlight")}</Span>
          </H1>
          <P className="mt-5 max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">
            {t("hero.subtitle", { subPrice })}
          </P>
          <CtaRow className="mt-8">
            <HeroDownload
              locale={locale}
              downloads={downloads}
              fallbackLabel={t("hero.ctaStart")}
              copyLabel={t("hero.copyLink")}
              copiedLabel={t("hero.copied")}
            />
            <Cta
              href={GITHUB_REPO_URL}
              label={t("hero.ctaGithub")}
              icon={Github}
              variant="secondary"
              external
            />
          </CtaRow>
          <P className="mt-3 hidden text-sm text-muted-foreground sm:block">
            {t("hero.ctaMeta")}
          </P>
          <P className="mt-3 text-sm text-muted-foreground sm:hidden">
            {t("downloadMobile")}
          </P>
          <Div className="mt-7 grid gap-x-6 gap-y-2.5 border-t border-border pt-6 sm:grid-cols-2">
            {HERO_FACTS.map((key) => (
              <Span
                key={key}
                className={cn(
                  "inline-flex items-center gap-2 text-sm",
                  key === "free"
                    ? "font-semibold text-foreground"
                    : "text-foreground/80",
                )}
              >
                <Check className="h-4 w-4 shrink-0 text-primary" />
                {t(`hero.facts.${key}`)}
              </Span>
            ))}
          </Div>
        </Div>

        <Div className="min-w-0">
          <Div className="overflow-hidden rounded-2xl border border-border bg-background shadow-xl shadow-primary/5 ring-1 ring-black/5 dark:ring-white/5">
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
            {/* Read-only demo: the message action rows are hidden. */}
            <Div className="hidden pb-4 sm:block [&_div:has(>div>button)]:hidden">
              <SubscriptionReceipt
                locale={locale}
                question={t("hero.receipt.question")}
                answer={t("hero.receipt.answer")}
                listValueUsd={receiptValueUsd}
              />
            </Div>
            <Div className="pb-4 sm:hidden [&_div:has(>div>button)]:hidden">
              <SubscriptionReceipt
                locale={locale}
                question={t("hero.receipt.question")}
                answer={trimForPhones(t("hero.receipt.answer"))}
                listValueUsd={receiptValueUsd}
              />
            </Div>
          </Div>
          <P className="mt-3 flex items-start gap-2 px-1 text-sm leading-relaxed text-muted-foreground">
            <Receipt className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            {t("hero.receipt.caption", {
              value: formatReceiptValue(locale, receiptValueUsd),
            })}
          </P>
        </Div>
      </Div>
    </Section>
  );
}

const PROOF_POINTS = ["since", "same", "license"] as const;

/** Verifiable facts next to every download ask: age, origin, license. */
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
  return (
    <Div className="grid min-w-0 gap-4 rounded-xl border border-border bg-card p-4 shadow-xs md:grid-cols-[13rem_12rem_minmax(0,1fr)] md:items-center md:gap-6 md:px-5">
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
      <Div className="min-w-0">
        <P className="text-xs text-muted-foreground">
          {t("power.plans.signIn")}
        </P>
        <Div className="mt-1 flex items-center gap-2 rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100 dark:border-zinc-500 dark:bg-black">
          <Span className="select-none text-zinc-500">{SHELL_PROMPT}</Span>
          {row.signIn}
        </Div>
      </Div>
      <Div className="min-w-0">
        <P className="text-xs text-muted-foreground">
          {t("power.plans.modelCount", { count: models.length })}
        </P>
        <Div className="mt-1 flex flex-wrap gap-1.5">
          {models.map(({ name, icon }) => (
            <Span
              key={name}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/50 px-2 py-1 text-xs font-medium leading-snug text-foreground"
            >
              <Icon icon={icon} className="h-3 w-3 shrink-0" />
              {name}
            </Span>
          ))}
        </Div>
        {account === "google" && (
          <P className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            {t("power.plans.rows.google.note")}
          </P>
        )}
      </Div>
    </Div>
  );
}

function PowerSection({
  locale,
  appName,
  modelCount,
  maxConnections,
  subPrice,
  subscriptionModels,
  downloads,
}: {
  locale: CountryLanguage;
  appName: string;
  modelCount: number;
  maxConnections: number;
  subPrice: string;
  subscriptionModels: Record<SubscriptionAccount, SubscriptionModel[]>;
  downloads: InstallerDownloads;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const vars = { appName, modelCount, maxConnections };
  return (
    <PageSection
      id="subscriptions"
      label={t("power.eyebrow")}
      title={t("power.title")}
      intro={t("power.intro")}
    >
      <Div>
        <Div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
          <Div className="max-w-2xl">
            <H3 className="text-xl font-semibold tracking-tight">
              {t("power.plans.title")}
            </H3>
            <P className="mt-2 text-sm leading-relaxed text-muted-foreground md:text-base">
              {t("power.plans.body")}
            </P>
          </Div>
        </Div>
        <Div className="mt-5 flex flex-col gap-3">
          {SUBSCRIPTION_ACCOUNTS.map((account) => (
            <PlanRow
              key={account}
              locale={locale}
              account={account}
              models={subscriptionModels[account]}
            />
          ))}
        </Div>
        <Div className="mt-5 flex flex-col gap-3 text-sm md:flex-row md:items-center md:justify-between">
          <Div className="flex flex-col gap-1.5">
            <Span className="inline-flex items-center gap-2 font-medium text-foreground">
              <Check className="h-4 w-4 shrink-0 text-primary" />
              {t("power.plans.cost")}
            </Span>
            <Span className="inline-flex items-center gap-2 text-muted-foreground">
              <Shield className="h-4 w-4 shrink-0" />
              {t("power.plans.admin")}
            </Span>
          </Div>
          <CardLink
            href={`/${locale}${AI_SUBSCRIPTION_GUIDE_PATH}`}
            label={t("subscriptionGuide.link")}
          />
        </Div>
      </Div>

      <Div className="mt-10 rounded-2xl border border-primary/40 bg-card p-6 shadow-xs ring-1 ring-primary/15 md:p-8">
        <Div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
          <Div className="flex min-w-0 flex-col">
            <Div className="flex items-center gap-3">
              <IconTile icon={ShieldOff} />
              <Span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary dark:bg-primary/25 dark:text-foreground">
                {t("power.account.badge")}
              </Span>
            </Div>
            <H3 className="mt-5 text-2xl font-semibold tracking-tight">
              {t("power.account.title", vars)}
            </H3>
            <P className="mt-2 text-base leading-relaxed text-muted-foreground">
              {t("power.account.body", vars)}
            </P>
            <Div className="mt-6">
              <Cta
                href={`/${locale}/subscription/overview`}
                label={t("power.account.cta", { subPrice })}
                variant="secondary"
                className="border-primary/30 bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary dark:border-primary/60 dark:bg-primary/30 dark:text-white dark:hover:bg-primary/40"
                arrow
              />
            </Div>
          </Div>
          <Div className="flex flex-col gap-3.5 lg:border-l lg:border-border lg:pl-12">
            {ACCOUNT_POINTS.map((key) => (
              <Div key={key} className="flex gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <P className="text-sm leading-relaxed text-foreground/90 md:text-base">
                  {t(`power.account.points.${key}`, vars)}
                </P>
              </Div>
            ))}
          </Div>
        </Div>
      </Div>

      <Div className="mt-4 flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs md:flex-row md:items-center md:gap-6 md:px-8">
        <Div className="flex min-w-0 flex-1 items-start gap-4">
          <IconTile icon={Key} muted />
          <Div className="min-w-0">
            <H3 className="text-base font-semibold tracking-tight">
              {t("power.keys.title")}
            </H3>
            <P className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
              {t("power.keys.body", vars)}
            </P>
          </Div>
        </Div>
        <Div className="flex flex-wrap gap-1.5">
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
      <Div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
        <HeroDownload
          locale={locale}
          downloads={downloads}
          fallbackLabel={t("hero.ctaStart")}
          copyLabel={t("hero.copyLink")}
          copiedLabel={t("hero.copied")}
        />
        <P className="text-sm text-muted-foreground">{t("power.ctaNote")}</P>
      </Div>
    </PageSection>
  );
}

function SuiteSection({
  locale,
  appName,
  modelCount,
}: {
  locale: CountryLanguage;
  appName: string;
  modelCount: number;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const vars = { appName, modelCount };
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
          <Div className="mt-5 flex items-baseline gap-3">
            <Span className="text-5xl font-semibold tracking-tight text-foreground tabular-nums">
              {modelCount}
            </Span>
            <Span className="text-base font-medium text-foreground">
              {t("suite.chat.stat", vars)}
            </Span>
          </Div>
          <P className="mt-3 text-sm leading-relaxed text-muted-foreground">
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

      <Div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SUITE_MODULES.map(({ key, icon }) => (
          <Div
            key={key}
            className="rounded-xl border border-border bg-card p-5 shadow-xs"
          >
            <IconTile icon={icon} muted />
            <H3 className="mt-4 text-base font-semibold tracking-tight">
              {t(`suite.cards.${key}.title`)}
            </H3>
            <P className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {t(`suite.cards.${key}.body`, vars)}
            </P>
          </Div>
        ))}
      </Div>
      <Div className="mt-8">
        <CardLink href={`/${locale}/story/business`} label={t("suite.link")} />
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
  return (
    <PageSection
      id="control"
      label={t("control.eyebrow")}
      title={t("control.title")}
      intro={t("control.intro")}
    >
      <Div className="grid gap-4 sm:auto-rows-fr sm:grid-cols-2">
        {CONTROL_CARDS.map(({ key, icon }) => (
          <Div
            key={key}
            className="flex gap-4 rounded-xl border border-border bg-card p-5 shadow-xs"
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
        ))}
      </Div>

      <Div className="mt-4 rounded-xl border border-border bg-card p-5 shadow-xs md:p-6">
        <Div className="flex items-center gap-3">
          <IconTile icon={Shield} />
          <H3 className="text-lg font-semibold leading-tight tracking-tight">
            {t("control.data.title")}
          </H3>
        </Div>
        <Div className="mt-5 grid gap-6 md:grid-cols-2 md:gap-10">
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
      intro={t("start.intro")}
    >
      <Div className="grid items-stretch gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12">
        <Div className="flex min-w-0 flex-col gap-4">
          <TerminalCard
            title={t("start.terminal.title")}
            rows={QUICKSTART_COMMANDS.map(({ key, command }) => ({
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
        </Div>

        <Div className="flex h-full min-w-0 flex-col rounded-xl border border-border bg-card p-5 shadow-xs md:p-6">
          <Div className="mb-5 flex items-center gap-3">
            <IconTile icon={Monitor} />
            <Div className="min-w-0">
              <Span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {t("start.browser.eyebrow")}
              </Span>
              <H3 className="text-lg font-semibold leading-tight tracking-tight">
                {t("start.browser.title")}
              </H3>
            </Div>
          </Div>
          <Div className="mb-5 flex flex-col">
            {BROWSER_STEPS.map((key, index) => {
              const isAi = key === "ai";
              return (
                <Div
                  key={key}
                  className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3"
                >
                  <Div className="flex flex-col items-center">
                    <Span
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold",
                        isAi
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      {index + 1}
                    </Span>
                    {index < BROWSER_STEPS.length - 1 && (
                      <Span className="my-1 w-px flex-1 bg-border" />
                    )}
                  </Div>
                  <Div
                    className={cn(
                      "min-w-0",
                      index < BROWSER_STEPS.length - 1 && "pb-5",
                    )}
                  >
                    <P className="pt-1 font-semibold leading-snug text-foreground">
                      {t(`start.browser.steps.${key}.title`, vars)}
                    </P>
                    <P className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {t(`start.browser.steps.${key}.body`, vars)}
                    </P>
                  </Div>
                </Div>
              );
            })}
          </Div>
          <Div className="mt-auto flex items-center gap-2 rounded-lg bg-primary/5 px-3 py-2.5 text-sm font-medium text-foreground">
            <Rocket className="h-4 w-4 shrink-0 text-primary" />
            {t("start.browser.done")}
          </Div>
        </Div>
      </Div>

      <Div
        id="server"
        className="mt-10 scroll-mt-24 rounded-xl border border-border bg-card p-5 shadow-xs md:p-6"
      >
        <H3 className="text-lg font-semibold tracking-tight">
          {t("server.title")}
        </H3>
        <Div className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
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
    </PageSection>
  );
}

function FaqSection({
  locale,
  appName,
  modelCount,
}: {
  locale: CountryLanguage;
  appName: string;
  modelCount: number;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const faq = FAQ_ITEMS.map((key) => ({
    question: t(`faq.items.${key}.q`),
    answer: t(`faq.items.${key}.a`, { appName, modelCount }),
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
          <Details key={question} className="group" open={index === 1}>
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
  modelCount,
  maxConnections,
  subPrice,
  receiptValueUsd,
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
        downloads={downloads}
        subPrice={subPrice}
        receiptValueUsd={receiptValueUsd}
      />

      <PowerSection
        locale={locale}
        appName={appName}
        modelCount={modelCount}
        maxConnections={maxConnections}
        subPrice={subPrice}
        subscriptionModels={subscriptionModels}
        downloads={downloads}
      />

      <SuiteSection locale={locale} appName={appName} modelCount={modelCount} />

      <ControlSection locale={locale} appName={appName} />

      <PageSection
        id="download"
        tone="muted"
        label={downloadT("eyebrow")}
        title={downloadT("title")}
        intro={downloadT("intro")}
      >
        <ProofRow locale={locale} appName={appName} className="-mt-4 mb-8" />
        <Div className="-mt-2 mb-6 flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-xs sm:hidden">
          <P className="text-sm leading-relaxed text-muted-foreground">
            {t("downloadMobile")}
          </P>
          <HeroDownload
            locale={locale}
            downloads={downloads}
            fallbackLabel={t("hero.ctaStart")}
            copyLabel={t("hero.copyLink")}
            copiedLabel={t("hero.copied")}
          />
        </Div>
        <InstallerDownload
          locale={locale}
          downloads={downloads}
          appName={appName}
          developerHref="#start"
        />
      </PageSection>

      <StartSection locale={locale} appName={appName} />

      <FaqSection locale={locale} appName={appName} modelCount={modelCount} />

      <CtaBand
        title={t("final.title")}
        subtitle={t("final.subtitle")}
        actions={
          <>
            <HeroDownload
              locale={locale}
              downloads={downloads}
              fallbackLabel={t("hero.ctaStart")}
              copyLabel={t("hero.copyLink")}
              copiedLabel={t("hero.copied")}
            />
            <Cta
              href={GITHUB_REPO_URL}
              label={t("hero.ctaGithub")}
              icon={Github}
              variant="secondary"
              external
            />
          </>
        }
      />

      <Section id="help" className="scroll-mt-20 pb-16 md:pb-24">
        <Div
          className={cn(
            SITE_CONTAINER,
            "flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between",
          )}
        >
          <Div className="max-w-2xl">
            <H3 className="text-xl font-semibold tracking-tight">
              {t("help.title")}
            </H3>
            <P className="mt-1 text-sm leading-relaxed text-muted-foreground md:text-base">
              {t("help.description")}
            </P>
          </Div>
          <Cta
            href={`/${locale}/help#contact`}
            label={t("help.cta")}
            icon={MessageSquare}
            variant="secondary"
            arrow={false}
          />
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
