/**
 * Credit Usage Report widget (web, CLI, MCP, native via the analytics components).
 */

"use client";

import ownerUsage from "next-vibe/agent/usage-meter/summary/definition";
import sourcePolicy from "next-vibe/agent/usage-policy/settings/definition";
import {
  useCreditSalesOn,
  useWebsiteOn,
} from "next-vibe/core/installation-modules/client-modules";
import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import type { SenseLink } from "next-vibe/dataflow/views/contracts/schema";
import {
  type AnalyticsFilterChip,
  AnalyticsSegmented,
  AnalyticsToolbar,
} from "next-vibe/ui/components/analytics";
import { Button } from "next-vibe/ui/components/button";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetOnSubmit,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import type { JSX } from "react";
import { z } from "zod";

import { ReportAnalyticsPeriod } from "@/finance/report-analytics-period";

import { CREDIT_USAGE_REPORT_ALIAS } from "./constants";
import type definitions from "./definition";
import {
  UsageActor,
  type UsageActorValue,
  UsageCreditKind,
  type UsageCreditKindValue,
} from "./enum";

const ACTORS = [UsageActor.ALL, UsageActor.USERS, UsageActor.GUESTS] as const;
const KINDS = [
  UsageCreditKind.ALL,
  UsageCreditKind.FREE,
  UsageCreditKind.PACK,
  UsageCreditKind.PURCHASED,
  UsageCreditKind.SUBSCRIPTION,
  UsageCreditKind.GRANTS,
] as const;

export function CreditUsageReportWidget({
  field: { children },
}: {
  field: typeof definitions.GET.fields;
}): JSX.Element {
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const form = useWidgetForm<typeof definitions.GET>();
  const onSubmit = useWidgetOnSubmit();
  const value = useWidgetValue<typeof definitions.GET>();
  const responseOnly = useWidgetResponseOnly();
  const isInteractive = useWidgetIsInteractive() && !responseOnly;
  const { endpointMutations } = useWidgetContext();
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();
  const user = useWidgetUser();
  const showSourceUsage = isInteractive && value?.sourceUsageAvailable === true;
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
    applied?.includeInternal ?? form.watch("includeInternal") ?? false;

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
  const filters: AnalyticsFilterChip[] = [];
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
      value:
        value?.topSpenders.find(({ userId }) => userId === person)?.email ??
        person,
      onRemove: () => setText("person", undefined),
    });
  }
  if (includeInternal) {
    filters.push({
      key: "internal",
      label: t("widget.filter.internal"),
      value: "✓",
      onRemove: () => setInternal(false),
    });
  }
  const clearFilters = (): void => {
    form.setValue("actor", UsageActor.ALL, { shouldDirty: true });
    form.setValue("creditKind", UsageCreditKind.ALL, { shouldDirty: true });
    form.setValue("model", undefined, { shouldDirty: true });
    form.setValue("feature", undefined, { shouldDirty: true });
    form.setValue("provider", undefined, { shouldDirty: true });
    form.setValue("person", undefined, { shouldDirty: true });
    form.setValue("includeInternal", false, { shouldDirty: true });
    submit();
  };

  const win = value?.window;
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

  return (
    <SenseDashboardWidget
      onOpenLink={openFigureLink}
      visibleBlock={(block) => {
        if (value?.view?.origin !== "default") {
          return true;
        }
        switch (block.id) {
          case "paidShare":
          case "freeShare":
          case "freeCostUsd":
            return allCredits && !person;
          case "costVsSpend":
            return (value?.kpis.costCoverage.value ?? 0) > 0;
          case "spendUsd":
          case "costedSpendUsd":
            return !allCredits;
          case "guestShare":
            return showGuestShare;
          case "activeSpenders":
            return !person && !showGuestShare;
          case "spendByActor":
            return !person;
          default:
            return true;
        }
      }}
      filters={
        <>
          {isInteractive && (
            <NavigateButtonWidget field={children.backButton} />
          )}
          <AnalyticsToolbar
            rangeControls={
              <ReportAnalyticsPeriod
                range={form.watch("range")}
                from={form.watch("from")}
                to={form.watch("to")}
                applied={win}
                onChange={({ range, from, to }) => {
                  form.setValue("period", undefined, { shouldDirty: true });
                  form.setValue("range", range, { shouldDirty: true });
                  form.setValue("from", from, { shouldDirty: true });
                  form.setValue("to", to, { shouldDirty: true });
                  submit();
                }}
              />
            }
            locale={locale}
            period={win}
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
                {websiteOn && !person && (
                  <AnalyticsSegmented
                    label={t("widget.filter.actor")}
                    value={actor}
                    onSelect={setActor}
                    options={ACTORS.map((option) => ({
                      value: option,
                      label: t(option),
                    }))}
                  />
                )}
                {creditSalesOn && !person && (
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
              </>
            )}
          </AnalyticsToolbar>
        </>
      }
      footer={
        showSourceUsage ? (
          <>
            <EndpointsPage
              endpoint={ownerUsage}
              locale={locale}
              user={user}
              logger={logger}
              platform={platform}
            />
            <EndpointsPage
              endpoint={{ GET: sourcePolicy.GET }}
              locale={locale}
              user={user}
              logger={logger}
              platform={platform}
            />
          </>
        ) : undefined
      }
    />
  );
}
