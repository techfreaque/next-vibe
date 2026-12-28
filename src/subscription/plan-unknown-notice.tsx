"use client";

/**
 * Stands where the plan would be when the plan could not be read. A failed
 * read says nothing about the plan, so nothing here claims "no plan" and
 * nothing sells one (a member with a plan would start a second).
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";
import { useEffect, useRef } from "react";

import { useSubscription } from "./hooks";
import { scopedTranslation } from "./i18n";

/** Most failed reads are a busy moment: ask once more without a tap. */
const SECOND_READ_MS = 3000;

export function PlanUnknownNotice({
  locale,
  user,
  logger,
  className,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  className?: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const read = useSubscription(logger, user).read;
  const refetch = read?.refetch;
  const askAgain = useRef(refetch);
  useEffect(() => {
    askAgain.current = refetch;
  });
  useEffect(() => {
    const timer = setTimeout(() => void askAgain.current?.(), SECOND_READ_MS);
    return (): void => clearTimeout(timer);
  }, []);

  return (
    <Div
      role="alert"
      data-testid="plan-unknown"
      className={cn(
        "flex flex-col items-start gap-4 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5",
        className,
      )}
    >
      <Div className="flex min-w-0 flex-col gap-1">
        <Span className="text-base font-semibold">
          {t("planUnknown.title")}
        </Span>
        <Span className="text-[15px] text-muted-foreground">
          {t("planUnknown.body")}
        </Span>
      </Div>
      <Button
        type="button"
        variant="outline"
        data-testid="plan-unknown-retry"
        className="h-11 shrink-0 px-5 text-base"
        disabled={read?.isFetching}
        onClick={() => void refetch?.()}
      >
        {read?.isFetching && <Loader2 className="h-4 w-4 animate-spin" />}
        {t("planUnknown.retry")}
      </Button>
    </Div>
  );
}
