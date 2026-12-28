"use client";

import {
  cortexReturnThreadPath,
  cortexViewerHref,
  cortexViewerPath,
  cortexViewerRoots,
} from "next-vibe/agent/cortex/_shared/viewer-link";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import { CortexWorkspace } from "next-vibe/agent/cortex/widget/workspace/workspace";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Brain } from "next-vibe/ui/components/icons/Brain";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LogIn } from "next-vibe/ui/components/icons/LogIn";
import { UserPlus } from "next-vibe/ui/components/icons/UserPlus";
import { Link } from "next-vibe/ui/components/link";
import { H1, H3, P } from "next-vibe/ui/components/typography";
import { useSearchParams } from "next-vibe/ui/hooks/use-navigation";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { SITE_CONTAINER } from "@/_pages/story/constants";

interface CortexPageClientProps {
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
}

export function CortexPageClient({
  locale,
  user,
}: CortexPageClientProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const search = useSearchParams();
  const linkedPath = search.get("path");
  const file = linkedPath
    ? cortexViewerPath(linkedPath, cortexViewerRoots(locale))
    : null;
  const returnTo = cortexReturnThreadPath(locale, search.get("returnTo"));
  const backToChat = returnTo ?? `/${locale}/threads/private/new`;
  const callbackUrl = cortexViewerHref(locale, file, returnTo);

  if (!user.isPublic) {
    // Workspace: one compact header row, the editor fills the viewport.
    return (
      <Div className="flex h-dvh flex-col gap-3 bg-background p-3 sm:px-4">
        <Div className="flex shrink-0 items-center gap-3">
          <Link
            href={backToChat}
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
            {t("backToChat")}
          </Link>
          <Div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10">
            <Brain className="h-4 w-4 text-primary" />
          </Div>
          <H1 className="m-0 text-lg font-semibold tracking-normal lg:text-lg">
            {t("title")}
          </H1>
          <P className="m-0 hidden min-w-0 truncate text-sm text-muted-foreground md:block">
            {t("description")}
          </P>
        </Div>
        <Div className="min-h-0 flex-1">
          <CortexWorkspace locale={locale} user={user} initialFile={file} />
        </Div>
      </Div>
    );
  }

  return (
    <Div className="bg-background min-h-screen">
      <Div className={cn(SITE_CONTAINER, "py-8")}>
        <Link
          href={backToChat}
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-8 gap-1"
        >
          <ChevronLeft className="h-4 w-4" />
          {t("backToChat")}
        </Link>

        <Div className="flex items-center gap-3 mb-1">
          <Div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
            <Brain className="h-5 w-5 text-primary" />
          </Div>
          <H1 className="text-2xl font-bold">{t("title")}</H1>
        </Div>
        <P className="text-muted-foreground text-sm mb-8">{t("description")}</P>

        <Div className="mx-auto flex w-full max-w-md flex-col items-center gap-6 rounded-xl border bg-card p-6 text-center shadow-sm sm:p-8">
          <Div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Brain className="h-6 w-6" />
          </Div>
          <Div className="flex flex-col gap-2">
            <H3 className="m-0 text-xl font-semibold tracking-tight">
              {t("signIn.title")}
            </H3>
            <P className="m-0 text-sm text-muted-foreground">
              {t("signIn.description")}
            </P>
          </Div>
          <Div className="flex w-full flex-col gap-2">
            <Button asChild className="h-11 w-full gap-2">
              <Link
                href={`/${locale}/user/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
              >
                <LogIn className="h-4 w-4" />
                {t("signIn.logIn")}
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-11 w-full gap-2">
              <Link
                href={`/${locale}/user/signup?callbackUrl=${encodeURIComponent(callbackUrl)}`}
              >
                <UserPlus className="h-4 w-4" />
                {t("signIn.signUp")}
              </Link>
            </Button>
          </Div>
        </Div>
      </Div>
    </Div>
  );
}
