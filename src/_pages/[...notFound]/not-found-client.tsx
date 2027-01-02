"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { appHomePath } from "next-vibe/core/site/app-home";
import { Button } from "next-vibe/ui/components/button";
import { Card, CardContent } from "next-vibe/ui/components/card";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Compass } from "next-vibe/ui/components/icons/Compass";
import { Home } from "next-vibe/ui/components/icons/Home";
import { Link } from "next-vibe/ui/components/link";
import { H1, H2, P } from "next-vibe/ui/components/typography";
import { historyBackOr } from "next-vibe/ui/lib/location";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { SITE_CONTAINER } from "@/_pages/(unbottled)/story/constants";

import { scopedTranslation as pageT } from "./i18n";

export function NotFoundBackButton({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = pageT.scopedT(locale);
  const home = `/${locale}${appHomePath()}`;
  return (
    <Div className="min-h-screen bg-primary/5 bg-linear-to-b from-primary/5 to-background flex flex-col justify-center py-12">
      <Div className={cn(SITE_CONTAINER, "flex justify-center")}>
        <Card className="w-full max-w-3xl border-none shadow-xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <CardContent className="p-0 overflow-hidden">
            <Div className="grid md:grid-cols-2">
              {/* Left side - Illustration */}
              <Div className="relative h-64 md:h-full bg-primary overflow-hidden">
                {/* Self-hosted (public/images): no third-party request on a 404. */}
                <Div className="absolute inset-0 opacity-20 bg-[url('/images/not-found-bg.jpg')] bg-cover bg-center" />
                <Div className="relative z-10 h-full flex flex-col items-center justify-center p-6 text-white">
                  <Div className="animate-float">
                    {/* Local icon: the external popsy.co illustration went
                        dead and every 404 rendered a broken image. */}
                    <Compass
                      aria-label={t("pages.notFound.title")}
                      className="mx-auto h-40 w-40"
                    />
                  </Div>
                  <H1 className="text-7xl font-bold mt-4 animate-pulse-slow">
                    404
                  </H1>
                </Div>
              </Div>

              {/* Right side - Content */}
              <Div className="p-8 md:p-10 flex flex-col justify-center">
                <H2 className="text-3xl font-bold mb-4 text-primary">
                  {t("pages.notFound.title")}
                </H2>
                <P className="text-gray-600 dark:text-gray-300 mb-8">
                  {t("pages.notFound.description")}
                </P>

                {/* Buttons */}
                <Div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    variant="outline"
                    className="group"
                    onClick={() => historyBackOr(home)}
                  >
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    {t("pages.notFound.goBack")}
                  </Button>
                  <Button asChild className="group">
                    <Link href={home}>
                      <Home className="mr-2 h-4 w-4" />
                      {t("pages.notFound.goHome")}
                    </Link>
                  </Button>
                </Div>
              </Div>
            </Div>
          </CardContent>
        </Card>
      </Div>
    </Div>
  );
}
