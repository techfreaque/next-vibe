"use client";

import type { ModelCountsByContentLevel } from "next-vibe/agent/models/all-models";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { MessageSquare } from "next-vibe/ui/components/icons/MessageSquare";
import { Link } from "next-vibe/ui/components/link";
import { MotionDiv } from "next-vibe/ui/components/motion";
import { Section } from "next-vibe/ui/components/section";
import { Span } from "next-vibe/ui/components/span";
import { H2, P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { CapabilityShowcase } from "./capability-showcase";
import { scopedTranslation } from "./i18n";
import { ProblemStatement } from "./problem-statement";
import { StartChatLink } from "./start-chat-link";

interface TabUnbottledProps {
  locale: CountryLanguage;
  totalToolCount: number;
  totalModelCount: number;
  totalProviderCount: number;
  modelCountsByTier: ModelCountsByContentLevel;
  hasUser: boolean;
}

export function TabUnbottled({
  locale,
  totalToolCount,
  totalModelCount,
  totalProviderCount,
  modelCountsByTier,
  hasUser,
}: TabUnbottledProps): JSX.Element {
  return (
    <>
      <ProblemStatement locale={locale} />
      <CapabilityShowcase
        locale={locale}
        totalToolCount={totalToolCount}
        totalModelCount={totalModelCount}
        totalProviderCount={totalProviderCount}
        modelCountsByTier={modelCountsByTier}
      />
      <UnbottledCta
        locale={locale}
        totalModelCount={totalModelCount}
        hasUser={hasUser}
      />
    </>
  );
}

export function UnbottledCta({
  locale,
  totalModelCount,
  hasUser,
}: {
  locale: CountryLanguage;
  totalModelCount: number;
  hasUser: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);

  return (
    <Section className="dark relative overflow-hidden bg-background">
      <Div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_70%_60%_at_50%_100%,hsl(var(--primary)/0.22)_0%,transparent_70%)]" />
      <Div className="relative mx-auto w-full max-w-6xl px-4 py-24 sm:px-6 md:py-32">
        <MotionDiv
          className="max-w-2xl mx-auto text-center"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <H2 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter text-white leading-[0.95] mb-6">
            {t("home.ctaUnbottled.title")}
          </H2>
          <P className="text-base md:text-lg text-white/50 max-w-xl mx-auto mb-10 leading-relaxed">
            {t("home.ctaUnbottled.subtitle", {
              modelCount: String(totalModelCount),
            })}
          </P>
          <Div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button
              size="lg"
              className="h-12 border-0 bg-primary px-8 font-semibold text-primary-foreground shadow-lg shadow-primary/30 hover:bg-primary/90"
              asChild
            >
              <StartChatLink href={`/${locale}/threads/incognito/new`}>
                <MessageSquare className="mr-2 h-4 w-4" />
                {t("home.ctaUnbottled.primary")}
              </StartChatLink>
            </Button>
            {!hasUser && (
              <Button
                size="lg"
                variant="outline"
                className="bg-transparent border-white/20 text-white/80 hover:bg-white/8 hover:text-white hover:border-white/40 font-semibold px-8"
                asChild
              >
                <Link href={`/${locale}/user/signup`}>
                  {t("home.ctaUnbottled.secondary")}
                  <Span className="ml-1.5 text-white/40 text-xs font-normal">
                    {t("home.ctaUnbottled.secondarySub")}
                  </Span>
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            )}
          </Div>
        </MotionDiv>
      </Div>
    </Section>
  );
}
