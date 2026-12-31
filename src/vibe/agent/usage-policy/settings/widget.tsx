"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { MetricGrid } from "next-vibe/ui/components/metric-grid";
import { ProgressBlock } from "next-vibe/ui/components/progress-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useIsMcp,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type { SourcePolicyEntry } from "../fields";
import type { UsagePolicyT } from "../i18n";
import { isSubscriptionPolicySource, type PolicyDenialReason } from "../pacing";
import type definition from "./definition";

function formatUsd(
  amount: number | null,
  locale: CountryLanguage,
): string | null {
  if (amount === null) {
    return null;
  }
  return new Intl.NumberFormat(stableIntlLocale(locale), {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount);
}

function sourceDisplayName(source: string, t: UsagePolicyT): string {
  if (isSubscriptionPolicySource(source)) {
    return t(`sources.${source}`);
  }
  return source;
}

function reasonVariant(
  reason: PolicyDenialReason | null,
): "success" | "warning" | "danger" | "muted" {
  if (reason === null) {
    return "success";
  }
  if (
    reason === "paused" ||
    reason === "exhausted" ||
    reason === "grant_denied"
  ) {
    return "danger";
  }
  if (
    reason === "reserve" ||
    reason === "pace" ||
    reason === "source_weekly_budget" ||
    reason === "source_run_budget"
  ) {
    return "warning";
  }
  return "muted";
}

function SourcePolicyCard({
  entry,
  locale,
  t,
  onEdit,
  onOverride,
}: {
  entry: SourcePolicyEntry;
  locale: CountryLanguage;
  t: UsagePolicyT;
  onEdit: () => void;
  onOverride: () => void;
}): JSX.Element {
  const reasonKey = entry.reason ?? "eligible";
  const overrideText = entry.override
    ? t("settings.get.widget.overrideActive", {
        mode: t(`overrideModes.${entry.override.mode}`),
        expiresAt: formatTimestamp(entry.override.expiresAt, locale),
      })
    : t("settings.get.widget.overrideNone");

  const weeklyUsd = formatUsd(entry.pacing.weeklyBudgetUsd, locale);
  const runUsd = formatUsd(entry.pacing.maxValuePerRunUsd, locale);
  const budgetsText = t("settings.get.widget.budgetsSummary", {
    weekly: weeklyUsd ?? t("settings.get.widget.noLimit"),
    perRun: runUsd ?? t("settings.get.widget.noLimit"),
  });

  return (
    <SectionGroup title={sourceDisplayName(entry.source, t)}>
      <Div className="flex flex-col gap-3">
        <Div className="flex flex-wrap items-center justify-between gap-2">
          <Div className="flex flex-wrap items-center gap-2">
            <StatusPill
              status={reasonKey}
              variant={reasonVariant(entry.reason)}
              label={t(`reasons.${reasonKey}`)}
            />
            <StatusPill
              status={entry.pacing.enabled ? "enabled" : "disabled"}
              variant={entry.pacing.enabled ? "info" : "muted"}
              label={t(
                entry.pacing.enabled
                  ? "settings.get.widget.enabledLabel"
                  : "settings.get.widget.disabledLabel",
              )}
            />
            {entry.pacing.burnHours > 0 && (
              <StatusPill
                status="burn"
                variant="muted"
                label={t("settings.get.widget.burnHoursValue", {
                  hours: entry.pacing.burnHours,
                })}
              />
            )}
          </Div>
          <Div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onEdit}>
              {t("settings.get.widget.editPolicy")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOverride}
            >
              {t("settings.get.widget.setOverride")}
            </Button>
          </Div>
        </Div>

        {entry.weekly && (
          <ProgressBlock
            label={
              entry.weekly.targetPercent !== null
                ? `${t("windows.weekly")} · ${t("settings.get.widget.usedTargetSummary", { used: Math.round(entry.weekly.usedPercent), target: Math.round(entry.weekly.targetPercent) })}`
                : `${t("windows.weekly")} · ${t("settings.get.widget.usedNoTargetSummary", { used: Math.round(entry.weekly.usedPercent) })}`
            }
            value={entry.weekly.usedPercent}
            showPercentage={false}
          />
        )}
        {entry.fiveHour && (
          <ProgressBlock
            label={
              entry.fiveHour.targetPercent !== null
                ? `${t("windows.fiveHour")} · ${t("settings.get.widget.usedTargetSummary", { used: Math.round(entry.fiveHour.usedPercent), target: Math.round(entry.fiveHour.targetPercent) })}`
                : `${t("windows.fiveHour")} · ${t("settings.get.widget.usedNoTargetSummary", { used: Math.round(entry.fiveHour.usedPercent) })}`
            }
            value={entry.fiveHour.usedPercent}
            showPercentage={false}
          />
        )}

        <DetailGrid columns={3}>
          <DetailField
            label={t("settings.get.widget.reserveLabel")}
            value={
              entry.pacing.resetDayReservePercent !== null
                ? `${t("settings.get.widget.reserveValue", { percent: entry.effectiveReservePercent })} (${t("settings.get.widget.resetDayReserveValue", { percent: entry.pacing.resetDayReservePercent })})`
                : t("settings.get.widget.reserveValue", {
                    percent: entry.effectiveReservePercent,
                  })
            }
          />
          <DetailField
            label={t("settings.get.widget.overrideLabel")}
            value={overrideText}
          />
          <DetailField
            label={t("settings.get.widget.timezoneLabel")}
            value={entry.pacing.timezone}
          />
          <DetailField
            label={t("settings.get.widget.budgetsLabel")}
            value={budgetsText}
          />
          {entry.weekly?.resetsAt && (
            <DetailField
              label={t("settings.get.widget.resetsAtLabel")}
              value={formatTimestamp(entry.weekly.resetsAt, locale)}
            />
          )}
        </DetailGrid>
      </Div>
    </SectionGroup>
  );
}

export function UsagePolicySettingsWidget(): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const isMcp = useIsMcp();
  const { push } = useWidgetNavigation();

  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }

  if (!value) {
    return <LoadingBlock />;
  }

  const handleOpenEdit = (): void => {
    void (async (): Promise<void> => {
      const def = await import("./definition");
      push(def.default.PUT, { popNavigationOnSuccess: 1 });
    })();
  };

  const handleOpenOverride = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../override/definition");
      push(def.default.POST, { popNavigationOnSuccess: 1 });
    })();
  };

  const handleOpenGrants = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../grants/definition");
      push(def.default.GET);
    })();
  };

  const activeOverrideCount = value.policies.filter(
    (entry) => entry.override !== null,
  ).length;
  const activeGrantCount = value.grants.filter((g) => g.allowed).length;

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("settings.get.title")}
        actions={
          <Div className="flex items-center gap-2">
            <Button type="button" size="sm" onClick={handleOpenEdit}>
              {t("settings.get.widget.editPolicy")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleOpenOverride}
            >
              {t("settings.get.widget.setOverride")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleOpenGrants}
            >
              {t("settings.get.widget.manageGrants")}
            </Button>
          </Div>
        }
      />

      <MetricGrid columns={4}>
        <MetricCard
          label={t("settings.get.widget.recommendedLabel")}
          value={
            value.recommend
              ? sourceDisplayName(value.recommend, t)
              : t("settings.get.widget.unavailable")
          }
          variant={value.recommend ? "success" : "warning"}
        />
        <MetricCard
          label={t("settings.get.widget.ownerRecommendedLabel")}
          value={
            value.recommendOwnerInteractive
              ? sourceDisplayName(value.recommendOwnerInteractive, t)
              : t("settings.get.widget.unavailable")
          }
        />
        <MetricCard
          label={t("settings.get.widget.activeOverrides")}
          value={activeOverrideCount}
          variant={activeOverrideCount > 0 ? "warning" : "default"}
        />
        <MetricCard
          label={t("settings.get.widget.grantedUsers")}
          value={activeGrantCount}
        />
      </MetricGrid>

      <Div className="flex flex-col gap-4">
        {value.policies.map((entry) => (
          <SourcePolicyCard
            key={entry.source}
            entry={entry}
            locale={locale}
            t={t}
            onEdit={handleOpenEdit}
            onOverride={handleOpenOverride}
          />
        ))}
      </Div>

      <SectionGroup title={t("settings.get.fields.grants.label")}>
        <Div className="flex flex-col gap-3">
          <P className="text-xs text-muted-foreground">
            {t("settings.get.widget.hostToolsNotice")}
          </P>
          {value.grants.length === 0 ? (
            <EmptyBlock
              title={t("settings.get.widget.emptyGrants")}
              message={t("settings.get.widget.noGrantsYet")}
            />
          ) : (
            value.grants.map((grant) => {
              const budget = formatUsd(grant.weeklyValueBudgetUsd, locale);
              return (
                <ListItem
                  key={`${grant.userId}:${grant.source}`}
                  title={`${sourceDisplayName(grant.source, t)} · ${grant.userId}`}
                  subtitle={
                    budget
                      ? t("settings.get.widget.grantBudget", { budget })
                      : t("settings.get.widget.noLimit")
                  }
                  badges={
                    <StatusPill
                      status={grant.allowed ? "allowed" : "denied"}
                      variant={grant.allowed ? "success" : "danger"}
                      label={t(
                        grant.allowed
                          ? "settings.get.widget.grantAllowed"
                          : "settings.get.widget.grantDenied",
                      )}
                    />
                  }
                />
              );
            })
          )}
        </Div>
      </SectionGroup>
    </WidgetShell>
  );
}
UsagePolicySettingsWidget.cliWidget = true;

export function UsagePolicyUpdateWidget({
  field,
}: {
  field: typeof definition.PUT.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof definition.PUT>();
  const t = useWidgetTranslation<typeof definition.PUT>();
  const responseOnly = useWidgetResponseOnly();
  const isMcp = useIsMcp();
  const { pop, canGoBack } = useWidgetNavigation();

  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }

  return (
    <WidgetShell>
      {canGoBack && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => pop()}
          className="self-start gap-1.5 -ml-1"
        >
          <ChevronLeft className="h-4 w-4" />
          {t("settings.get.widget.back")}
        </Button>
      )}
      <WidgetHeader title={t("settings.put.title")} />
      {!responseOnly && (
        <Div className="flex flex-col gap-4">
          <FormAlertWidget field={{}} />
          <SelectFieldWidget fieldName="source" field={field.children.source} />
          <BooleanFieldWidget
            fieldName="enabled"
            field={field.children.enabled}
          />
          <NumberFieldWidget
            fieldName="reservePercent"
            field={field.children.reservePercent}
          />
          <NumberFieldWidget
            fieldName="resetDayReservePercent"
            field={field.children.resetDayReservePercent}
          />
          <NumberFieldWidget
            fieldName="burnHours"
            field={field.children.burnHours}
          />
          <TextFieldWidget
            fieldName="timezone"
            field={field.children.timezone}
          />
          <NumberFieldWidget
            fieldName="maxValuePerRunUsd"
            field={field.children.maxValuePerRunUsd}
          />
          <NumberFieldWidget
            fieldName="weeklyBudgetUsd"
            field={field.children.weeklyBudgetUsd}
          />
          <SubmitButtonWidget<typeof definition.PUT>
            field={{ text: "settings.put.submit", icon: "sliders" }}
          />
        </Div>
      )}
      {value && (
        <StatusPill
          status="saved"
          variant="success"
          label={`${value.savedSource} · ${t("settings.get.widget.reserveValue", { percent: value.pacing.reservePercent })}`}
        />
      )}
    </WidgetShell>
  );
}
UsagePolicyUpdateWidget.cliWidget = true;
