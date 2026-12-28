"use client";

import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { MetricGrid } from "next-vibe/ui/components/metric-grid";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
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
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type {
  ProviderPolicySummary,
  QuotaWindow,
  UsagePaceReason,
} from "../../ai-stream/providers/native-agent/quota/schema";
import { claudeAccountName, ClaudeAccountQuota } from "../accounts/widget";
import type { CodingAgentT } from "../i18n";
import type definition from "./definition";
import { QuotaWindowBar } from "./quota-window";

function statusVariant(
  reason: UsagePaceReason | null,
): "success" | "warning" | "danger" | "muted" {
  if (reason === null) {
    return "success";
  }
  if (reason === "exhausted" || reason === "paused") {
    return "danger";
  }
  if (
    reason === "reserve" ||
    reason === "pace" ||
    reason === "source_weekly_budget"
  ) {
    return "warning";
  }
  return "muted";
}

function WindowSummary({
  title,
  quota,
  ceiling,
  t,
}: {
  title: string;
  quota: QuotaWindow | null;
  ceiling: number | null;
  t: CodingAgentT;
}): JSX.Element {
  const unavailable = t("codingAgent.usage.unavailable");
  if (!quota) {
    return (
      <Span className="text-sm text-muted-foreground">{`${title} · ${unavailable}`}</Span>
    );
  }
  return (
    <Div className="flex flex-col gap-1">
      <QuotaWindowBar title={title} quota={quota} t={t} />
      {ceiling !== null && (
        <Span className="text-xs text-muted-foreground">
          {t("codingAgent.usage.ceiling", {
            ceiling: Math.round(ceiling * 100) / 100,
          })}
        </Span>
      )}
    </Div>
  );
}

function PolicyDetails({
  policy,
  t,
}: {
  policy: ProviderPolicySummary;
  t: CodingAgentT;
}): JSX.Element {
  const locale = useWidgetLocale();
  const reasonKey = policy.reason ?? "eligible";
  const overrideText = policy.override
    ? t("codingAgent.usage.overrideActive", {
        mode: t(`codingAgent.usage.overrideModes.${policy.override.mode}`),
        expiresAt: formatTimestamp(policy.override.expiresAt, locale),
      })
    : t("codingAgent.usage.overrideNone");

  return (
    <DetailGrid columns={3}>
      <DetailField
        label={t("codingAgent.usage.status")}
        value={
          <StatusPill
            status={reasonKey}
            variant={statusVariant(policy.reason)}
            label={t(`codingAgent.usage.reasons.${reasonKey}`)}
          />
        }
      />
      <DetailField
        label={t("codingAgent.usage.reserve")}
        value={t("codingAgent.usage.reserveSummary", {
          percent: policy.effectiveReservePercent,
        })}
      />
      <DetailField
        label={t("codingAgent.usage.override")}
        value={overrideText}
      />
    </DetailGrid>
  );
}

export function UsageWidget({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const responseOnly = useWidgetResponseOnly();
  const isMcp = useIsMcp();
  const { push } = useWidgetNavigation();

  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }

  const handleOpenPolicySettings = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../../usage-policy/settings/definition");
      push(def.default.GET);
    })();
  };

  const handleOpenProviders = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../../ai-providers/definition");
      push(def.default.GET);
    })();
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("codingAgent.usage.title")}
        actions={
          <Div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleOpenProviders}
            >
              {t("codingAgent.usage.manageProviders")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleOpenPolicySettings}
            >
              {t("codingAgent.usage.managePolicy")}
            </Button>
          </Div>
        }
      />
      {!responseOnly && (
        <Div className="flex flex-col gap-3">
          <FormAlertWidget field={{}} />
          <BooleanFieldWidget
            fieldName="refresh"
            field={field.children.refresh}
          />
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "codingAgent.usage.title", icon: "activity" }}
          />
        </Div>
      )}
      {value && (
        <MetricGrid columns={2}>
          <MetricCard
            label={t("codingAgent.usage.recommend")}
            value={
              value.recommend
                ? t(value.recommend)
                : t("codingAgent.usage.unavailable")
            }
            variant={value.recommend ? "success" : "warning"}
          />
          <MetricCard
            label={t("codingAgent.usage.recommendOwner")}
            value={
              value.recommendOwnerInteractive
                ? t(value.recommendOwnerInteractive)
                : t("codingAgent.usage.unavailable")
            }
          />
        </MetricGrid>
      )}
      {value?.providers.map((row) => (
        <SectionGroup key={row.provider} title={t(row.provider)}>
          <Div className="flex flex-col gap-3">
            {row.capturedAt && (
              <Span className="text-xs text-muted-foreground">
                {t("codingAgent.usage.snapshot", { at: row.capturedAt })}
              </Span>
            )}
            {row.stale && row.capturedAt && (
              <StatusPill
                status="stale"
                variant="warning"
                label={t("codingAgent.usage.stale")}
              />
            )}
            {row.probeError && (
              <Span className="text-xs text-destructive">
                {t("codingAgent.usage.probeErrorSummary", {
                  error: `${row.probeError.reason}${
                    row.probeError.commandCode === null
                      ? ""
                      : ` (${row.probeError.commandCode})`
                  }${row.probeError.detail ? `: ${row.probeError.detail}` : ""}`,
                })}
              </Span>
            )}
            {(row.accounts?.length ?? 0) > 1 ? (
              row.accounts?.map((account) => (
                <Div key={account.id} className="flex flex-col gap-2">
                  <Span className="text-sm font-medium">
                    {claudeAccountName(account, t)}
                  </Span>
                  <ClaudeAccountQuota account={account} t={t} />
                </Div>
              ))
            ) : (
              <>
                <WindowSummary
                  title={t("codingAgent.usage.weekly")}
                  quota={row.weekly}
                  ceiling={row.policy?.weeklyCeilingPercent ?? null}
                  t={t}
                />
                <WindowSummary
                  title={t("codingAgent.usage.fiveHour")}
                  quota={row.fiveHour}
                  ceiling={row.policy?.fiveHourCeilingPercent ?? null}
                  t={t}
                />
              </>
            )}
            {row.policy && <PolicyDetails policy={row.policy} t={t} />}
          </Div>
        </SectionGroup>
      ))}
    </WidgetShell>
  );
}

UsageWidget.cliWidget = true;
