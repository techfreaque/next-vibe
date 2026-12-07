"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { CheckCircle2 } from "next-vibe/ui/components/icons/CheckCircle2";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Li } from "next-vibe/ui/components/li";
import { Link } from "next-vibe/ui/components/link";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import { H1, H2, P } from "next-vibe/ui/components/typography";
import { Ul } from "next-vibe/ui/components/ul";
import { type JSX, type ReactNode, useEffect, useState } from "react";

import type { TodayT } from "./i18n";

export type TodayAction = { label: string } & (
  | { href: string; onClick?: never }
  | { href?: never; onClick: () => void }
);

export interface TodayItem {
  id: string;
  title: string;
  count: number;
  detail?: string;
  action: TodayAction;
}

export function countTodayItems(items: readonly TodayItem[]): number {
  return items.reduce((total, item) => total + item.count, 0);
}

export function TodayHeading({
  question,
  detail,
}: {
  question: string;
  detail?: string;
}): JSX.Element {
  return (
    <Div className="min-w-0 space-y-1.5">
      <H1 className="break-words text-2xl font-semibold leading-tight tracking-tight lg:text-3xl">
        {question}
      </H1>
      {detail && (
        <P className="text-sm text-muted-foreground leading-snug">{detail}</P>
      )}
    </Div>
  );
}

export function TodayActionButton({
  action,
  primary = false,
  quiet = false,
}: {
  action: TodayAction;
  primary?: boolean;
  quiet?: boolean;
}): JSX.Element {
  const className =
    "h-auto min-h-11 max-w-full gap-1.5 whitespace-normal text-start";
  const variant = primary ? "default" : quiet ? "ghost" : "outline";
  if (action.href !== undefined) {
    return (
      <Button asChild size="sm" variant={variant} className={className}>
        <Link href={action.href}>
          {action.label}
          <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
        </Link>
      </Button>
    );
  }
  return (
    <Button
      type="button"
      size="sm"
      variant={variant}
      className={className}
      onClick={action.onClick}
    >
      {action.label}
      <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
    </Button>
  );
}

export function TodayPanel({
  title,
  detail,
  action,
  children,
}: {
  title: string;
  detail?: string;
  action?: TodayAction;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div className="min-w-0 space-y-4 rounded-xl border bg-card p-4 sm:p-5">
      <Div className="flex flex-wrap items-center justify-between gap-2">
        <Div className="min-w-0 space-y-1">
          <H2 className="border-0 p-0 text-sm font-semibold">{title}</H2>
          {detail && (
            <P className="text-xs text-muted-foreground leading-snug">
              {detail}
            </P>
          )}
        </Div>
        {action && <TodayActionButton action={action} quiet />}
      </Div>
      {children}
    </Div>
  );
}

export function TodayReadState({
  t,
  pending,
  onRetry,
  message,
}: {
  t: TodayT;
  pending: boolean;
  onRetry?: () => void;
  message?: string;
}): JSX.Element {
  return pending ? (
    <LoadingBlock announce message={t("loading")} />
  ) : (
    <Div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
      <P>{message ?? t("unavailable")}</P>
      {onRetry && (
        <Button type="button" size="sm" variant="outline" onClick={onRetry}>
          {t("retry")}
        </Button>
      )}
    </Div>
  );
}

export function TodayQueue({
  t,
  items,
  numbers,
  pending,
  partial,
  onRetry,
  onAttentionCount,
}: {
  t: TodayT;
  items: readonly TodayItem[];
  numbers: Intl.NumberFormat;
  pending: boolean;
  partial: boolean;
  onRetry?: () => void;
  onAttentionCount?: (count: number | undefined) => void;
}): JSX.Element {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? items : items.slice(0, 4);
  const remaining = countTodayItems(items);
  const verified = pending || partial ? undefined : remaining;
  useEffect(() => onAttentionCount?.(verified), [onAttentionCount, verified]);
  useEffect(
    () => (): void => {
      onAttentionCount?.(undefined);
    },
    [onAttentionCount],
  );
  return (
    <Div className="min-w-0 space-y-2.5">
      <Div className="flex flex-wrap items-center justify-between gap-2">
        <H2 className="border-0 p-0 text-base font-semibold">
          {t("needsYou")}
        </H2>
        {(remaining > 0 || (!pending && !partial)) && (
          <Span
            className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium tabular-nums text-primary"
            aria-live="polite"
          >
            {t(partial || pending ? "remainingKnown" : "remaining", {
              count: numbers.format(remaining),
            })}
          </Span>
        )}
      </Div>
      {items.length > 0 && (
        <Ul className="m-0 list-none divide-y rounded-xl border bg-card p-0">
          {shown.map(({ id, count, title, detail, action }, index) => (
            <Li
              key={id}
              className="grid min-w-0 items-center gap-2.5 p-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:px-4"
            >
              <Div className="flex min-w-0 items-start gap-3">
                <Span className="grid min-h-8 min-w-8 shrink-0 place-items-center rounded-lg border border-primary/20 bg-primary/10 px-1.5 text-sm font-semibold tabular-nums text-primary">
                  {numbers.format(count)}
                </Span>
                <Div className="min-w-0 space-y-0.5">
                  <P className="break-words text-sm font-medium leading-snug">
                    {title}
                  </P>
                  {detail && (
                    <P className="break-words text-xs leading-relaxed text-muted-foreground">
                      {detail}
                    </P>
                  )}
                </Div>
              </Div>
              <Div className="justify-self-start sm:justify-self-end">
                <TodayActionButton action={action} primary={index === 0} />
              </Div>
            </Li>
          ))}
        </Ul>
      )}
      {items.length > 4 && (
        <Button
          type="button"
          variant="outline"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {t(expanded ? "fewerItems" : "moreItems")}
        </Button>
      )}
      {(pending || partial) && (
        <Div className="rounded-xl border bg-card p-4">
          <TodayReadState
            t={t}
            pending={pending}
            onRetry={onRetry}
            message={t("operations.partial")}
          />
        </Div>
      )}
      {items.length === 0 && !pending && !partial && (
        <P className="rounded-xl border bg-card p-4 text-sm text-muted-foreground leading-snug">
          {t("clear")}
        </P>
      )}
    </Div>
  );
}

export interface TodayOutcome {
  id: string;
  title: string;
  detail?: string;
}

export function TodayDone({
  t,
  outcomes,
  pending,
  empty,
}: {
  t: TodayT;
  outcomes: readonly TodayOutcome[];
  pending: boolean;
  empty: string;
}): JSX.Element {
  return (
    <Div className="min-w-0 space-y-2.5">
      <H2 className="border-0 p-0 text-base font-semibold">{t("done")}</H2>
      {outcomes.length > 0 ? (
        <Ul className="m-0 list-none divide-y rounded-xl border bg-card p-0">
          {outcomes.map(({ id, title, detail }) => (
            <Li key={id} className="flex min-w-0 items-start gap-3 px-4 py-3">
              <CheckCircle2
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <Div className="min-w-0 space-y-0.5">
                <P className="break-words text-sm font-medium leading-snug">
                  {title}
                </P>
                {detail && (
                  <P className="break-words text-xs text-muted-foreground leading-snug">
                    {detail}
                  </P>
                )}
              </Div>
            </Li>
          ))}
        </Ul>
      ) : pending ? (
        <LoadingBlock announce message={t("loading")} />
      ) : (
        <P className="rounded-xl border bg-card p-4 text-sm text-muted-foreground leading-snug">
          {empty}
        </P>
      )}
    </Div>
  );
}
