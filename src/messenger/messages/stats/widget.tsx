/**
 * Custom Widget for Email Statistics
 */

"use client";
import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { RefreshCw } from "next-vibe/ui/components/icons/RefreshCw";
import { Search } from "next-vibe/ui/components/icons/Search";
import { Input } from "next-vibe/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { isValidEnumValue } from "next-vibe/unified-ui/_shared/enum";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import React, { useCallback } from "react";

import type {
  MessageSortFieldValue,
  MessageStatusFilterValue,
  MessageTypeFilterValue,
  SortOrderValue,
} from "../enum";
import {
  MessageSortField,
  MessageSortFieldOptions,
  MessageStatusFilter,
  MessageStatusFilterOptions,
  MessageTypeFilter,
  MessageTypeFilterOptions,
  SortOrder,
  SortOrderOptions,
} from "../enum";
import { scopedTranslation as messagesScopedTranslation } from "../i18n";
import type definition from "./definition";
import type {
  ChartTypeValue,
  DateRangePresetValue,
  TimePeriodValue,
} from "./enum";
import {
  ChartType,
  ChartTypeOptions,
  DateRangePreset,
  DateRangePresetOptions,
  TimePeriod,
  TimePeriodOptions,
} from "./enum";

export function EmailStatsContainer(): React.JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const messagesT = messagesScopedTranslation.scopedT(locale).t;
  const { push: navigate } = useWidgetNavigation();
  const { endpointMutations } = useWidgetContext();
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();

  const timePeriod: typeof TimePeriodValue =
    form.watch("timePeriod") ?? TimePeriod.month;
  const dateRangePreset: typeof DateRangePresetValue =
    form.watch("dateRangePreset") ?? DateRangePreset.last_30_days;
  const chartType: typeof ChartTypeValue =
    form.watch("chartType") ?? ChartType.line;
  const activeStatus: typeof MessageStatusFilterValue =
    form.watch("status") ?? MessageStatusFilter.ANY;
  const activeType: typeof MessageTypeFilterValue =
    form.watch("type") ?? MessageTypeFilter.ANY;
  const sortBy: typeof MessageSortFieldValue =
    form.watch("sortBy") ?? MessageSortField.CREATED_AT;
  const sortOrder: typeof SortOrderValue =
    form.watch("sortOrder") ?? SortOrder.DESC;
  const includeComparison = form.watch("includeComparison") ?? false;

  const handleTimePeriodChange = useCallback(
    (value: string): void => {
      if (isValidEnumValue(TimePeriod, value)) {
        form.setValue("timePeriod", value);
        if (onSubmit) {
          onSubmit();
        }
      }
    },
    [form, onSubmit],
  );

  const handleDateRangePresetChange = useCallback(
    (value: string): void => {
      if (isValidEnumValue(DateRangePreset, value)) {
        form.setValue("dateRangePreset", value);
        if (onSubmit) {
          onSubmit();
        }
      }
    },
    [form, onSubmit],
  );

  const handleChartTypeChange = useCallback(
    (value: string): void => {
      if (isValidEnumValue(ChartType, value)) {
        form.setValue("chartType", value);
        if (onSubmit) {
          onSubmit();
        }
      }
    },
    [form, onSubmit],
  );

  const handleStatusChange = useCallback(
    (value: typeof MessageStatusFilterValue): void => {
      form.setValue("status", value);
      if (onSubmit) {
        onSubmit();
      }
    },
    [form, onSubmit],
  );

  const handleTypeChange = useCallback(
    (value: typeof MessageTypeFilterValue): void => {
      if (value !== MessageTypeFilter.LEAD_CAMPAIGN) {
        form.setValue("type", value);
      }
      if (onSubmit) {
        onSubmit();
      }
    },
    [form, onSubmit],
  );

  const handleSortByChange = useCallback(
    (value: string): void => {
      if (isValidEnumValue(MessageSortField, value)) {
        form.setValue("sortBy", value);
        if (onSubmit) {
          onSubmit();
        }
      }
    },
    [form, onSubmit],
  );

  const handleSortOrderChange = useCallback(
    (value: string): void => {
      if (isValidEnumValue(SortOrder, value)) {
        form.setValue("sortOrder", value);
        if (onSubmit) {
          onSubmit();
        }
      }
    },
    [form, onSubmit],
  );

  const handleToggleComparison = useCallback((): void => {
    form.setValue("includeComparison", !includeComparison);
    if (onSubmit) {
      onSubmit();
    }
  }, [form, onSubmit, includeComparison]);

  const handleViewList = (): void => {
    void (async (): Promise<void> => {
      const listDef = await import("../list/definition");
      navigate(listDef.default.GET);
    })();
  };

  const handleRefresh = useCallback((): void => {
    void endpointMutations?.read?.refetch?.();
  }, [endpointMutations]);

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("get.title")}
        actions={
          <>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleViewList}
            >
              {t("widget.viewList")}
            </Button>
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
          </>
        }
      />

      {/* Filters */}
      <Div className="flex flex-col gap-2">
        {/* Time period + date range preset + chart type */}
        <Div className="flex items-center gap-2 flex-wrap">
          <Select value={timePeriod} onValueChange={handleTimePeriodChange}>
            <SelectTrigger className="h-9 w-[120px] flex-shrink-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TimePeriodOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {t(opt.label)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={dateRangePreset}
            onValueChange={handleDateRangePresetChange}
          >
            <SelectTrigger className="h-9 w-[150px] flex-shrink-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DateRangePresetOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {t(opt.label)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={chartType} onValueChange={handleChartTypeChange}>
            <SelectTrigger className="h-9 w-[140px] flex-shrink-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ChartTypeOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {t(opt.label)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleToggleComparison}
            className={cn(
              "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border transition-colors",
              includeComparison
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground",
            )}
          >
            {t("get.includeComparison.label")}
          </Button>
        </Div>

        {/* Custom date range inputs */}
        {dateRangePreset === DateRangePreset.custom && (
          <Div className="flex items-center gap-2 flex-wrap">
            <Input
              type="date"
              className="h-9 w-[160px] flex-shrink-0 text-sm"
              value={(() => {
                const v = form.watch("dateFrom");
                return v instanceof Date
                  ? v.toISOString().slice(0, 10)
                  : typeof v === "string"
                    ? v
                    : "";
              })()}
              onChange={(e) => {
                form.setValue(
                  "dateFrom",
                  e.target.value ? new Date(e.target.value) : undefined,
                );
                if (onSubmit) {
                  onSubmit();
                }
              }}
            />
            <Input
              type="date"
              className="h-9 w-[160px] flex-shrink-0 text-sm"
              value={(() => {
                const v = form.watch("dateTo");
                return v instanceof Date
                  ? v.toISOString().slice(0, 10)
                  : typeof v === "string"
                    ? v
                    : "";
              })()}
              onChange={(e) => {
                form.setValue(
                  "dateTo",
                  e.target.value ? new Date(e.target.value) : undefined,
                );
                if (onSubmit) {
                  onSubmit();
                }
              }}
            />
          </Div>
        )}

        {/* Status filter chips - scrollable */}
        <Div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
          {MessageStatusFilterOptions.map((opt) => {
            const isActive = activeStatus === opt.value;
            return (
              <Button
                key={opt.value}
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => handleStatusChange(opt.value)}
                className={cn(
                  "flex-shrink-0 inline-flex items-center px-2.5 py-1 h-7 rounded-full text-xs font-medium border",
                  isActive
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground",
                )}
              >
                {messagesT(opt.label)}
              </Button>
            );
          })}
        </Div>

        {/* Type filter chips - scrollable */}
        <Div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
          {MessageTypeFilterOptions.map((opt) => {
            const isActive = activeType === opt.value;
            return (
              <Button
                key={opt.value}
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => handleTypeChange(opt.value)}
                className={cn(
                  "flex-shrink-0 inline-flex items-center px-2.5 py-1 h-7 rounded-full text-xs font-medium border",
                  isActive
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground",
                )}
              >
                {messagesT(opt.label)}
              </Button>
            );
          })}
        </Div>

        {/* Search + sort */}
        <Div className="flex items-center gap-2">
          <Div className="flex-1 relative min-w-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              value={form.watch("search") ?? ""}
              onChange={(e) => {
                form.setValue("search", e.target.value);
                if (onSubmit) {
                  onSubmit();
                }
              }}
              placeholder={t("widget.search")}
              className="pl-9 h-9"
            />
          </Div>
          <Select value={sortBy} onValueChange={handleSortByChange}>
            <SelectTrigger className="h-9 w-[140px] flex-shrink-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MessageSortFieldOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {messagesT(opt.label)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sortOrder} onValueChange={handleSortOrderChange}>
            <SelectTrigger className="h-9 w-[110px] flex-shrink-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SortOrderOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {messagesT(opt.label)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Div>
      </Div>

      <SenseDashboardWidget inline />
    </WidgetShell>
  );
}
