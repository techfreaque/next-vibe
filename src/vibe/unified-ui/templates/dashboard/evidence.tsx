"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "next-vibe/ui/components/sheet";
import { Span } from "next-vibe/ui/components/span";
import type { JSX, ReactNode } from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { scopedTranslation } from "../states/i18n";

export function AnalyticsEvidenceSheet({
  title,
  scope,
  onClose,
  children,
}: {
  title: string;
  scope: string;
  onClose: () => void;
  children: ReactNode;
}): JSX.Element {
  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <SheetContent
        side="right"
        className="w-full max-w-full overflow-y-auto sm:w-[min(100vw,42rem)] sm:max-w-none"
      >
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription className="break-words">{scope}</SheetDescription>
        </SheetHeader>
        {children}
      </SheetContent>
    </Sheet>
  );
}

interface EvidencePage {
  page: number;
  pageSize: number;
  total: number;
}

export function AnalyticsEvidenceRows({
  locale,
  result,
  pending,
  failed,
  denied,
  onRetry,
  onPage,
  children,
}: {
  locale: CountryLanguage;
  result?: EvidencePage;
  pending: boolean;
  failed: boolean;
  denied?: boolean;
  onRetry: () => void;
  onPage: (page: number) => void;
  children: ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  if (denied) {
    return <EmptyBlock title={t("evidence.unavailable")} />;
  }
  if (pending) {
    return <LoadingBlock message={t("loading")} />;
  }
  if (failed || !result) {
    return (
      <EmptyBlock
        title={t("failed")}
        action={{ label: t("retry"), onClick: onRetry }}
      />
    );
  }
  if (result.total === 0) {
    return <EmptyBlock title={t("evidence.empty")} />;
  }
  const last = Math.ceil(result.total / result.pageSize);
  const number = new Intl.NumberFormat(stableIntlLocale(locale));
  return (
    <Div className="flex min-w-0 flex-col gap-3 px-4 pb-4">
      <Div className="overflow-hidden rounded-lg border">{children}</Div>
      <Div className="flex flex-wrap items-center justify-between gap-2">
        <Span className="text-sm text-muted-foreground">
          {t("evidence.page", {
            from: number.format((result.page - 1) * result.pageSize + 1),
            to: number.format(
              Math.min(result.page * result.pageSize, result.total),
            ),
            total: number.format(result.total),
          })}
        </Span>
        {last > 1 && (
          <Div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={result.page <= 1}
              onClick={() => onPage(result.page - 1)}
            >
              {t("evidence.previous")}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={result.page >= last}
              onClick={() => onPage(result.page + 1)}
            >
              {t("evidence.next")}
            </Button>
          </Div>
        )}
      </Div>
    </Div>
  );
}
