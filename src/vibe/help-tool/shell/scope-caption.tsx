"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Section } from "next-vibe/ui/components/section";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { scopedTranslation } from "./i18n";

export interface ToolsScopeCaptionProps {
  locale: CountryLanguage;
  scope: string;
  basis: "today" | "directory" | "account";
  directoryCheckedAt?: string;
  className?: string;
}

export function ToolsScopeCaption({
  locale,
  scope,
  basis,
  directoryCheckedAt,
  className,
}: ToolsScopeCaptionProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const date = new Intl.DateTimeFormat(toIntlLocale(locale), {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const time = new Intl.DateTimeFormat(toIntlLocale(locale), {
    timeStyle: "short",
    timeZone: "UTC",
  });
  const checkedAt = directoryCheckedAt
    ? new Date(directoryCheckedAt)
    : undefined;
  const validCheckedAt =
    checkedAt && !Number.isNaN(checkedAt.valueOf()) ? checkedAt : undefined;
  const snapshotDay = validCheckedAt ? date.format(validCheckedAt) : undefined;
  const period = t("scope.snapshot");
  const freshness = validCheckedAt
    ? t("scope.directoryCheckedAt", {
        time: `${date.format(validCheckedAt)}, ${time.format(validCheckedAt)} UTC`,
      })
    : t("scope.directoryUnchecked");

  if (basis === "account") {
    return (
      <Section
        ariaLabel={t("scope.label")}
        className={cn(
          "flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1 text-[11px] leading-4 text-muted-foreground sm:text-xs",
          className,
        )}
      >
        <Span className="min-w-0 break-words font-medium text-foreground">
          {scope}
        </Span>
        <Span className="min-w-0 break-words">{t("scope.signedIn")}</Span>
      </Section>
    );
  }

  if (basis === "today") {
    return (
      <Section
        ariaLabel={t("scope.label")}
        className={cn(
          "flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1 text-[11px] leading-4 text-muted-foreground sm:text-xs",
          className,
        )}
      >
        <Span className="min-w-0 break-words font-medium text-foreground">
          {scope}
        </Span>
        {snapshotDay && (
          <Span className="min-w-0 break-words">{snapshotDay}</Span>
        )}
      </Section>
    );
  }

  return (
    <Section
      ariaLabel={t("scope.label")}
      className={cn(
        "flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1 text-[11px] leading-4 text-muted-foreground sm:text-xs",
        className,
      )}
    >
      <Span className="min-w-0 break-words font-medium text-foreground">
        {scope}
      </Span>
      <Span className="min-w-0 break-words">{period}</Span>
      <Span className="min-w-0 break-words">{freshness}</Span>
    </Section>
  );
}
