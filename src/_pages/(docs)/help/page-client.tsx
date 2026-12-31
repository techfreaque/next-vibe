"use client";

import {
  DEFAULT_TURN_STEP_LIMIT,
  MAX_TURN_STEP_LIMIT,
  MIN_TURN_STEP_LIMIT,
} from "next-vibe/agent/chat/settings/constants";
import { FIRST_STEPS_SKILL_ID } from "next-vibe/agent/skills/constants";
import { scopedTranslation as skillsT } from "next-vibe/agent/skills/i18n";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { InstallationModuleId } from "next-vibe/core/installation-modules/catalog";
import {
  useCreditSalesOn,
  useWebsiteOn,
} from "next-vibe/core/installation-modules/client-modules";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { Activity } from "next-vibe/ui/components/icons/Activity";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { Mail } from "next-vibe/ui/components/icons/Mail";
import { MessageSquare } from "next-vibe/ui/components/icons/MessageSquare";
import { SiDiscord } from "next-vibe/ui/components/icons/SiDiscord";
import { XCircle } from "next-vibe/ui/components/icons/XCircle";
import { JsonLd } from "next-vibe/ui/components/json-ld";
import { ExternalLink, Link } from "next-vibe/ui/components/link";
import { Section } from "next-vibe/ui/components/section";
import { H1, H2, H3, P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

import { SITE_CONTAINER } from "@/_pages/(unbottled)/story/constants";
import { ContactEndpointForm } from "@/contact/contact-endpoint-form";
import { configScopedTranslation } from "@/env/i18n";
import { getPricingParams } from "@/products/repository-client";
import { buildFaqStructuredData } from "@/seo/faq-structured-data";

import { scopedTranslation as pageT } from "./i18n";

interface HelpPageClientProps {
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
  supportEmail: string;
  modelCount: number;
  /** Server-rendered guide cards (blog registry stays out of the client). */
  guides: ReactNode;
}

interface FaqEntry {
  question: string;
  answer: string;
  /** Localized href of the page that goes deeper. */
  href?: string;
  /** Left out where this installation switched the module off. */
  about?: InstallationModuleId;
}

function isWebsitePath(href: string | undefined): boolean {
  return (
    href !== undefined && /^\/[^/]+\/(?:docs|models|story)(?:\/|$)/.test(href)
  );
}

export default function HelpPageClient({
  locale,
  user,
  platform,
  supportEmail,
  modelCount,
  guides,
}: HelpPageClientProps): JSX.Element {
  const { t } = pageT.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  const pricing = getPricingParams(locale);

  const websiteOn = useWebsiteOn();
  const sellsCredits = useCreditSalesOn();
  const questions: FaqEntry[] = [
    {
      question: t("pages.help.faq.questions.q1.question", { appName }),
      answer: t("pages.help.faq.questions.q1.answer", { appName, modelCount }),
      href: `/${locale}/models`,
    },
    {
      question: t("pages.help.faq.questions.q5.question"),
      answer: t("pages.help.faq.questions.q5.answer", { ...pricing }),
      about: "website",
      href: `/${locale}/story/uncensored-ai`,
    },
    {
      question: t("pages.help.faq.questions.q3.question"),
      answer: t("pages.help.faq.questions.q3.answer", {
        ...pricing,
        modelCount,
      }),
      href: `/${locale}/subscription/overview`,
      about: "creditSales",
    },
    {
      question: t("pages.help.faq.questions.q2.question"),
      answer: t("pages.help.faq.questions.q2.answer", { ...pricing }),
      about: "creditSales",
    },
    {
      question: t("pages.help.faq.questions.q6.question"),
      answer: t("pages.help.faq.questions.q6.answer"),
      href: `/${locale}/story/abliterated-ai-chat`,
    },
    {
      question: t("pages.help.faq.questions.q4.question"),
      answer: t("pages.help.faq.questions.q4.answer"),
      href: `/${locale}/story/privacy-policy`,
    },
    {
      question: t("pages.help.faq.questions.longChats.question"),
      answer: t("pages.help.faq.questions.longChats.answer"),
      href: `/${locale}/cortex`,
    },
    {
      question: t("pages.help.faq.questions.q7.question"),
      answer: t("pages.help.faq.questions.q7.answer"),
      href: `/${locale}/docs/api`,
    },
    {
      question: t("pages.help.faq.questions.q8.question", { appName }),
      answer: t("pages.help.faq.questions.q8.answer", { appName }),
      href: `/${locale}/story/self-host`,
    },
    {
      question: t("pages.help.faq.questions.q9.question"),
      answer: t("pages.help.faq.questions.q9.answer", {
        steps: DEFAULT_TURN_STEP_LIMIT,
        minSteps: MIN_TURN_STEP_LIMIT,
        maxSteps: MAX_TURN_STEP_LIMIT,
      }),
      href: `/${locale}/story/blog/interactive-coding-agent`,
    },
    {
      question: t("pages.help.faq.questions.q10.question"),
      answer: t("pages.help.faq.questions.q10.answer"),
      href: `/${locale}/models`,
    },
    {
      question: t("pages.help.faq.questions.q11.question"),
      answer: t("pages.help.faq.questions.q11.answer", { appName }),
      href: `/${locale}/story/framework`,
    },
  ];

  const faq = questions.flatMap(({ about, href, ...entry }) => {
    if (
      (about === "website" && !(websiteOn && sellsCredits)) ||
      (about === "creditSales" && !sellsCredits)
    ) {
      return [];
    }
    const open = websiteOn || !isWebsitePath(href);
    return [{ ...entry, href: open ? href : undefined }];
  });

  const { t: skillT } = skillsT.scopedT(locale);
  const guideFolder = user.isPublic
    ? DefaultFolderId.INCOGNITO
    : DefaultFolderId.PRIVATE;
  const guideQuery = new URLSearchParams({ skill: FIRST_STEPS_SKILL_ID });
  const guideHref = `/${locale}/threads/${guideFolder}/new?${guideQuery}`;

  const notAllowedItems = [
    t("pages.help.notAllowed.items.csam"),
    t("pages.help.notAllowed.items.intimate"),
    t("pages.help.notAllowed.items.deepfakes"),
    t("pages.help.notAllowed.items.impersonation"),
    t("pages.help.notAllowed.items.otherLaw"),
  ];

  return (
    <Div className={cn(SITE_CONTAINER, "py-8")}>
      <Div className="text-center mb-10">
        <H1 className="text-4xl font-bold mb-4 bg-clip-text text-transparent bg-linear-to-br from-cyan-500 to-blue-600 text-center">
          {t("pages.help.title")}
        </H1>
        <P className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto text-center">
          {t("pages.help.subtitle")}
        </P>
      </Div>

      <Section className="mb-12 flex flex-col gap-5 rounded-xl border border-border bg-card p-6 shadow-sm">
        <Div className="flex flex-wrap items-center justify-between gap-4">
          <Div>
            <H2 className="m-0 border-none p-0 text-lg font-semibold">
              {skillT("skills.firstSteps.name")}
            </H2>
            <P className="mt-1 mb-0 text-sm text-muted-foreground">
              {skillT("skills.firstSteps.tagline")}
            </P>
          </Div>
          <Link
            href={guideHref}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            {t("pages.help.guide.open")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Div>

        <Div className="flex flex-col gap-4 border-t border-border pt-5 lg:flex-row lg:items-center lg:justify-between">
          <Div className="min-w-0">
            <H2 className="m-0 border-none p-0 text-lg font-semibold text-foreground">
              {t("pages.help.directSupport.title")}
            </H2>
            <P className="mt-1 mb-0 text-sm text-muted-foreground">
              {t("pages.help.directSupport.note")}
            </P>
          </Div>
          <Div className="flex flex-wrap items-center gap-3">
            <Link
              href="#contact"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
              <MessageSquare className="h-4 w-4" />
              {t("pages.help.directSupport.formCta")}
            </Link>
            <ExternalLink
              href={`mailto:${supportEmail}`}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <Mail className="h-4 w-4 text-primary" />
              {supportEmail}
            </ExternalLink>
            <Link
              href={configT("social.discordInvite")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <SiDiscord className="h-4 w-4 text-primary" />
              {t("pages.help.info.discord")}
            </Link>
            {websiteOn && (
              <Link
                href={`/${locale}/status`}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                <Activity className="h-4 w-4 text-primary" />
                {t("pages.help.directSupport.statusCta")}
              </Link>
            )}
          </Div>
        </Div>
      </Section>

      {/* FAQ */}
      <Section className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 p-8 mb-16">
        <H2 className="text-2xl font-bold mb-6 text-center">
          {t("pages.help.faq.title")}
        </H2>
        <JsonLd
          id="faq-structured-data"
          data={buildFaqStructuredData(
            faq.map(({ question, answer }) => ({ question, answer })),
          )}
        />
        <Div className="grid md:grid-cols-2 gap-8">
          {faq.map(({ question, answer, href }) => (
            <Div key={question}>
              <H3 className="text-lg font-semibold mb-2">{question}</H3>
              <P className="text-gray-600 dark:text-gray-300">{answer}</P>
              {href && (
                <Link
                  className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                  href={href}
                >
                  {t("pages.help.faq.more")}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </Div>
          ))}
        </Div>
      </Section>

      {/* What's not allowed: plain summary of the ToS "Illegal Use" section */}
      <Section
        id="not-allowed"
        className="mb-16 scroll-mt-24 rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8"
      >
        <H2 className="mb-3 border-none p-0 text-2xl font-bold">
          {t("pages.help.notAllowed.title")}
        </H2>
        <P className="mt-0 mb-4 text-gray-600 dark:text-gray-300">
          {t("pages.help.notAllowed.intro", { appName })}
        </P>
        <Div className="mb-4 flex flex-col gap-3">
          {notAllowedItems.map((item) => (
            <Div key={item} className="flex items-start gap-3">
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
              <P className="m-0 text-gray-700 dark:text-gray-200">{item}</P>
            </Div>
          ))}
        </Div>
        <P className="mt-0 mb-4 text-gray-600 dark:text-gray-300">
          {t("pages.help.notAllowed.consequences")}
        </P>
        {websiteOn && (
          <Link
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            href={`/${locale}/story/terms-of-service#illegal-use`}
          >
            {t("pages.help.notAllowed.link")}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </Section>

      {/* Guides */}
      {websiteOn && (
        <Section className="mb-16">
          <H2 className="mb-6 border-none p-0 text-2xl font-bold">
            {t("pages.help.guides.title")}
          </H2>
          {guides}
        </Section>
      )}

      {/* Contact */}
      <Section id="contact" className="scroll-mt-24">
        <H2 className="mb-2 border-none p-0 text-2xl font-bold">
          {t("pages.help.info.title")}
        </H2>
        <P className="mt-0 mb-6 text-gray-600 dark:text-gray-300">
          {t("pages.help.info.intro")}
        </P>
        <ContactEndpointForm locale={locale} user={user} platform={platform} />
      </Section>
    </Div>
  );
}
