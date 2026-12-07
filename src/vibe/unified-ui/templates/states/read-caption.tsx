"use client";

import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { type JSX, useContext } from "react";

import { toIntlLocale } from "../../../core/i18n/core/language-utils";
import { scopedTranslation } from "./i18n";
import { ToolReadCaptionContext } from "./read-caption-context";
import type { ScopePeriod } from "./read-scope";

/** Authenticated tool frame supplies response facts. A statement can add its validated comparison. */
export function ToolReadCaption({
  comparison,
  scopeText,
  children,
}: {
  comparison?: ScopePeriod;
  scopeText?: string;
  children?: string;
}): JSX.Element | null {
  const caption = useContext(ToolReadCaptionContext);
  if (!caption) {
    return null;
  }
  const { scope, scopeKind, basis, kind, locale, updatedAt } = caption;
  const { t } = scopedTranslation.scopedT(locale);
  const intlLocale = toIntlLocale(locale);
  const calendar = new Intl.DateTimeFormat(intlLocale, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const timestamp = new Intl.DateTimeFormat(intlLocale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  });
  const date = (value: string): string =>
    value.length === 10
      ? calendar.format(new Date(value))
      : new Intl.DateTimeFormat(intlLocale, {
          dateStyle: "medium",
          timeStyle: "short",
          timeZone: scope.timezone ?? "UTC",
        }).format(new Date(value));
  const period = ({ from, to }: ScopePeriod): string =>
    from && from !== to
      ? t(to.length === 10 ? "scope.range" : "scope.interval", {
          from: date(from),
          to: date(to),
        })
      : from
        ? date(to)
        : t("scope.through", { date: date(to) });
  const prior = comparison ?? scope.comparison;
  const freshness =
    scope.sourceTime !== undefined
      ? t("scope.sourceAsOf", { time: timestamp.format(scope.sourceTime) })
      : updatedAt
        ? t("scope.queryUpdated", { time: timestamp.format(updatedAt) })
        : t(basis === "read" ? "scope.updateUnknown" : "scope.noRead");
  const periodLabel =
    basis === "draft"
      ? t("scope.draft")
      : basis === "action-result"
        ? t("scope.result")
        : scope.period
          ? period(scope.period)
          : basis === "unread" || kind === "report" || kind === "dashboard"
            ? t("scope.periodUnreported")
            : t("scope.snapshot");
  const parts = [
    scope.company ?? scopeText ?? t(`scope.${scopeKind}`),
    children,
    periodLabel,
    prior ? t("scope.comparison", { period: period(prior) }) : undefined,
    scope.currency,
    scope.timezone,
    freshness,
  ].filter((part) => Boolean(part));
  return (
    <Div
      className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs leading-relaxed text-muted-foreground"
      data-ui-read-caption="true"
    >
      {parts.map((part, index) => (
        <Span
          key={`${index}-${part}`}
          className="min-w-0 break-words tabular-nums"
        >
          {part}
        </Span>
      ))}
    </Div>
  );
}
