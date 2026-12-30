"use client";

import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { type JSX, useContext } from "react";

import { documentDateFormatter } from "../../_shared/format-money";
import { currencyDisplayNames } from "../../widgets/form-fields/currency-select-field/currencies";
import { scopedTranslation } from "./i18n";
import { ToolReadCaptionContext } from "./read-caption-context";
import type { ScopePeriod } from "./read-scope";

const SEPARATOR = "·";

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
  const calendar = documentDateFormatter(locale, { timeZone: "UTC" });
  const timestamp = documentDateFormatter(locale, {
    timeZone: "UTC",
    includeTime: true,
  });
  const scopedTimestamp = documentDateFormatter(locale, {
    timeZone: scope.timezone ?? "UTC",
    includeTime: true,
  });
  const date = (value: string): string =>
    (value.length === 10 ? calendar : scopedTimestamp).format(new Date(value));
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
  // Reports and dashboards show live figures: the reader needs their company
  // and period, never the time the query ran or whether
  // the form was sent.
  const readsLive = kind === "report" || kind === "dashboard";
  const freshness =
    scope.sourceTime !== undefined
      ? t("scope.sourceAsOf", { time: timestamp.format(scope.sourceTime) })
      : updatedAt
        ? readsLive
          ? undefined
          : t("scope.queryUpdated", { time: timestamp.format(updatedAt) })
        : basis === "draft"
          ? readsLive
            ? undefined
            : t("scope.notSubmitted")
          : basis === "read"
            ? readsLive
              ? undefined
              : t("scope.updateUnknown")
            : basis === "unread"
              ? t("scope.notLoaded")
              : undefined;
  const periodLabel =
    basis === "draft"
      ? undefined
      : basis === "action-result"
        ? readsLive
          ? undefined
          : t("scope.result")
        : scope.period
          ? period(scope.period)
          : readsLive
            ? undefined
            : basis === "unread"
              ? t("scope.periodUnreported")
              : t("scope.snapshot");
  const parts = [
    scope.company ?? scopeText ?? t(`scope.${scopeKind}`),
    children,
    periodLabel,
    prior ? t("scope.comparison", { period: period(prior) }) : undefined,
    scope.currency && /^[a-z]{3}$/iu.test(scope.currency)
      ? currencyDisplayNames(locale).of(scope.currency)
      : scope.currency,
    scope.timezone,
    freshness,
  ].filter((part) => Boolean(part));
  return (
    <Div
      className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs leading-relaxed text-muted-foreground"
      data-ui-read-caption="true"
    >
      {parts.map((part, index) => (
        <Span
          key={`${index}-${part}`}
          className="inline-flex min-w-0 items-baseline gap-x-2 break-words tabular-nums"
        >
          <Span className="min-w-0 break-words">{part}</Span>
          {index < parts.length - 1 && (
            <Span aria-hidden="true" className="text-muted-foreground/60">
              {SEPARATOR}
            </Span>
          )}
        </Span>
      ))}
    </Div>
  );
}
