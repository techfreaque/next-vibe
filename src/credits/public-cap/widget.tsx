/**
 * Public Free-Tier Daily Cap Widget
 * GET: today's shared free pool, what the rule in force gives right now,
 * conversion per stage, per-visitor/IP limits, top spenders and cap events.
 * POST: the credits a day, the rule and the daily limits. The hour rule's
 * settings show only while it is chosen.
 */

"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "next-vibe/ui/components/alert";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Progress, ProgressIndicator } from "next-vibe/ui/components/progress";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { DateTimeFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/datetime-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef, useState } from "react";

import {
  DEFAULT_ALERTS,
  DEFAULT_CAP_AMOUNT,
  DEFAULT_PACING,
  DEFAULT_PER_IP_CAP,
  DEFAULT_PER_LEAD_CAP,
  NEWCOMER_CREDITS,
} from "./constants";
import definition from "./definition";
import { hourlyBudgetShares } from "./pacing";

export function PublicCapContainer(): JSX.Element {
  return <SenseDashboardWidget />;
}

export function PublicCapUpdateContainer({
  field: { children },
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const responseOnly = useWidgetResponseOnly();
  const result = useWidgetValue<typeof definition.POST>();
  const { pop, canGoBack } = useWidgetNavigation();
  const initialized = useRef(false);
  const locale = useWidgetLocale();
  const numberFormat = new Intl.NumberFormat(stableIntlLocale(locale), {
    maximumFractionDigits: 2,
  });
  const [dailyThresholdDraft, setDailyThresholdDraft] = useState<string>();
  const weights = form.watch("hourlyWeights") ?? DEFAULT_PACING.hourlyWeights;
  const shares = hourlyBudgetShares(weights);
  const maxShare = Math.max(...shares, 0);
  const byHours = form.watch("rule") === "hours";
  const capAmount = form.watch("capAmount") ?? 0;
  const dailyThresholds =
    form.watch("dailyThresholds") ?? DEFAULT_ALERTS.dailyThresholds;
  const current = useEndpoint(
    { GET: definition.GET },
    { read: { queryOptions: { enabled: !responseOnly } } },
    logger,
    user,
  ).read;

  useEffect((): void => {
    if (!current.data || initialized.current) {
      return;
    }
    initialized.current = true;
    const draft = definition.POST.requestSchema.safeParse(form.getValues());
    form.reset({
      capAmount: current.data.capAmount,
      perLeadCap: current.data.perLeadCap,
      perIpCap: current.data.perIpCap,
      rule: current.data.rule,
      ...current.data.pacing,
      newcomersFirstFrom: current.data.newcomersFirst?.from ?? null,
      newcomersFirstUntil: current.data.newcomersFirst?.until ?? null,
      newcomersFirstCredits:
        current.data.newcomersFirst?.credits ?? NEWCOMER_CREDITS,
      ...current.data.alerts,
      ...(draft.success
        ? Object.fromEntries(
            Object.entries(draft.data).filter(
              ([, value]) => value !== undefined,
            ),
          )
        : {}),
    });
  }, [current.data, form]);

  const loadDefaults = (): void => {
    const defaults = {
      capAmount: DEFAULT_CAP_AMOUNT,
      perLeadCap: DEFAULT_PER_LEAD_CAP,
      perIpCap: DEFAULT_PER_IP_CAP,
      rule: "plan" as const,
      ...DEFAULT_PACING,
      newcomersFirstFrom: null,
      newcomersFirstUntil: null,
      newcomersFirstCredits: NEWCOMER_CREDITS,
      ...DEFAULT_ALERTS,
    };
    form.reset(defaults, { keepDefaultValues: true });
    setDailyThresholdDraft(undefined);
  };

  const resultBanner = result?.message ? (
    <ResultBanner variant="success" title={result.message} />
  ) : null;
  if (responseOnly) {
    return <WidgetShell>{resultBanner}</WidgetShell>;
  }

  const title = t("post.title");
  const backButton = canGoBack ? (
    <Button type="button" variant="ghost" size="sm" onClick={() => pop()}>
      {t("post.back")}
    </Button>
  ) : undefined;
  if (!current.data) {
    return (
      <WidgetShell layout="page">
        <WidgetHeader size="page" title={title} backButton={backButton} />
        {current.response?.success === false ? (
          <Alert variant="destructive">
            <AlertTitle>{t("get.errors.server.title")}</AlertTitle>
            <AlertDescription>{current.response.message}</AlertDescription>
          </Alert>
        ) : (
          <LoadingBlock />
        )}
      </WidgetShell>
    );
  }

  return (
    <AdminForm
      title={title}
      description={t("post.description")}
      backButton={backButton}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "post.titleShort" }}
        />
      }
      result={resultBanner}
    >
      <AdminFormSection title={t("get.limits")} columns={2}>
        <Div className="@lg:col-span-2">
          <NumberFieldWidget field={children.capAmount} fieldName="capAmount" />
        </Div>
        <Div className="@lg:col-span-2">
          <SelectFieldWidget field={children.rule} fieldName="rule" />
        </Div>
      </AdminFormSection>
      <AdminFormSection title={t("get.tierDailyLimits.content")} columns={2}>
        <NumberFieldWidget
          field={children.guestDailyLimit}
          fieldName="guestDailyLimit"
        />
        <NumberFieldWidget
          field={children.accountDailyLimit}
          fieldName="accountDailyLimit"
        />
        <NumberFieldWidget
          field={children.newsletterDailyLimit}
          fieldName="newsletterDailyLimit"
        />
      </AdminFormSection>
      {byHours && (
        <>
          <AdminFormSection title={t("settings.visitorLimits")} columns={2}>
            <NumberFieldWidget
              field={children.perLeadCap}
              fieldName="perLeadCap"
            />
            <NumberFieldWidget field={children.perIpCap} fieldName="perIpCap" />
          </AdminFormSection>
          <AdminFormSection title={t("settings.hourlyWeights")} columns={1}>
            <Span className="text-sm text-muted-foreground">
              {t("settings.weightsHint")}
            </Span>
            <Div className="grid grid-cols-2 gap-3 @sm:grid-cols-3 @lg:grid-cols-4 @3xl:grid-cols-6">
              {weights.map((weight, hour) => {
                const hourLabel = `${String(hour).padStart(2, "0")}:00 UTC`;
                const share = shares[hour] ?? 0;
                const id = `cap-hour-${hour}`;
                const bar = maxShare > 0 ? (share / maxShare) * 100 : 0;
                return (
                  <Div
                    key={hourLabel}
                    className="flex min-w-0 flex-col gap-1.5 rounded-md border p-2"
                  >
                    <Label htmlFor={id} className="text-xs tabular-nums">
                      {hourLabel}
                    </Label>
                    <Input
                      id={id}
                      type="number"
                      min={0}
                      max={100}
                      step="any"
                      value={
                        weight === DEFAULT_PACING.hourlyWeights[hour]
                          ? Number(weight.toFixed(4))
                          : weight
                      }
                      onChange={(event) => {
                        form.setValue(
                          "hourlyWeights",
                          weights.map((previous, index) =>
                            index === hour ? event.target.value || 0 : previous,
                          ),
                          { shouldDirty: true, shouldValidate: true },
                        );
                      }}
                    />
                    <Progress value={bar} className="h-1 bg-muted">
                      <ProgressIndicator value={bar} className="bg-primary" />
                    </Progress>
                    <Span className="text-xs tabular-nums text-muted-foreground">
                      {t("settings.hourPreview", {
                        percent: numberFormat.format(share * 100),
                        credits: numberFormat.format(capAmount * share),
                      })}
                    </Span>
                  </Div>
                );
              })}
            </Div>
            {form.formState.errors.hourlyWeights && (
              <Span className="text-sm text-destructive">
                {t("settings.weightRange")}
              </Span>
            )}
          </AdminFormSection>
          <AdminFormSection
            title={t("get.stageThresholds.content")}
            columns={2}
          >
            <NumberFieldWidget
              field={children.promptPercent}
              fieldName="promptPercent"
            />
            <NumberFieldWidget
              field={children.limitedPercent}
              fieldName="limitedPercent"
            />
            <NumberFieldWidget
              field={children.slotFullPercent}
              fieldName="slotFullPercent"
            />
          </AdminFormSection>
          <AdminFormSection title={t("settings.newcomersFirst")} columns={2}>
            <Div className="@lg:col-span-2">
              <Span className="text-sm text-muted-foreground">
                {t("settings.newcomersFirstNote")}
              </Span>
            </Div>
            <DateTimeFieldWidget
              field={children.newcomersFirstFrom}
              fieldName="newcomersFirstFrom"
            />
            <DateTimeFieldWidget
              field={children.newcomersFirstUntil}
              fieldName="newcomersFirstUntil"
            />
            <NumberFieldWidget
              field={children.newcomersFirstCredits}
              fieldName="newcomersFirstCredits"
            />
          </AdminFormSection>
          <AdminFormSection title={t("settings.pool")} columns={2}>
            <NumberFieldWidget
              field={children.exhaustedPercent}
              fieldName="exhaustedPercent"
            />
            <NumberFieldWidget
              field={children.taperStartPercent}
              fieldName="taperStartPercent"
            />
            <NumberFieldWidget
              field={children.taperRequestPercent}
              fieldName="taperRequestPercent"
            />
            <NumberFieldWidget
              field={children.taperMinCredits}
              fieldName="taperMinCredits"
            />
          </AdminFormSection>
        </>
      )}
      <AdminFormSection title={t("settings.alerts")} columns={2}>
        <Div className="flex flex-col gap-2">
          <Label htmlFor="cap-daily-alerts">
            {t("settings.dailyThresholds")}
          </Label>
          <Input
            id="cap-daily-alerts"
            value={dailyThresholdDraft ?? dailyThresholds.join(", ")}
            onChange={(event) => {
              const draft = event.target.value;
              setDailyThresholdDraft(draft);
              const values =
                draft.trim() === "" ? [] : draft.split(",").map(Number);
              form.setValue("dailyThresholds", values, {
                shouldDirty: true,
                shouldValidate: true,
              });
            }}
          />
          <Span className="text-xs text-muted-foreground">
            {t("settings.dailyThresholdHint")}
          </Span>
          {form.formState.errors.dailyThresholds && (
            <Span className="text-sm text-destructive">
              {t("settings.dailyThresholdError")}
            </Span>
          )}
        </Div>
        {byHours && (
          <>
            <NumberFieldWidget
              field={children.hourlyDigestHours}
              fieldName="hourlyDigestHours"
            />
            <BooleanFieldWidget
              field={children.hourlyAlertEnabled}
              fieldName="hourlyAlertEnabled"
            />
          </>
        )}
      </AdminFormSection>
      <Div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" onClick={loadDefaults}>
          {t("settings.reset")}
        </Button>
        <Span className="text-xs text-muted-foreground">
          {t("settings.resetHint")}
        </Span>
      </Div>
    </AdminForm>
  );
}
