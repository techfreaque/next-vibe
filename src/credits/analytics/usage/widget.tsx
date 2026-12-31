/**
 * Credit Usage Report widget (web, CLI, MCP, native via the analytics components).
 */

"use client";

import {
  useCreditSalesOn,
  useWebsiteOn,
} from "next-vibe/core/installation-modules/client-modules";
import type { Order } from "next-vibe/dataflow/dashboard/sort-rows";
import {
  DashboardPeriodChoice,
  SenseDashboardWidget,
} from "next-vibe/dataflow/dashboard/widget/dashboard";
import {
  SourceOrderContext,
  tableKey,
} from "next-vibe/dataflow/dashboard/widget/rows";
import type { SenseLink } from "next-vibe/dataflow/views/contracts/schema";
import {
  type AnalyticsFilterChip,
  AnalyticsSegmented,
  AnalyticsToolbar,
} from "next-vibe/ui/components/analytics";
import { Button } from "next-vibe/ui/components/button";
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import { scopedTranslation as analyticsTranslation } from "next-vibe/unified-ui/analytics/i18n";
import { type JSX, useMemo, useState } from "react";
import { z } from "zod";

import { reportDay, reportPeriodRange } from "@/finance/report-period";
import { ReportDateFilter } from "@/finance/report-period-control";

import { scopedTranslation as limitsTranslation } from "../../limits/i18n";
import { PersonLimits } from "../../limits/parts";
import { CREDIT_FIGURES_ALIAS } from "../figures/constants";
import { CREDIT_USAGE_REPORT_ALIAS } from "./constants";
import { countedGroups } from "./counted";
import type definitions from "./definition";
import {
  PEOPLE_COLUMNS,
  UsageActor,
  type UsageActorValue,
  UsageCreditKind,
  type UsageCreditKindValue,
} from "./enum";

const ACTORS = [
  UsageActor.ALL,
  UsageActor.USERS,
  UsageActor.GUESTS,
  UsageActor.DELETED,
] as const;
const KINDS = [
  UsageCreditKind.ALL,
  UsageCreditKind.FREE,
  UsageCreditKind.PACK,
  UsageCreditKind.PURCHASED,
  UsageCreditKind.SUBSCRIPTION,
  UsageCreditKind.GRANTS,
] as const;

function dayOf(date: string | Date): string {
  return typeof date === "string" ? date : reportDay(date);
}

const PEOPLE_TABLE = tableKey({
  tool: CREDIT_FIGURES_ALIAS,
  figure: "topSpenders",
});

export function CreditUsageReportWidget(): JSX.Element {
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const form = useWidgetForm<typeof definitions.GET>();
  const onSubmit = useWidgetOnSubmit();
  const value = useWidgetValue<typeof definitions.GET>();
  const responseOnly = useWidgetResponseOnly();
  const isInteractive = useWidgetIsInteractive() && !responseOnly;
  const { endpointMutations } = useWidgetContext();
  const { push } = useWidgetNavigation();
  const personLimits = value?.personLimits;
  const isLoading = endpointMutations?.read?.isFetching ?? false;
  const websiteOn = useWebsiteOn();
  const creditSalesOn = useCreditSalesOn();

  // Interactive surfaces follow the form; CLI/MCP show what the server applied.
  const applied = isInteractive ? undefined : value?.appliedFilters;
  const actor = applied?.actor ?? form.watch("actor") ?? UsageActor.ALL;
  const creditKind =
    applied?.creditKind ?? form.watch("creditKind") ?? UsageCreditKind.ALL;
  const model = applied ? (applied.model ?? undefined) : form.watch("model");
  const feature = applied
    ? (applied.feature ?? undefined)
    : form.watch("feature");
  const provider = applied
    ? (applied.provider ?? undefined)
    : form.watch("provider");
  const person = applied ? (applied.person ?? undefined) : form.watch("person");
  const includeInternal =
    applied?.includeInternal ?? form.watch("includeInternal") ?? true;

  /** Ledger id of a feature, model or provider -> label in the viewer's locale (server-translated). */
  const displayName = (id: string): string =>
    id === "chat" ? t("widget.label.chat") : (value?.featureLabels[id] ?? id);

  const submit = (): void => {
    onSubmit?.();
  };
  const setActor = (next: typeof UsageActorValue): void => {
    form.setValue("actor", next, { shouldDirty: true });
    submit();
  };
  const setKind = (next: typeof UsageCreditKindValue): void => {
    form.setValue("creditKind", next, { shouldDirty: true });
    submit();
  };
  const setText = (
    key: "model" | "feature" | "provider" | "person",
    next: string | undefined,
  ): void => {
    form.setValue(key, next, { shouldDirty: true });
    submit();
  };
  const setInternal = (next: boolean): void => {
    form.setValue("includeInternal", next, { shouldDirty: true });
    submit();
  };
  const peopleBy = form.watch("peopleBy") ?? "costUsd";
  const peopleDescending = form.watch("peopleDescending") ?? true;
  const peopleOrder = useMemo(
    () => ({
      tables: new Map([
        [
          PEOPLE_TABLE,
          {
            columns: PEOPLE_COLUMNS,
            order: { column: peopleBy, descending: peopleDescending },
          },
        ],
      ]),
      onOrder: (table: string, order: Order): void => {
        const column = z.enum(PEOPLE_COLUMNS).safeParse(order.column);
        if (table === PEOPLE_TABLE && column.success) {
          form.setValue("peopleBy", column.data, { shouldDirty: true });
          form.setValue("peopleDescending", order.descending, {
            shouldDirty: true,
          });
          onSubmit?.();
        }
      },
    }),
    [form, onSubmit, peopleBy, peopleDescending],
  );
  const [allFilters, setAllFilters] = useState(false);
  const filters: AnalyticsFilterChip[] = [];
  const all = actor === UsageActor.ALL;
  if (actor !== UsageActor.ALL) {
    filters.push({
      key: "actor",
      label: t("widget.filter.actor"),
      value: t(actor),
      onRemove: () => setActor(UsageActor.ALL),
    });
  }
  if (creditKind !== UsageCreditKind.ALL) {
    filters.push({
      key: "creditKind",
      label: t("widget.filter.creditKind"),
      value: t(creditKind),
      onRemove: () => setKind(UsageCreditKind.ALL),
    });
  }
  if (model) {
    filters.push({
      key: "model",
      label: t("widget.filter.model"),
      value: displayName(model),
      onRemove: () => setText("model", undefined),
    });
  }
  if (feature) {
    filters.push({
      key: "feature",
      label: t("widget.filter.feature"),
      value: displayName(feature),
      onRemove: () => setText("feature", undefined),
    });
  }
  if (provider) {
    filters.push({
      key: "provider",
      label: t("widget.filter.provider"),
      value: displayName(provider),
      onRemove: () => setText("provider", undefined),
    });
  }
  if (person) {
    filters.push({
      key: "person",
      label: t("get.fields.person.label"),
      value: personLimits?.name ?? person,
      onRemove: () => setText("person", undefined),
    });
  }
  // Leaving somebody out is the filter, counting everybody is not.
  if (!includeInternal && !person && (all || actor === UsageActor.USERS)) {
    filters.push({
      key: "internal",
      label: t("widget.group.admins"),
      value: t("widget.filter.notCounted"),
      onRemove: () => setInternal(true),
    });
  }
  const clearFilters = (): void => {
    form.setValue("actor", UsageActor.ALL, { shouldDirty: true });
    form.setValue("creditKind", UsageCreditKind.ALL, { shouldDirty: true });
    form.setValue("model", undefined, { shouldDirty: true });
    form.setValue("feature", undefined, { shouldDirty: true });
    form.setValue("provider", undefined, { shouldDirty: true });
    form.setValue("person", undefined, { shouldDirty: true });
    form.setValue("includeInternal", true, { shouldDirty: true });
    submit();
  };

  const win = value?.window;
  const { t: tAnalytics } = analyticsTranslation.scopedT(locale);
  // The form starts with this month: only other days need their fields.
  const thisMonth = reportPeriodRange("thisMonth");
  const customDates =
    !form.watch("period") &&
    form.watch("range") === AnalyticsRange.CUSTOM &&
    form.watch("from") !== undefined &&
    (form.watch("from") !== reportDay(thisMonth.from) ||
      form.watch("to") !== reportDay(thisMonth.to));
  const setDates = (
    from: string | Date | undefined,
    to: string | Date | undefined,
  ): void => {
    if (from && to) {
      form.setValue("period", undefined, { shouldDirty: true });
      form.setValue("range", AnalyticsRange.CUSTOM, { shouldDirty: true });
      form.setValue("from", dayOf(from), { shouldDirty: true });
      form.setValue("to", dayOf(to), { shouldDirty: true });
      submit();
    }
  };
  const showGuestShare =
    !person &&
    actor === UsageActor.ALL &&
    creditKind !== UsageCreditKind.PURCHASED &&
    creditKind !== UsageCreditKind.SUBSCRIPTION;
  const allCredits = creditKind === UsageCreditKind.ALL;
  const openFigureLink = (link: SenseLink): boolean => {
    if (
      link.tool !== CREDIT_USAGE_REPORT_ALIAS ||
      !link.data ||
      !isInteractive
    ) {
      return false;
    }
    const target = link.data;
    // One person is an own page: with an address to send and a way back.
    if (!person && typeof target.person === "string") {
      return false;
    }
    const targetActor = z.enum(UsageActor).safeParse(target.actor).data;
    const targetKind = z
      .enum(UsageCreditKind)
      .safeParse(target.creditKind).data;
    if (targetActor) {
      form.setValue("actor", targetActor, { shouldDirty: true });
    }
    if (targetKind) {
      form.setValue("creditKind", targetKind, { shouldDirty: true });
    }
    for (const field of ["model", "feature", "provider", "person"] as const) {
      const filter = target[field];
      if (typeof filter === "string") {
        form.setValue(field, filter, { shouldDirty: true });
      }
    }
    if (
      target.range === AnalyticsRange.CUSTOM &&
      typeof target.from === "string" &&
      typeof target.to === "string"
    ) {
      form.setValue("period", undefined, { shouldDirty: true });
      form.setValue("range", AnalyticsRange.CUSTOM, { shouldDirty: true });
      form.setValue("from", target.from, { shouldDirty: true });
      form.setValue("to", target.to, { shouldDirty: true });
    }
    submit();
    return true;
  };

  const openAccount = async (userId: string): Promise<void> => {
    const { default: account } = await import("@/users/view/definition");
    push(account.GET, { data: { userId } });
  };
  const openPerson = async (id: string): Promise<void> => {
    const { default: report } = await import("./definition");
    const [range, from, to] = form.getValues(["range", "from", "to"]);
    push(report.GET, { data: { range, from, to, person: id } });
  };
  const findPerson = async (): Promise<void> => {
    const { default: list } = await import("@/users/list/definition");
    push(list.GET, {
      renderInModal: true,
      pickerCallback: (picked) => {
        const { data } = z.object({ id: z.uuid() }).safeParse(picked);
        if (data) {
          void openPerson(data.id);
        }
      },
    });
  };
  const openLimits = async (userId: string): Promise<void> => {
    const { default: limits } =
      await import("../../limits/user/[userId]/definition");
    push(limits.GET, { urlPathParams: { userId } });
  };

  return (
    <SourceOrderContext.Provider value={peopleOrder}>
      <SenseDashboardWidget
        header={
          person && personLimits ? (
            <PersonLimits
              person={personLimits}
              onAccount={
                isInteractive ? () => void openAccount(person) : undefined
              }
              onChange={
                isInteractive ? () => void openLimits(person) : undefined
              }
              locale={locale}
              t={limitsTranslation.scopedT(locale).t}
            />
          ) : undefined
        }
        onOpenLink={openFigureLink}
        visibleBlock={(block) => {
          if (value?.view?.origin !== "default") {
            return true;
          }
          switch (block.id) {
            case "paidShare":
            case "freeShare":
            case "freeCostUsd":
              return allCredits;
            case "costByDay":
            case "costVsSpend":
              return (value?.kpis.costCoverage.value ?? 0) > 0;
            case "spendUsd":
            case "costedSpendUsd":
              return !allCredits;
            case "guestShare":
              return showGuestShare;
            default:
              return true;
          }
        }}
        filters={
          <>
            <AnalyticsToolbar
              rangeControls={
                <>
                  {value?.view && <DashboardPeriodChoice view={value.view} />}
                  {isInteractive && win && (allFilters || customDates) && (
                    <>
                      <ReportDateFilter
                        label={tAnalytics("analytics.from.label")}
                        day={win.from}
                        max={win.to}
                        onChange={(date) => setDates(date, win.to)}
                      />
                      <ReportDateFilter
                        label={tAnalytics("analytics.to.label")}
                        day={win.to}
                        min={win.from}
                        onChange={(date) => setDates(win.from, date)}
                      />
                    </>
                  )}
                </>
              }
              locale={locale}
              hideGranularity={!allFilters}
              isLoading={isLoading}
              onRefresh={isInteractive ? submit : undefined}
              value={{
                range: form.watch("range"),
                granularity: form.watch("granularity"),
                from: form.watch("from"),
                to: form.watch("to"),
              }}
              onChange={(patch) => {
                if (patch.range !== undefined) {
                  form.setValue("range", patch.range, { shouldDirty: true });
                }
                if (patch.granularity !== undefined) {
                  form.setValue("granularity", patch.granularity, {
                    shouldDirty: true,
                  });
                }
                if (patch.from !== undefined) {
                  form.setValue("from", patch.from, { shouldDirty: true });
                }
                if (patch.to !== undefined) {
                  form.setValue("to", patch.to, { shouldDirty: true });
                }
                submit();
              }}
              filters={filters}
              onClearFilters={clearFilters}
            >
              {isInteractive && (
                <>
                  {!person && (
                    <AnalyticsSegmented
                      label={t("widget.filter.actor")}
                      value={actor}
                      onSelect={setActor}
                      options={ACTORS.filter(
                        (option) => websiteOn || option !== UsageActor.GUESTS,
                      ).map((option) => ({
                        value: option,
                        label: t(option),
                      }))}
                    />
                  )}
                  {allFilters && creditSalesOn && !person && (
                    <AnalyticsSegmented
                      label={t("widget.filter.creditKind")}
                      value={creditKind}
                      onSelect={setKind}
                      options={KINDS.map((option) => ({
                        value: option,
                        label: t(option),
                      }))}
                    />
                  )}
                  {allFilters && (
                    <Button
                      type="button"
                      variant="ghost"
                      aria-pressed={includeInternal}
                      disabled={isLoading}
                      onClick={() => setInternal(!includeInternal)}
                      className={
                        includeInternal
                          ? "h-auto whitespace-nowrap rounded-md border bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-sm"
                          : "h-auto whitespace-nowrap rounded-md border border-dashed px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                      }
                    >
                      {t("widget.includeInternal")}
                    </Button>
                  )}
                  {!person && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void findPerson()}
                    >
                      {t("widget.findPerson")}
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-expanded={allFilters}
                    onClick={() => setAllFilters(!allFilters)}
                  >
                    {t(
                      allFilters ? "widget.fewerFilters" : "widget.moreFilters",
                    )}
                  </Button>
                </>
              )}
            </AnalyticsToolbar>
            {!person && value && (
              <P className="text-sm text-muted-foreground">
                {t("widget.counted", {
                  groups: countedGroups(
                    { actor, includeInternal, deleted: true, websiteOn },
                    t,
                  ),
                })}
              </P>
            )}
          </>
        }
      />
    </SourceOrderContext.Provider>
  );
}
