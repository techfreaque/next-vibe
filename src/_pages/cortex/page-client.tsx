"use client";

import {
  cortexReturnThreadPath,
  cortexViewerHref,
} from "next-vibe/agent/cortex/_shared/viewer-link";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import { CortexWorkspace } from "next-vibe/agent/cortex/widget/workspace/workspace";
import {
  placeFromSearch,
  placeToSearch,
} from "next-vibe/agent/cortex/widget/workspace/workspace-types";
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
import {
  useSearchParams,
  useSilentHistory,
} from "next-vibe/ui/hooks/use-navigation";
import {
  getCurrentSearch,
  subscribeToBrowserHistory,
} from "next-vibe/ui/lib/location";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { type JSX, useMemo, useSyncExternalStore } from "react";

import { SITE_CONTAINER } from "@/_pages/story/constants";

interface CortexPageClientProps {
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
}

export function CortexPageClient({
  locale,
  user,
  platform,
}: CortexPageClientProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const linked = useSearchParams().toString();
  // Moving inside the workspace writes the address without loading a route.
  const address = useSyncExternalStore(
    subscribeToBrowserHistory,
    getCurrentSearch,
    () => linked,
  );
  const search = useMemo(() => new URLSearchParams(address), [address]);
  const { pushState, replaceState } = useSilentHistory();
  const place = useMemo(() => placeFromSearch(search), [search]);
  const returnTo = cortexReturnThreadPath(locale, search.get("returnTo"));
  const backToChat = returnTo ?? `/${locale}/threads/private/new`;
  const callbackUrl = cortexViewerHref(
    locale,
    place.view === "file" ? place.path : null,
    returnTo,
  );

  if (!user.isPublic) {
    return (
      <Div className="h-dvh">
        <CortexWorkspace
          place={place}
          onPlace={(next, how) => {
            const query = new URLSearchParams({
              ...placeToSearch(next),
              ...(returnTo && { returnTo }),
            }).toString();
            (how?.replace ? replaceState : pushState)(
              `/${locale}/cortex${query ? `?${query}` : ""}`,
            );
          }}
          leading={
            <>
              <Link
                href={backToChat}
                aria-label={t("backToChat")}
                title={t("backToChat")}
                className="-ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              >
                <ChevronLeft className="h-5 w-5" />
              </Link>
              <H1 className="m-0 truncate text-base font-semibold tracking-normal lg:text-base">
                {t("title")}
              </H1>
            </>
          }
          locale={locale}
          user={user}
          platform={platform}
        />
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
