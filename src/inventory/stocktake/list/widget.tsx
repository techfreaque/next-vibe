"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { PackageCheck } from "next-vibe/ui/components/icons/PackageCheck";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { ListItem } from "next-vibe/ui/components/list-item";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { MetricGrid } from "next-vibe/ui/components/metric-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import { STOCKTAKE_STATUSES, type StocktakeStatus } from "../enum";
import type definitions from "./definition";

const ALL_FILTER = "__all__";

function isStocktakeStatus(value: string): value is StocktakeStatus {
  return STOCKTAKE_STATUSES.some((item) => item === value);
}

function stocktakeStatusVariant(
  status: StocktakeStatus,
): "success" | "warning" | "info" | "muted" {
  if (status === "POSTED") {
    return "success";
  }
  if (status === "COUNTING") {
    return "info";
  }
  if (status === "DRAFT") {
    return "warning";
  }
  return "muted";
}

export function InventoryStocktakeListWidget({
  field: { children },
}: {
  field: typeof definitions.GET.fields;
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.GET>();
  const form = useWidgetForm<typeof definitions.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showActions = interactive && !responseOnly;
  const toolCompanyId = useToolCompanyId();
  const companyId = form.watch("companyId") ?? toolCompanyId;
  const statusFilter = form.watch("status");

  useEffect(() => {
    if (!showActions || !toolCompanyId) {
      return;
    }
    if (form.getValues("companyId") !== toolCompanyId) {
      form.setValue("companyId", toolCompanyId, {
        shouldDirty: false,
        shouldValidate: true,
      });
    }
  }, [form, showActions, toolCompanyId]);

  const scoped =
    data && (companyId ?? data.scopeCompanyId) === data.scopeCompanyId
      ? data
      : undefined;

  const openCreate = (): void => {
    void (async (): Promise<void> => {
      const { default: def } = await import("../create/definition");
      navigation.push(def.POST, {
        data: companyId ? { companyId } : undefined,
      });
    })();
  };

  const openPost = (sessionId: string): void => {
    void (async (): Promise<void> => {
      const { default: def } = await import("../[sessionId]/post/definition");
      navigation.push(def.POST, {
        urlPathParams: { sessionId },
      });
    })();
  };

  const openJournal = (entryId: string): void => {
    void (async (): Promise<void> => {
      const { default: def } =
        await import("@/chart-of-accounts/journal/[entryId]/get/definition");
      navigation.push(def.GET, { urlPathParams: { entryId } });
    })();
  };

  const sessions = scoped?.sessions ?? [];
  const postedCount = sessions.filter((s) => s.status === "POSTED").length;
  const openCount = sessions.filter(
    (s) => s.status === "DRAFT" || s.status === "COUNTING",
  ).length;

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("list.title")}
        subtitle={t("list.description")}
        backButton={
          showActions && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("list.back")}
            </Button>
          ) : undefined
        }
        actions={
          showActions && scoped?.canWrite && sessions.length > 0 ? (
            <Button type="button" size="sm" onClick={openCreate}>
              <Plus className="mr-1 h-4 w-4" />
              {t("list.createAction")}
            </Button>
          ) : undefined
        }
      />

      <FormAlertWidget field={{}} />

      {showActions && (
        <Div className="flex flex-wrap items-end gap-3 rounded-lg border bg-card p-3">
          {!toolCompanyId && (
            <DocumentScopePicker
              kind="company"
              required
              value={companyId}
              onSelect={(next) => {
                form.setValue("warehouseId", undefined, { shouldDirty: true });
                form.setValue("companyId", next, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }}
            />
          )}
          <EntityPickerFieldWidget
            fieldName="warehouseId"
            field={{ ...children.warehouseId, className: "min-w-40" }}
            listData={{ companyId }}
            showPrefilled
          />
          <Div className="min-w-44">
            <Select
              value={statusFilter ?? ALL_FILTER}
              onValueChange={(value) => {
                form.setValue(
                  "status",
                  value === ALL_FILTER || !isStocktakeStatus(value)
                    ? undefined
                    : value,
                  { shouldDirty: true },
                );
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("list.allStatuses")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_FILTER}>
                  {t("list.allStatuses")}
                </SelectItem>
                {STOCKTAKE_STATUSES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {t(`status.${item}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Div>
        </Div>
      )}

      {!companyId && showActions ? (
        <Div className="rounded-lg border border-dashed bg-card">
          <EmptyBlock
            size="compact"
            icon={<PackageCheck className="h-5 w-5" />}
            title={t("list.pickCompany")}
          />
        </Div>
      ) : scoped ? (
        <>
          {sessions.length > 0 && (
            <MetricGrid columns={3}>
              <MetricCard label={t("list.totalLabel")} value={scoped.total} />
              <MetricCard
                label={t("list.openLabel")}
                value={openCount}
                variant={openCount > 0 ? "info" : "default"}
              />
              <MetricCard
                label={t("list.postedLabel")}
                value={postedCount}
                variant="success"
              />
            </MetricGrid>
          )}

          {sessions.length > 0 ? (
            <RecordTable
              label={t("fields.sessions")}
              columns={[
                { id: "sessionNumber", label: t("fields.sessionNumber") },
                { id: "asOfDate", label: t("fields.asOfDate") },
                { id: "warehouse", label: t("fields.warehouseName") },
                { id: "lines", label: t("fields.lineCount"), numeric: true },
                {
                  id: "netVariance",
                  label: t("fields.netVarianceValue"),
                  numeric: true,
                },
                {
                  id: "journal",
                  label: t("fields.varianceJournalEntryNumber"),
                },
                { id: "status", label: t("fields.status") },
                { id: "actions", label: t("fields.actions") },
              ]}
              rows={sessions.map((session) => {
                const sessionNumberCell = (
                  <Span className="font-mono font-medium">
                    {session.sessionNumber}
                  </Span>
                );
                const journalCell = session.varianceJournalEntryId ? (
                  showActions ? (
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      className="h-auto px-0 font-mono"
                      onClick={() => {
                        if (session.varianceJournalEntryId) {
                          openJournal(session.varianceJournalEntryId);
                        }
                      }}
                    >
                      {session.varianceJournalEntryNumber ??
                        t("list.openJournal")}
                    </Button>
                  ) : (
                    <Span className="font-mono">
                      {session.varianceJournalEntryNumber ?? "-"}
                    </Span>
                  )
                ) : (
                  "-"
                );
                const statusCell = (
                  <StatusPill
                    status={session.status}
                    variant={stocktakeStatusVariant(session.status)}
                    label={t(`status.${session.status}`)}
                  />
                );
                const actionsCell =
                  showActions &&
                  scoped.canWrite &&
                  (session.status === "DRAFT" ||
                    session.status === "COUNTING") ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => openPost(session.id)}
                    >
                      {t("list.postAction")}
                    </Button>
                  ) : null;
                return {
                  id: session.id,
                  cells: {
                    sessionNumber: sessionNumberCell,
                    asOfDate: formatDocDate(session.asOfDate, locale),
                    warehouse: `${session.warehouseName} (${session.warehouseCode})`,
                    lines: `${session.lineCount} (${session.varianceLineCount})`,
                    netVariance: formatMoney(
                      session.netVarianceValueCents / 100,
                      session.currency,
                      locale,
                    ),
                    journal: journalCell,
                    status: statusCell,
                    actions: actionsCell,
                  },
                };
              })}
              compact={
                <Div className="flex flex-col gap-2">
                  {sessions.map((session) => (
                    <ListItem
                      key={session.id}
                      title={`${session.sessionNumber} · ${session.warehouseName}`}
                      subtitle={`${formatDocDate(session.asOfDate, locale)} · ${session.lineCount}`}
                      meta={formatMoney(
                        session.netVarianceValueCents / 100,
                        session.currency,
                        locale,
                      )}
                      badges={
                        <StatusPill
                          status={session.status}
                          variant={stocktakeStatusVariant(session.status)}
                          label={t(`status.${session.status}`)}
                        />
                      }
                      onClick={
                        showActions &&
                        scoped.canWrite &&
                        (session.status === "DRAFT" ||
                          session.status === "COUNTING")
                          ? () => openPost(session.id)
                          : undefined
                      }
                    />
                  ))}
                </Div>
              }
            />
          ) : (
            <Div className="rounded-lg border border-dashed bg-card">
              <EmptyBlock
                size="compact"
                icon={<PackageCheck className="h-5 w-5" />}
                title={t("list.empty")}
                action={
                  showActions && scoped.canWrite
                    ? {
                        label: t("list.createAction"),
                        onClick: openCreate,
                      }
                    : undefined
                }
              />
            </Div>
          )}
        </>
      ) : null}
    </WidgetShell>
  );
}
