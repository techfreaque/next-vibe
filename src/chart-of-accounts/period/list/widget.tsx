"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import {
  StatusPill,
  type StatusPillVariant,
} from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useEffect, useRef } from "react";

import {
  useToolCompanyId,
  useWorkspaceCompany,
} from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import { PeriodStatus, PeriodStatusOptions } from "../../enum";
import type definition from "./definition";
import type { CoaPeriodListResponseOutput } from "./definition";

type Period = NonNullable<CoaPeriodListResponseOutput["periods"]>[number];

function PeriodRow({
  period,
  onView,
  statusLabel,
  locale,
  showCompany,
}: {
  period: Period;
  onView: (id: string) => void;
  statusLabel: string;
  locale: CountryLanguage;
  showCompany: boolean;
}): JSX.Element {
  const isOpen = period.status === PeriodStatus.OPEN;
  const statusVariant: StatusPillVariant = isOpen
    ? "success"
    : period.status === PeriodStatus.LOCKED
      ? "danger"
      : "muted";
  const dateSpan = `${formatDocDate(period.startDate, locale)} – ${formatDocDate(period.endDate, locale)}`;

  return (
    <Button
      type="button"
      variant="ghost"
      className="h-auto min-h-11 w-full justify-start gap-3 rounded-none border-b px-4 py-3 text-start font-normal last:border-b-0 hover:bg-muted/30"
      onClick={() => {
        onView(period.id);
      }}
    >
      <Span className="flex min-w-0 flex-1 flex-col gap-0.5 whitespace-normal">
        <Span
          className={`text-sm font-medium ${isOpen ? "text-foreground" : "text-muted-foreground"}`}
        >
          {period.name}
        </Span>
        <Span className="text-xs text-muted-foreground tabular-nums">
          {showCompany && period.companyName
            ? `${period.companyName} · ${dateSpan}`
            : dateSpan}
        </Span>
      </Span>
      <StatusPill
        status={period.status}
        label={statusLabel}
        variant={statusVariant}
      />
    </Button>
  );
}

export function CoaPeriodListWidget(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _props: {
    field: (typeof definition.GET)["fields"];
  },
): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const response = useWidgetResponse();
  const read = useWidgetEndpointMutations()?.read;
  const toolCompanyId = useToolCompanyId();
  const workspace = useWorkspaceCompany();
  const onPick =
    usePickerCallback<
      NonNullable<
        (typeof definition.GET.types.ResponseOutput)["periods"]
      >[number]
    >();
  const isPickerMode = !!onPick;
  const showControls = interactive && !responseOnly && !isPickerMode;
  const companyId = form.watch("companyId") ?? toolCompanyId;
  const selectedStatus = form.watch("status") ?? "";

  // Auto-load on mount — companyId is optional, backend returns all companies
  const didAutoSubmit = useRef(false);
  useEffect(() => {
    if (!onSubmit || didAutoSubmit.current) {
      return;
    }
    didAutoSubmit.current = true;
    onSubmit();
  }, [onSubmit]);

  const applyCompany = (nextCompanyId?: string): void => {
    form.setValue("companyId", nextCompanyId, { shouldDirty: true });
    onSubmit?.();
  };

  const applyStatus = (
    nextStatus?: (typeof PeriodStatusOptions)[number]["value"],
  ): void => {
    form.setValue("status", nextStatus, { shouldDirty: true });
    onSubmit?.();
  };

  const handleView = (periodId: string): void => {
    if (isPickerMode) {
      const period = (data?.periods ?? []).find((p) => p.id === periodId);
      if (period && onPick) {
        onPick(period);
        navigation.pop();
      }
      return;
    }
    void (async (): Promise<void> => {
      const def = await import("../[periodId]/get/definition");
      navigation.push(def.default.GET, {
        urlPathParams: { periodId },
      });
    })();
  };

  const handleCreate = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../create/definition");
      navigation.push(def.default.POST, {
        data: companyId ? { companyId } : undefined,
      });
    })();
  };

  const backButton =
    showControls && navigation.canGoBack ? (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => navigation.pop()}
      >
        <ChevronLeft className="h-4 w-4" />
        {t("get.widget.back")}
      </Button>
    ) : undefined;

  if (response?.success === false) {
    return (
      <WidgetShell layout="page" className="mx-auto max-w-3xl">
        <WidgetHeader
          size="page"
          title={t("get.title")}
          subtitle={t("get.description")}
          backButton={backButton}
        />
        <EmptyBlock
          size="page"
          className="rounded-xl border bg-card"
          title={t("get.widget.loadFailed")}
          message={response.message}
          action={
            read && interactive
              ? {
                  label: t("get.widget.retry"),
                  onClick: () => void read.refetch(),
                }
              : undefined
          }
        />
      </WidgetShell>
    );
  }

  if (!data) {
    return (
      <WidgetShell layout="page" className="mx-auto max-w-3xl">
        <WidgetHeader
          size="page"
          title={t("get.title")}
          subtitle={t("get.description")}
          backButton={backButton}
        />
        <LoadingBlock message={t("get.widget.loading")} />
      </WidgetShell>
    );
  }

  const periods = data.periods ?? [];
  const hasFilters = Boolean(selectedStatus || (!toolCompanyId && companyId));

  return (
    <WidgetShell layout="page" className="mx-auto max-w-3xl">
      <WidgetHeader
        size="page"
        title={t("get.title")}
        subtitle={t("get.description")}
        backButton={backButton}
        actions={
          !isPickerMode && interactive && !responseOnly ? (
            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={handleCreate}
            >
              {t("get.widget.createButton")}
            </Button>
          ) : undefined
        }
      />

      {showControls && (
        <Div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-card p-3">
          <Div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant={!selectedStatus ? "default" : "outline"}
              onClick={() => applyStatus(undefined)}
            >
              {t("get.widget.allStatuses")}
            </Button>
            {PeriodStatusOptions.map((opt) => (
              <Button
                key={opt.value}
                type="button"
                size="sm"
                variant={selectedStatus === opt.value ? "default" : "outline"}
                onClick={() => applyStatus(opt.value)}
              >
                {t(opt.label)}
              </Button>
            ))}
          </Div>
          {!toolCompanyId && (
            <DocumentScopePicker
              kind="company"
              value={companyId}
              appliedLabel={
                workspace?.companies.find(({ id }) => id === companyId)?.name
              }
              onSelect={(id) => applyCompany(id)}
              onClear={() => applyCompany(undefined)}
            />
          )}
        </Div>
      )}

      {periods.length > 0 ? (
        <Div className="rounded-lg border bg-card overflow-hidden">
          <Div className="flex items-center gap-3 px-4 py-2 bg-muted/50 border-b text-xs font-medium text-muted-foreground">
            <Span className="flex-1">{t("get.response.name")}</Span>
            <Span className="shrink-0">{t("get.response.status")}</Span>
          </Div>
          {periods.map((period) => (
            <PeriodRow
              key={period.id}
              period={period}
              locale={locale}
              showCompany={!companyId}
              onView={handleView}
              statusLabel={t(
                period.status === PeriodStatus.OPEN
                  ? PeriodStatus.OPEN
                  : period.status === PeriodStatus.LOCKED
                    ? PeriodStatus.LOCKED
                    : PeriodStatus.CLOSED,
              )}
            />
          ))}
        </Div>
      ) : (
        <EmptyBlock
          title={t(
            hasFilters ? "get.widget.emptyFiltered" : "get.widget.empty",
          )}
          message={t(
            hasFilters
              ? "get.widget.emptyFilteredHint"
              : "get.widget.emptyHint",
          )}
          action={
            hasFilters && showControls
              ? {
                  label: t("get.widget.clearFilters"),
                  onClick: () => {
                    form.setValue("status", undefined, { shouldDirty: true });
                    if (!toolCompanyId) {
                      form.setValue("companyId", undefined, {
                        shouldDirty: true,
                      });
                    }
                    onSubmit?.();
                  },
                }
              : !isPickerMode && showControls
                ? {
                    label: t("get.widget.createButton"),
                    onClick: handleCreate,
                  }
                : undefined
          }
        />
      )}
    </WidgetShell>
  );
}
