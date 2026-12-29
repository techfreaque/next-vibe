"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import {
  type AnalyticsFilterChip,
  AnalyticsToolbar,
} from "next-vibe/ui/components/analytics";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Switch } from "next-vibe/ui/components/switch";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { type JSX, useState } from "react";

import type definitions from "./definition";
import {
  ReferralCodeSort,
  ReferralCodeSortOptions,
  type ReferralCodeSortValue,
} from "./enum";

function isSortValue(value: string): value is ReferralCodeSortValue {
  return ReferralCodeSortOptions.some((option) => option.value === value);
}

export function ReferralOverviewWidget({
  field: { children },
}: {
  field: (typeof definitions.GET)["fields"];
}): JSX.Element {
  const value = useWidgetValue<typeof definitions.GET>();
  const form = useWidgetForm<typeof definitions.GET>();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const onSubmit = useWidgetOnSubmit();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const { read } = useWidgetEndpointMutations() ?? {};
  const canControl = interactive && !responseOnly;

  const search = form?.watch("search") ?? "";
  const activeOnly = form?.watch("activeOnly") ?? false;
  const ownerUserId = form?.watch("ownerUserId");
  const sortBy = form?.watch("sortBy") ?? ReferralCodeSort.REVENUE;
  const [draft, setDraft] = useState<string | null>(null);
  const searchInput = draft ?? search;

  function commitSearch(): void {
    if (draft === null) {
      return;
    }
    form.setValue("search", draft.trim() || undefined, { shouldDirty: true });
    setDraft(null);
    onSubmit?.();
  }

  const filterChips: AnalyticsFilterChip[] = [];
  if (search) {
    filterChips.push({
      key: "search",
      label: t("get.widget.filters.search"),
      value: search,
      onRemove: () => {
        form.setValue("search", undefined, { shouldDirty: true });
        onSubmit?.();
      },
    });
  }
  if (ownerUserId) {
    filterChips.push({
      key: "owner",
      label: t("get.widget.filters.owner"),
      value: value?.codes[0]?.ownerEmail ?? ownerUserId,
      onRemove: () => {
        form.setValue("ownerUserId", undefined, { shouldDirty: true });
        onSubmit?.();
      },
    });
  }
  if (activeOnly) {
    filterChips.push({
      key: "activeOnly",
      label: t("get.widget.filters.activeOnly"),
      value: "✓",
      onRemove: () => {
        form.setValue("activeOnly", undefined, { shouldDirty: true });
        onSubmit?.();
      },
    });
  }

  const period = value?.window;

  return (
    <SenseDashboardWidget
      filters={
        <>
          {canControl && <NavigateButtonWidget field={children.backButton} />}
          <AnalyticsToolbar
            locale={locale}
            period={period}
            value={{
              range: form?.watch("range"),
              granularity: form?.watch("granularity"),
              from: form?.watch("from"),
              to: form?.watch("to"),
            }}
            onChange={(patch) => {
              if (patch.range) {
                form.setValue("range", patch.range, { shouldDirty: true });
              }
              if (patch.granularity) {
                form.setValue("granularity", patch.granularity, {
                  shouldDirty: true,
                });
              }
              if ("from" in patch) {
                form.setValue("from", patch.from, { shouldDirty: true });
              }
              if ("to" in patch) {
                form.setValue("to", patch.to, { shouldDirty: true });
              }
              onSubmit?.();
            }}
            onRefresh={() => {
              void read?.refetch();
            }}
            isLoading={read?.isFetching}
            filters={filterChips}
            onClearFilters={() => {
              form.setValue("search", undefined, { shouldDirty: true });
              form.setValue("ownerUserId", undefined, { shouldDirty: true });
              form.setValue("activeOnly", undefined, { shouldDirty: true });
              onSubmit?.();
            }}
          >
            {canControl && (
              <Div className="flex min-w-0 flex-wrap items-center gap-3">
                <Input
                  type="text"
                  value={searchInput}
                  placeholder={t("get.widget.filters.searchPlaceholder")}
                  aria-label={t("get.widget.filters.search")}
                  className="h-8 w-full min-w-0 @md:w-56"
                  onChangeText={(text) => setDraft(text)}
                  onBlur={commitSearch}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      commitSearch();
                    }
                  }}
                />
                <Div className="flex items-center gap-2">
                  <Switch
                    id="referral-overview-active-only"
                    checked={activeOnly}
                    onCheckedChange={(checked) => {
                      form.setValue("activeOnly", checked || undefined, {
                        shouldDirty: true,
                      });
                      onSubmit?.();
                    }}
                  />
                  <Label
                    htmlFor="referral-overview-active-only"
                    className="text-xs text-muted-foreground"
                  >
                    {t("get.widget.filters.activeOnly")}
                  </Label>
                </Div>
              </Div>
            )}
            {canControl && value && (
              <Div className="flex flex-wrap items-center gap-2">
                {value.overCommittedOwners > 0 &&
                  sortBy !== ReferralCodeSort.OWNER_FREE && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="border-destructive/50 text-destructive"
                      onClick={() => {
                        form.setValue("sortBy", ReferralCodeSort.OWNER_FREE, {
                          shouldDirty: true,
                        });
                        onSubmit?.();
                      }}
                    >
                      <AlertTriangle className="me-1 h-3.5 w-3.5" />
                      {t("get.widget.table.overCommittedOwners", {
                        count: value.overCommittedOwners,
                      })}
                    </Button>
                  )}
                <Select<ReferralCodeSortValue>
                  value={sortBy}
                  onValueChange={(next) => {
                    if (isSortValue(next)) {
                      form.setValue("sortBy", next, { shouldDirty: true });
                      onSubmit?.();
                    }
                  }}
                >
                  <SelectTrigger
                    className="h-8 w-44"
                    id="referral-overview-sort"
                  >
                    <SelectValue placeholder={t("get.widget.table.sort")} />
                  </SelectTrigger>
                  <SelectContent>
                    {ReferralCodeSortOptions.map((option) => (
                      <SelectItem
                        key={option.value}
                        value={option.value}
                        label={t(option.label)}
                      >
                        {t(option.label)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Div>
            )}
          </AnalyticsToolbar>
          <FormAlertWidget field={{}} />
        </>
      }
    />
  );
}
