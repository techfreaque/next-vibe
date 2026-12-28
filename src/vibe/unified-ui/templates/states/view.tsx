"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Alert } from "next-vibe/ui/components/alert";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import {
  EmptyBlock,
  type EmptyBlockAction,
} from "next-vibe/ui/components/empty-block";
import { CheckCircle2 } from "next-vibe/ui/components/icons/CheckCircle2";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import type { JSX, ReactNode } from "react";

import type { UiKind } from "../../../core/definition/ui-metadata";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import {
  AdminRecordDetail,
  type AdminRecordSkeleton,
} from "../../_shared/admin-record-detail";
import { ToolUnavailableState } from "../../_shared/tool-unavailable-state";
import { scopedTranslation } from "./i18n";
import type { ToolPageState } from "./model";

export interface ToolPageStateActions {
  back: EmptyBlockAction;
  retry?: () => void;
  firstRun?: EmptyBlockAction;
  removeFilter?: EmptyBlockAction;
  widerRange?: EmptyBlockAction;
  queueHistory?: EmptyBlockAction;
}

const skeletonShape = {
  collection: "table",
  record: "record",
  action: "form",
  report: "table",
  dashboard: "dashboard",
} satisfies Record<UiKind, AdminRecordSkeleton>;

function AnalyticsSkeleton({
  kind,
  title,
  loading,
}: {
  kind: "report" | "dashboard";
  title: string;
  loading: string;
}): JSX.Element {
  return (
    <WidgetShell layout="page">
      <WidgetHeader size="page" title={title} border={false} />
      <Div aria-live="polite" aria-busy="true">
        <P className="sr-only">{loading}</P>
        <Div aria-hidden="true" className="flex flex-col gap-3">
          <Div className="flex flex-col gap-3 rounded-xl border bg-card p-4">
            <Skeleton className="h-6 w-3/5" />
            {kind === "dashboard" && (
              <Div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[0, 1, 2, 3].map((item) => (
                  <Skeleton key={item} className="h-20" />
                ))}
              </Div>
            )}
          </Div>
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-9 w-full" />
          {kind === "report" ? (
            <Div className="divide-y rounded-xl border bg-card">
              {[0, 1, 2, 3].map((line) => (
                <Div
                  key={line}
                  className="flex items-center justify-between gap-4 p-4"
                >
                  <Skeleton className="h-4 w-2/5" />
                  <Skeleton className="h-4 w-16" />
                </Div>
              ))}
            </Div>
          ) : (
            <Skeleton className="h-44 w-full" />
          )}
        </Div>
      </Div>
    </WidgetShell>
  );
}

export function ToolPageStateView({
  state,
  kind,
  locale,
  title,
  actions,
  picker,
}: {
  state: ToolPageState;
  kind: UiKind;
  locale: CountryLanguage;
  title: string;
  actions: ToolPageStateActions;
  picker?: ReactNode;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const formatTime = (time: number): string =>
    new Intl.DateTimeFormat(stableIntlLocale(locale), {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(time);

  switch (state.kind) {
    case "ready":
      return null;
    case "missing-argument":
      return <>{picker}</>;
    case "unavailable":
      return state.recordMissing ? (
        <EmptyBlock
          size="page"
          title={t("recordMissing")}
          action={actions.back}
        />
      ) : (
        <ToolUnavailableState
          reason="permission"
          locale={locale}
          back={actions.back}
        />
      );
    case "loading":
      if (kind === "report" || kind === "dashboard") {
        return (
          <AnalyticsSkeleton kind={kind} title={title} loading={t("loading")} />
        );
      }
      return (
        <AdminRecordDetail
          title={title}
          locale={locale}
          state={{
            kind: "loading",
            label: t("loading"),
            skeleton: skeletonShape[kind],
          }}
        />
      );
    case "failed":
      if (state.hasCachedData) {
        return (
          <Alert
            variant="warning"
            className="flex flex-wrap items-center justify-between gap-3"
          >
            <Div className="min-w-0">
              <P className="font-medium">{t("failed")}</P>
              <P className="text-sm text-muted-foreground">
                {state.cachedAt === undefined
                  ? t("cached")
                  : t("cachedAt", { time: formatTime(state.cachedAt) })}
              </P>
            </Div>
            {actions.retry && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={actions.retry}
              >
                {t("retry")}
              </Button>
            )}
          </Alert>
        );
      }
      return (
        <Alert variant="destructive" className="border-0 bg-transparent p-0">
          <AdminRecordDetail
            title={title}
            locale={locale}
            state={{
              kind: "error",
              title: t("failed"),
              action: actions.retry
                ? { label: t("retry"), onClick: actions.retry }
                : actions.back,
              secondaryAction: actions.retry ? actions.back : undefined,
            }}
          />
        </Alert>
      );
    case "stale": {
      const notices = new Map<string, string>();
      for (const { id, label, state: freshness, asOf } of state.sources) {
        const time = asOf === undefined ? Number.NaN : Date.parse(asOf);
        const timing = Number.isFinite(time)
          ? ` ${t("asOf", { time: formatTime(time) })}`
          : "";
        const message = t(freshness);
        notices.set(
          label ? id : `${freshness}${timing}`,
          label ? `${label}. ${message}.${timing}` : `${message}.${timing}`,
        );
      }
      return (
        <Alert variant="warning" className="flex flex-col gap-1 p-3">
          {[...notices].map(([key, notice]) => (
            <P key={key} className="text-sm">
              {notice}
            </P>
          ))}
        </Alert>
      );
    }
    case "first-run":
      return <EmptyBlock title={t("firstRun")} action={actions.firstRun} />;
    case "filtered-empty":
      return (
        <EmptyBlock
          title={t("filteredEmpty")}
          action={actions.removeFilter}
          secondaryAction={actions.widerRange}
        />
      );
    case "queue-zero":
      return (
        <EmptyBlock
          icon={<CheckCircle2 className="size-5 text-success" />}
          title={t("queueZero")}
          action={actions.queueHistory}
        />
      );
  }
}
