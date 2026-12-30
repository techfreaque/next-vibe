/**
 * Leads Stats Custom Widget
 * Rich analytics dashboard for leads statistics
 */

"use client";
import { DateRangePreset } from "next-vibe/core/core-utils/stats-filtering.schema";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatCurrency } from "next-vibe/core/i18n/core/localization-utils";
import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { Div } from "next-vibe/ui/components/div";
import { Download } from "next-vibe/ui/components/icons/Download";
import { Filter } from "next-vibe/ui/components/icons/Filter";
import { List } from "next-vibe/ui/components/icons/List";
import { RefreshCw } from "next-vibe/ui/components/icons/RefreshCw";
import { Search } from "next-vibe/ui/components/icons/Search";
import { Upload } from "next-vibe/ui/components/icons/Upload";
import { Zap } from "next-vibe/ui/components/icons/Zap";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { Section } from "next-vibe/ui/components/section";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "next-vibe/ui/components/table";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import React, { useCallback, useEffect, useId, useState } from "react";

import { AcquisitionSource } from "../growth/acquisition";
import { AcquisitionFilterInputs } from "../growth/acquisition-filter-inputs";
import { referrerLabel } from "../growth/referrer-label";
import type definition from "./definition";

interface CustomWidgetProps {
  field: (typeof definition.GET)["fields"];
}

// ─── Main component ───────────────────────────────────────────────────────────

export function LeadsStatsContainer({
  field,
}: CustomWidgetProps): React.JSX.Element {
  const children = field.children;
  const { endpointMutations } = useWidgetContext();
  const { push: navigate } = useWidgetNavigation();
  const openReport = (report: "acquisition" | "funnel" | "abuse"): void => {
    void (async (): Promise<void> => {
      const def =
        report === "acquisition"
          ? await import("@/leads/analytics/acquisition/definition")
          : report === "funnel"
            ? await import("@/leads/analytics/funnel/definition")
            : await import("@/leads/analytics/abuse/definition");
      navigate(def.default.GET, {});
    })();
  };
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const form = useWidgetForm<typeof definition.GET>();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filtersId = useId();

  // Picking a named preset drops a stale custom range: explicit dates win
  // server-side, so leaving them set would silently override the preset.
  const dateRangePreset = form.watch("dateRangePreset");
  useEffect(() => {
    if (dateRangePreset === DateRangePreset.CUSTOM) {
      return;
    }
    if (form.getValues("dateFrom") || form.getValues("dateTo")) {
      form.setValue("dateFrom", undefined);
      form.setValue("dateTo", undefined);
    }
  }, [dateRangePreset, form]);

  const data = useWidgetValue<typeof definition.GET>();
  const handleRefresh = useCallback((): void => {
    void endpointMutations?.read?.refetch?.();
  }, [endpointMutations]);

  const handleApplyFilters = useCallback((): void => {
    if (onSubmit) {
      onSubmit();
    } else {
      void endpointMutations?.read?.refetch?.();
    }
  }, [onSubmit, endpointMutations]);

  const acquisition = data?.acquisition;
  const acquisitionCurrency = data?.acquisition?.currency ?? "EUR";
  const showAcquisitionPage = (page: number): void => {
    form.setValue("acquisitionPage", page, { shouldDirty: true });
    handleApplyFilters();
  };
  const acquisitionHeaders = [
    t("acquisition.fields.type"),
    t("acquisition.fields.refCode"),
    t("acquisition.fields.referrerHost"),
    t("acquisition.fields.source"),
    t("acquisition.fields.medium"),
    t("acquisition.fields.campaign"),
    t("acquisition.metrics.visits"),
    t("acquisition.metrics.leads"),
    t("acquisition.metrics.signups"),
    t("acquisition.metrics.firstChats"),
    t("acquisition.metrics.payers"),
    t("acquisition.metrics.revenue"),
  ];

  // ── Navigation handlers ──────────────────────────────────────────────────

  const handleViewAllLeads = useCallback((): void => {
    void (async (): Promise<void> => {
      const listDef = await import("@/leads/list/definition");
      navigate(listDef.default.GET);
    })();
  }, [navigate]);

  const handleSearchLeads = useCallback((): void => {
    void (async (): Promise<void> => {
      const searchDef = await import("@/leads/search/definition");
      navigate(searchDef.default.GET);
    })();
  }, [navigate]);

  const handleExportLeads = useCallback((): void => {
    void (async (): Promise<void> => {
      const exportDef = await import("@/leads/export/definition");
      navigate(exportDef.default.GET);
    })();
  }, [navigate]);

  const handleImportLeads = useCallback((): void => {
    void (async (): Promise<void> => {
      const importDef = await import("@/leads/import/definition");
      navigate(importDef.default.POST);
    })();
  }, [navigate]);

  const handleBatchUpdate = useCallback((): void => {
    void (async (): Promise<void> => {
      const batchDef = await import("@/leads/batch/definition");
      navigate(batchDef.default.PATCH);
    })();
  }, [navigate]);

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("widget.title")}
        backButton={<NavigateButtonWidget field={children.backButton} />}
        actions={
          <Div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              title={t("widget.refresh")}
              aria-label={t("widget.refresh")}
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </Div>
        }
      />

      {/* Quick action buttons */}
      <Div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => openReport("acquisition")}
          className="min-h-10"
        >
          {t("widget.openAcquisition")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => openReport("funnel")}
          className="min-h-10"
        >
          {t("widget.openFunnel")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => openReport("abuse")}
          className="min-h-10"
        >
          {t("widget.openAbuse")}
        </Button>
        <Button
          type="button"
          variant="default"
          size="sm"
          onClick={handleViewAllLeads}
          className="min-h-10 gap-1.5"
        >
          <List className="h-3.5 w-3.5" />
          {t("widget.viewAllLeads")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleSearchLeads}
          className="min-h-10 gap-1.5"
        >
          <Search className="h-3.5 w-3.5" />
          {t("widget.searchLeads")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleExportLeads}
          className="min-h-10 gap-1.5"
        >
          <Download className="h-3.5 w-3.5" />
          {t("widget.export")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleImportLeads}
          className="min-h-10 gap-1.5"
        >
          <Upload className="h-3.5 w-3.5" />
          {t("widget.import")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleBatchUpdate}
          className="min-h-10 gap-1.5"
        >
          <Zap className="h-3.5 w-3.5" />
          {t("widget.batchUpdate")}
        </Button>
      </Div>

      {/* Filters toggle */}
      <Div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setFiltersOpen((v) => !v);
          }}
          aria-expanded={filtersOpen}
          aria-controls={filtersId}
          className="flex min-h-10 items-center gap-1.5"
        >
          <Filter className="h-3.5 w-3.5" />
          {t("widget.filters")}
        </Button>
      </Div>

      {/* Filter panel */}
      {filtersOpen && (
        <Section
          id={filtersId}
          className="rounded-lg border p-4 flex flex-col gap-3 bg-muted/20"
        >
          <Div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            <SelectFieldWidget
              fieldName="timePeriod"
              field={children.timePeriod}
            />
            <SelectFieldWidget
              fieldName="dateRangePreset"
              field={children.dateRangePreset}
            />
            <SelectFieldWidget
              fieldName="chartType"
              field={children.chartType}
            />
            <SelectFieldWidget fieldName="status" field={children.status} />
            <SelectFieldWidget fieldName="source" field={children.source} />
            <SelectFieldWidget fieldName="country" field={children.country} />
            <SelectFieldWidget fieldName="language" field={children.language} />
            <SelectFieldWidget
              fieldName="campaignStage"
              field={children.campaignStage}
            />
            <SelectFieldWidget
              fieldName="comparisonPeriod"
              field={children.comparisonPeriod}
            />
            <SelectFieldWidget fieldName="sortBy" field={children.sortBy} />
            <SelectFieldWidget
              fieldName="sortOrder"
              field={children.sortOrder}
            />
            <TextFieldWidget fieldName="search" field={children.search} />
            <TextFieldWidget
              fieldName="journeyVariant"
              field={children.journeyVariant}
            />
            {(
              [
                "dateFrom",
                "dateTo",
                "createdAfter",
                "createdBefore",
                "updatedAfter",
                "updatedBefore",
              ] as const
            ).map((key) => (
              <Div key={key} className="flex flex-col gap-1">
                <Span className="text-xs text-muted-foreground">
                  {t(children[key].label)}
                </Span>
                <Input
                  type="date"
                  value={((): string => {
                    const v = form.watch(key);
                    return v instanceof Date
                      ? v.toISOString().slice(0, 10)
                      : "";
                  })()}
                  onChange={(e) => {
                    const picked = e.target.value
                      ? new Date(e.target.value)
                      : undefined;
                    form.setValue(key, picked);
                    // A hand-picked range IS the custom preset; keep the
                    // select in sync so it never claims a different window.
                    if (picked && (key === "dateFrom" || key === "dateTo")) {
                      form.setValue("dateRangePreset", DateRangePreset.CUSTOM);
                    }
                  }}
                  className="h-9"
                />
              </Div>
            ))}
            <NumberFieldWidget
              fieldName="minEmailsOpened"
              field={children.minEmailsOpened}
            />
            <NumberFieldWidget
              fieldName="minEmailsClicked"
              field={children.minEmailsClicked}
            />
            <NumberFieldWidget
              fieldName="minEmailsSent"
              field={children.minEmailsSent}
            />
          </Div>
          <Div className="flex flex-wrap gap-3">
            {(
              [
                "includeComparison",
                "hasEngagement",
                "isConverted",
                "hasSignedUp",
                "hasConfirmedSubscription",
                "hasBusinessName",
                "hasContactName",
                "hasPhone",
                "hasWebsite",
                "hasNotes",
                "hasUserId",
                "emailVerified",
              ] as const
            ).map((key) => (
              <Label
                key={key}
                className="flex items-center gap-2 cursor-pointer"
              >
                <Checkbox
                  checked={form.watch(key) ?? false}
                  onCheckedChange={(checked) => {
                    form.setValue(key, checked);
                  }}
                />
                <Span className="text-sm">{t(children[key].label)}</Span>
              </Label>
            ))}
          </Div>
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={handleApplyFilters}
            className="self-start"
          >
            {t("widget.applyFilters")}
          </Button>
        </Section>
      )}

      {data?.view && <SenseDashboardWidget inline filters={<></>} />}

      <SectionGroup
        title={t("acquisition.title")}
        subtitle={t("acquisition.description")}
      >
        <AcquisitionFilterInputs />
        <Div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={endpointMutations?.read?.isFetching}
            onClick={() => showAcquisitionPage(1)}
          >
            {t("acquisition.apply")}
          </Button>
          {acquisition && (acquisition.page > 1 || acquisition.hasMore) && (
            <Div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={acquisition.page <= 1}
                onClick={() => showAcquisitionPage(acquisition.page - 1)}
              >
                {t("acquisition.previous")}
              </Button>
              <Span className="text-sm tabular-nums">{acquisition.page}</Span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!acquisition.hasMore}
                onClick={() => showAcquisitionPage(acquisition.page + 1)}
              >
                {t("acquisition.next")}
              </Button>
            </Div>
          )}
        </Div>
        {acquisition &&
          (acquisition.rows.length > 0 ? (
            <Div className="overflow-x-auto rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    {acquisitionHeaders.map((name) => (
                      <TableHead key={name} className="whitespace-nowrap">
                        {name}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {acquisition.rows.map((row) => (
                    <TableRow
                      key={JSON.stringify([
                        row.sourceType,
                        row.refCode,
                        row.referrerHost,
                        row.source,
                        row.medium,
                        row.campaign,
                      ])}
                    >
                      <TableCell className="font-medium">
                        {t(row.sourceType)}
                      </TableCell>
                      <TableCell>{row.refCode}</TableCell>
                      <TableCell>
                        {referrerLabel(row, locale) ??
                          (row.sourceType === AcquisitionSource.DIRECT
                            ? t(AcquisitionSource.DIRECT)
                            : null)}
                      </TableCell>
                      <TableCell>{row.source}</TableCell>
                      <TableCell>{row.medium}</TableCell>
                      <TableCell>{row.campaign}</TableCell>
                      <TableCell className="tabular-nums">
                        {row.visits.toLocaleString(stableIntlLocale(locale))}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {row.leads.toLocaleString(stableIntlLocale(locale))}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {row.signups.toLocaleString(stableIntlLocale(locale))}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {row.firstChats.toLocaleString(
                          stableIntlLocale(locale),
                        )}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {row.payers.toLocaleString(stableIntlLocale(locale))}
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {formatCurrency(
                          row.revenue,
                          acquisitionCurrency,
                          locale,
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Div>
          ) : (
            <Span className="text-sm text-muted-foreground">
              {t("acquisition.empty")}
            </Span>
          ))}
      </SectionGroup>

      {/* Grouped stats breakdown */}
    </WidgetShell>
  );
}
