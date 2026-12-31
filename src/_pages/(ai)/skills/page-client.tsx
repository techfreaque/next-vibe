"use client";

import type { SkillListResponseOutput } from "next-vibe/agent/skills/definition";
import { SkillCreateActionProvider } from "next-vibe/agent/skills/list/create-action-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Zap } from "next-vibe/ui/components/icons/Zap";
import { Link } from "next-vibe/ui/components/link";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { Span } from "next-vibe/ui/components/span";
import { H1, P } from "next-vibe/ui/components/typography";
import { assignUrl } from "next-vibe/ui/lib/location";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";
import { lazy, Suspense, useRef } from "react";

import {
  BreadcrumbTrail,
  type BreadcrumbTrailItem,
} from "@/_pages/(unbottled)/story/_shared/breadcrumbs";
import { SITE_CONTAINER } from "@/_pages/(unbottled)/story/constants";

import { scopedTranslation } from "./i18n";

// Lazy-load the skills content to avoid circular dependency TDZ in SSR.
// skills/definition.ts has a heavy import tree that creates cycles when
// imported at module top-level from a page component.
const SkillsContent = lazy(
  () => import("next-vibe/agent/skills/list/directory"),
);

interface SkillsPageClientProps {
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
  createHref: string;
  initialData: SkillListResponseOutput | undefined;
  breadcrumbs: readonly BreadcrumbTrailItem[];
  /** Server-rendered hub links, FAQ and guides below the list. */
  after: ReactNode;
}

/** Shown while the skills chunk loads - same shape as the real grid. */
function SkillsSkeleton(): JSX.Element {
  return (
    <Div className="flex flex-col gap-6" aria-busy="true">
      <Skeleton className="h-10 w-full" />
      <Div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Div key={i} className="flex gap-3 rounded-xl border bg-card p-3">
            <Skeleton className="h-10 w-10 rounded-lg" />
            <Div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-2/3" />
            </Div>
          </Div>
        ))}
      </Div>
    </Div>
  );
}

export function SkillsPageClient({
  locale,
  user,
  platform,
  createHref,
  initialData,
  breadcrumbs,
  after,
}: SkillsPageClientProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  // The list widget fills this with its create flow (signup prompt for
  // guests, inline form for members); the hero button just calls it.
  const createActionRef = useRef<(() => void) | null>(null);

  return (
    <Div className="bg-background">
      <Div className={cn(SITE_CONTAINER, "py-6")}>
        <Div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <BreadcrumbTrail items={breadcrumbs} />
          <Link
            href={`/${locale}/threads/private/new`}
            className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="mr-1 h-4 w-4" />
            {t("backToChat")}
          </Link>
        </Div>

        {/* Hero: what this page is, one line why, one action */}
        <Div className="mb-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <Div className="flex min-w-0 flex-col gap-2">
            <Div className="flex items-center gap-3">
              <Span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Zap className="h-5 w-5" />
              </Span>
              <H1 className="text-3xl font-bold tracking-tight lg:text-4xl">
                {t("title")}
              </H1>
            </Div>
            <P className="m-0 max-w-2xl text-base text-muted-foreground">
              {t("description")}
            </P>
          </Div>
          <Button
            asChild
            size="lg"
            className="h-11 shrink-0 gap-2 self-start leading-normal sm:self-auto"
          >
            <Link
              href={createHref}
              onNavigate={() => {
                if (createActionRef.current) {
                  createActionRef.current();
                } else {
                  // The list is still loading.
                  assignUrl(createHref);
                }
              }}
            >
              <Plus className="h-4 w-4" />
              {t("createCta")}
            </Link>
          </Button>
        </Div>

        <Div id="manage-skills" className="scroll-mt-4">
          <Suspense fallback={<SkillsSkeleton />}>
            <SkillCreateActionProvider actionRef={createActionRef}>
              <SkillsContent
                locale={locale}
                user={user}
                platform={platform}
                initialData={initialData}
              />
            </SkillCreateActionProvider>
          </Suspense>
        </Div>
        {after}
      </Div>
    </Div>
  );
}
