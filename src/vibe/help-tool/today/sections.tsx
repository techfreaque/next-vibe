"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { CheckCircle2 } from "next-vibe/ui/components/icons/CheckCircle2";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Li } from "next-vibe/ui/components/li";
import { Link } from "next-vibe/ui/components/link";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import { H1, H2, P } from "next-vibe/ui/components/typography";
import { Ul } from "next-vibe/ui/components/ul";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { type JSX, type ReactNode, useEffect, useState } from "react";

import type { TodayT } from "./i18n";

export type TodayAction = { label: string } & (
  | { href: string; onClick?: never }
  | { href?: never; onClick: () => void }
);

export interface TodayItemSample {
  id: string;
  primary: string;
  secondary?: string;
  meta?: string;
}

export interface TodayItem {
  id: string;
  title: string;
  count: number;
  category?: string;
  urgency?: "high" | "medium" | "normal";
  detail?: string;
  triageSummary?: string;
  why?: string;
  scopeHint?: string;
  samples?: readonly TodayItemSample[];
  action: TodayAction;
}

export function countTodayItems(items: readonly TodayItem[]): number {
  return items.reduce((total, item) => total + item.count, 0);
}

export function TodayHeading({
  eyebrow,
  question,
  detail,
  aside,
}: {
  eyebrow?: string;
  question: string;
  detail?: string;
  aside?: ReactNode;
}): JSX.Element {
  return (
    <Div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
      <Div className="min-w-0 space-y-1.5">
        {eyebrow && (
          <P className="break-words text-xs font-medium text-muted-foreground leading-snug">
            {eyebrow}
          </P>
        )}
        <H1 className="break-words text-2xl font-semibold leading-tight tracking-tight lg:text-3xl">
          {question}
        </H1>
        {detail && (
          <P className="break-words text-sm text-muted-foreground leading-snug">
            {detail}
          </P>
        )}
      </Div>
      {aside && <Div className="min-w-0 shrink-0">{aside}</Div>}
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
    "h-auto min-h-10 max-w-full gap-1.5 whitespace-normal text-start";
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
  className,
  children,
}: {
  title: string;
  detail?: string;
  action?: TodayAction;
  className?: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div
      className={cn(
        "min-w-0 space-y-4 rounded-xl border bg-card p-4 sm:p-5",
        className,
      )}
    >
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

export interface TodayBriefingMetric {
  id: string;
  label: string;
  answer: string;
  comparison?: string;
  tone?: "positive" | "negative" | "neutral";
  action?: TodayAction;
}

export function TodayBriefingTile({
  metric,
}: {
  metric: TodayBriefingMetric;
}): JSX.Element {
  const toneClass =
    metric.tone === "positive"
      ? "text-emerald-600 dark:text-emerald-400"
      : metric.tone === "negative"
        ? "text-rose-600 dark:text-rose-400"
        : "text-muted-foreground";
  const body = (
    <>
      <Div className="flex min-w-0 items-start justify-between gap-2">
        <Span className="min-w-0 break-words text-xs font-medium text-muted-foreground leading-snug">
          {metric.label}
        </Span>
        {metric.action && (
          <ChevronRight
            className="mt-0.5 size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
            aria-hidden="true"
          />
        )}
      </Div>
      <Span className="break-words text-xl font-semibold tabular-nums leading-snug text-foreground">
        {metric.answer}
      </Span>
      {metric.comparison && (
        <Span className={cn("break-words text-xs leading-snug", toneClass)}>
          {metric.comparison}
        </Span>
      )}
    </>
  );

  if (metric.action?.onClick) {
    return (
      <Button
        type="button"
        variant="ghost"
        onClick={metric.action.onClick}
        aria-label={`${metric.label}: ${metric.answer}`}
        className="group flex h-auto min-h-[5.5rem] w-full min-w-0 flex-col items-stretch justify-between gap-1.5 whitespace-normal rounded-lg border border-border/70 bg-background/60 p-3 text-start font-normal transition-colors hover:border-primary/40 hover:bg-accent/40"
      >
        {body}
      </Button>
    );
  }
  if (metric.action?.href) {
    return (
      <Button
        asChild
        variant="ghost"
        className="group flex h-auto min-h-[5.5rem] w-full min-w-0 flex-col items-stretch justify-between gap-1.5 whitespace-normal rounded-lg border border-border/70 bg-background/60 p-3 text-start font-normal transition-colors hover:border-primary/40 hover:bg-accent/40"
      >
        <Link href={metric.action.href}>{body}</Link>
      </Button>
    );
  }

  return (
    <Div className="flex min-h-[5.5rem] min-w-0 flex-col justify-between gap-1.5 rounded-lg border border-border/70 bg-background/60 p-3">
      {body}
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

function urgencyAccentClass(urgency: TodayItem["urgency"]): string {
  if (urgency === "high") {
    return "border-s-destructive";
  }
  if (urgency === "medium") {
    return "border-s-amber-500";
  }
  return "border-s-primary/40";
}

function urgencyBadgeVariant(
  urgency: TodayItem["urgency"],
): "destructive" | "secondary" | "outline" {
  if (urgency === "high") {
    return "destructive";
  }
  if (urgency === "medium") {
    return "secondary";
  }
  return "outline";
}

export function TodayQueue({
  t,
  items,
  numbers,
  pending,
  partial,
  selectedId,
  onSelect,
  onRetry,
  onAttentionCount,
  emptyHint,
  emptyActions,
}: {
  t: TodayT;
  items: readonly TodayItem[];
  numbers: Intl.NumberFormat;
  pending: boolean;
  partial: boolean;
  selectedId?: string;
  onSelect?: (id: string) => void;
  onRetry?: () => void;
  onAttentionCount?: (count: number | undefined) => void;
  emptyHint?: string;
  emptyActions?: readonly TodayAction[];
}): JSX.Element {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? items : items.slice(0, 6);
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
        <Ul className="m-0 list-none divide-y overflow-hidden rounded-xl border bg-card p-0">
          {shown.map((item, index) => {
            const isSelected = Boolean(onSelect && selectedId === item.id);
            const description = item.detail ?? item.why;
            return (
              <Li
                key={item.id}
                className={cn(
                  "grid min-w-0 items-center gap-3 border-s-2 p-3.5 transition-colors sm:grid-cols-[minmax(0,1fr)_auto] sm:px-4",
                  urgencyAccentClass(item.urgency),
                  isSelected && "lg:bg-accent/50",
                )}
              >
                <Div className="flex min-w-0 items-start gap-3">
                  <Span className="grid min-h-8 min-w-8 shrink-0 place-items-center rounded-lg border border-primary/20 bg-primary/10 px-1.5 text-sm font-semibold tabular-nums text-primary">
                    {numbers.format(item.count)}
                  </Span>
                  <Div className="min-w-0 flex-1 space-y-1">
                    {(item.category || item.urgency) && (
                      <Div className="flex flex-wrap items-center gap-1.5">
                        {item.category && (
                          <Span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                            {item.category}
                          </Span>
                        )}
                        {item.urgency && (
                          <Badge
                            variant={urgencyBadgeVariant(item.urgency)}
                            className="h-5 px-1.5 text-[10px] font-medium"
                          >
                            {t(`urgency.${item.urgency}`)}
                          </Badge>
                        )}
                      </Div>
                    )}
                    {onSelect ? (
                      <Button
                        type="button"
                        variant="link"
                        onClick={() => onSelect(item.id)}
                        aria-pressed={isSelected}
                        className="h-auto max-w-full justify-start whitespace-normal p-0 text-start text-sm font-medium leading-snug text-foreground hover:no-underline"
                      >
                        {item.title}
                      </Button>
                    ) : (
                      <P className="break-words text-sm font-medium leading-snug">
                        {item.title}
                      </P>
                    )}
                    {description && (
                      <P className="break-words text-xs leading-relaxed text-muted-foreground">
                        {description}
                      </P>
                    )}
                  </Div>
                </Div>
                <Div className="justify-self-start sm:justify-self-end">
                  <TodayActionButton
                    action={item.action}
                    primary={index === 0}
                  />
                </Div>
              </Li>
            );
          })}
        </Ul>
      )}
      {items.length > 6 && (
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
        <Div className="space-y-3 rounded-xl border bg-card p-4">
          <Div className="space-y-1">
            <P
              className={cn(
                "text-sm leading-snug",
                emptyActions && emptyActions.length > 0
                  ? "font-medium text-foreground"
                  : "text-muted-foreground",
              )}
            >
              {t("clear")}
            </P>
            {emptyHint && (
              <P className="text-xs leading-relaxed text-muted-foreground">
                {emptyHint}
              </P>
            )}
          </Div>
          {emptyActions && emptyActions.length > 0 && (
            <Div className="flex flex-wrap gap-2">
              {emptyActions.map((emptyAction, index) => (
                <TodayActionButton
                  key={emptyAction.label}
                  action={emptyAction}
                  primary={index === 0}
                />
              ))}
            </Div>
          )}
        </Div>
      )}
    </Div>
  );
}

export function TodayFocusPane({
  t,
  items,
  selectedId,
  numbers,
  onSelect,
}: {
  t: TodayT;
  items: readonly TodayItem[];
  selectedId: string | undefined;
  numbers: Intl.NumberFormat;
  onSelect: (id: string) => void;
}): JSX.Element | null {
  if (items.length === 0) {
    return null;
  }
  const currentIndex = Math.max(
    0,
    items.findIndex((item) => item.id === selectedId),
  );
  const item = items[currentIndex] ?? items[0];
  if (!item) {
    return null;
  }
  const previousItem = currentIndex > 0 ? items[currentIndex - 1] : undefined;
  const nextItem =
    currentIndex < items.length - 1 ? items[currentIndex + 1] : undefined;

  return (
    <Div className="hidden min-w-0 space-y-4 rounded-xl border bg-card p-5 lg:block">
      <Div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
        <Div className="flex min-w-0 flex-wrap items-center gap-2">
          {item.category && (
            <Span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {item.category}
            </Span>
          )}
          <Span className="text-xs text-muted-foreground tabular-nums">
            {t("focusItemOf", {
              index: numbers.format(currentIndex + 1),
              total: numbers.format(items.length),
            })}
          </Span>
        </Div>
        {items.length > 1 && (
          <Div className="flex items-center gap-1">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!previousItem}
              onClick={() => previousItem && onSelect(previousItem.id)}
              className="h-8 gap-1 px-2 text-xs"
            >
              <ChevronLeft className="size-3.5" aria-hidden="true" />
              {t("focusPrevious")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!nextItem}
              onClick={() => nextItem && onSelect(nextItem.id)}
              className="h-8 gap-1 px-2 text-xs"
            >
              {t("focusNext")}
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </Button>
          </Div>
        )}
      </Div>
      <Div className="flex items-start justify-between gap-3">
        <Div className="min-w-0 space-y-1">
          <H2 className="border-0 p-0 text-base font-semibold leading-snug">
            {item.title}
          </H2>
          {(item.triageSummary ?? item.detail) && (
            <P className="break-words text-xs text-muted-foreground leading-snug">
              {item.triageSummary ?? item.detail}
            </P>
          )}
        </Div>
        <Span className="shrink-0 rounded-lg border border-primary/20 bg-primary/10 px-2.5 py-1 text-base font-semibold tabular-nums text-primary">
          {numbers.format(item.count)}
        </Span>
      </Div>
      {(item.why || item.scopeHint) && (
        <Div className="space-y-2 rounded-lg border border-primary/20 bg-primary/5 p-3.5">
          {item.why && (
            <Div className="space-y-1">
              <P className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                {t("focusWhy")}
              </P>
              <P className="break-words text-xs leading-relaxed text-foreground">
                {item.why}
              </P>
            </Div>
          )}
          {item.scopeHint && (
            <P className="text-[11px] text-muted-foreground">
              {t("focusScope")}: {item.scopeHint}
            </P>
          )}
        </Div>
      )}
      {item.samples && item.samples.length > 0 && (
        <Div className="space-y-2">
          <P className="text-xs font-medium text-muted-foreground">
            {t("focusSamples")}
          </P>
          <Ul className="m-0 list-none divide-y rounded-lg border bg-background/60 p-0">
            {item.samples.map((sample) => (
              <Li
                key={sample.id}
                className="flex items-baseline justify-between gap-2 px-3 py-2 text-xs"
              >
                <Div className="min-w-0">
                  <P className="truncate font-medium text-foreground">
                    {sample.primary}
                  </P>
                  {sample.secondary && (
                    <P className="truncate text-muted-foreground">
                      {sample.secondary}
                    </P>
                  )}
                </Div>
                {sample.meta && (
                  <Span className="shrink-0 tabular-nums text-muted-foreground">
                    {sample.meta}
                  </Span>
                )}
              </Li>
            ))}
          </Ul>
        </Div>
      )}
      <Div className="pt-1">
        <TodayActionButton action={item.action} primary />
      </Div>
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
