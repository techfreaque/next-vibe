/**
 * Public Free-Tier Daily Cap Widget
 * GET: today's shared free pool, this hour's slot (budget, carry-over, stage),
 * conversion per stage, per-visitor/IP limits, top spenders and cap events.
 * POST: change the daily cap and the per-visitor/IP limits.
 */

"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "next-vibe/ui/components/alert";
import { KpiGrid, KpiTile } from "next-vibe/ui/components/analytics";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Progress, ProgressIndicator } from "next-vibe/ui/components/progress";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponse,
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
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef, useState } from "react";

import {
  DEFAULT_ALERTS,
  DEFAULT_CAP_AMOUNT,
  DEFAULT_PACING,
  DEFAULT_PER_IP_CAP,
  DEFAULT_PER_LEAD_CAP,
} from "./constants";
import definition from "./definition";
import { type FreeTierStage, hourlyBudgetShares } from "./pacing";

type CapT = ReturnType<typeof useWidgetTranslation<typeof definition.GET>>;

const KIND_KEYS = {
  lead: "get.lead",
  ip: "get.ip",
  "global-cap": "get.globalCap",
  "lead-cap": "get.leadCap",
  "ip-cap": "get.ipCap",
  "single-request": "get.singleRequest",
  taper: "get.taper",
  "newcomer-only": "get.newcomerOnly",
  "fail-closed": "get.failClosed",
  "pool-reserved": "get.poolReserved",
  "threshold-50": "get.threshold50",
  "threshold-80": "get.threshold80",
  "threshold-100": "get.threshold100",
  "high-demand-cap": "get.highDemandCap",
  "tier-limit": "get.tierLimit",
  "slot-full": "get.slotFull",
  "slot-step-full": "get.slotStepFull",
  "slot-reopen-wait": "get.slotReopenWait",
  "stage-prompt": "get.stagePrompt",
  "stage-limited": "get.stageLimited",
  "stage-slot-full": "get.stageSlotFull",
} as const;

const STAGE_LABEL_KEYS = {
  normal: "get.stages.normal",
  prompt: "get.stages.prompt",
  limited: "get.stages.limited",
  slotFull: "get.stages.slotFull",
  exhausted: "get.stages.exhausted",
} as const satisfies Record<FreeTierStage, string>;

const STAGE_VARIANT = {
  normal: "success",
  prompt: "info",
  limited: "warning",
  slotFull: "danger",
  exhausted: "danger",
} as const satisfies Record<
  FreeTierStage,
  "success" | "info" | "warning" | "danger"
>;

function kindLabel(t: CapT, kind: string): string {
  const key = Object.entries(KIND_KEYS).find(([k]) => k === kind)?.[1];
  return key ? t(key) : t("get.other");
}

/** Keys are lead ids or IP hashes: show a short, stable fragment, never the full id. */
function shortKey(key: string): string {
  return key.length > 10 ? `${key.slice(0, 8)}…` : key;
}

function pct(share: number): number {
  return share * 100;
}

export function PublicCapContainer(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const cap = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const { push } = useWidgetNavigation();
  const credits = new Intl.NumberFormat(stableIntlLocale(locale), {
    maximumFractionDigits: 2,
  });
  const time = new Intl.DateTimeFormat(stableIntlLocale(locale), {
    dateStyle: "short",
    timeStyle: "short",
  });

  const openUpdate = (): void => {
    void import("./definition").then(({ default: def }) => {
      push(def.POST, {
        data: {
          capAmount: cap?.capAmount,
          perLeadCap: cap?.perLeadCap,
          perIpCap: cap?.perIpCap,
        },
      });
      return undefined;
    });
  };

  const header = (
    <WidgetHeader
      size="page"
      title={t("get.container.title")}
      subtitle={t("get.capHint")}
      actions={
        cap ? (
          <Button type="button" onClick={openUpdate}>
            {t("get.changeCap")}
          </Button>
        ) : undefined
      }
    />
  );

  if (!cap) {
    return (
      <WidgetShell layout="page">
        {header}
        {response?.success === false ? (
          <Alert variant="destructive">
            <AlertTitle>{t("get.errors.server.title")}</AlertTitle>
            <AlertDescription>{response.message}</AlertDescription>
          </Alert>
        ) : (
          <LoadingBlock />
        )}
      </WidgetShell>
    );
  }

  const percent = Math.min(100, Math.max(0, cap.percentUsed));
  const isExhausted = cap.stage === "exhausted";
  const isLimited = cap.stage === "limited" || cap.stage === "slotFull";
  const slotPercent = Math.min(100, Math.max(0, cap.slotPressurePercent));
  const hhmm = new Intl.DateTimeFormat(stableIntlLocale(locale), {
    timeStyle: "short",
    timeZone: "UTC",
  });
  const tone =
    cap.capExceeded || isExhausted || percent >= 90
      ? "negative"
      : isLimited || percent >= 70
        ? "warning"
        : "positive";
  const barColor =
    tone === "negative"
      ? "bg-destructive"
      : tone === "warning"
        ? "bg-warning"
        : "bg-success";
  const slotBarColor =
    slotPercent >= pct(cap.stageThresholds.slotFull)
      ? "bg-destructive"
      : slotPercent >= pct(cap.stageThresholds.limited)
        ? "bg-warning"
        : slotPercent >= pct(cap.stageThresholds.prompt)
          ? "bg-info"
          : "bg-success";
  const limits = cap.tierDailyLimits;

  return (
    <WidgetShell layout="page">
      {header}
      {cap.capExceeded || isExhausted ? (
        <Alert variant="destructive">
          <AlertTitle>{t("get.capExceeded.content")}</AlertTitle>
          <AlertDescription>{t("get.exceededHint")}</AlertDescription>
        </Alert>
      ) : null}

      <Div className="flex flex-col gap-2 rounded-xl border bg-card p-4">
        <Div className="flex flex-wrap items-baseline justify-between gap-2">
          <Span className="text-sm font-medium tabular-nums">
            {t("get.usedOfCap", {
              used: credits.format(cap.spendToday),
              cap: credits.format(cap.capAmount),
            })}
          </Span>
          <Span className="text-xs text-muted-foreground">
            {t("get.resetAt", { time: time.format(new Date(cap.lastResetAt)) })}
          </Span>
        </Div>
        <Progress value={percent} className="bg-muted">
          <ProgressIndicator value={percent} className={barColor} />
        </Progress>
      </Div>

      <Div
        data-testid="public-cap-slot"
        className="flex flex-col gap-2 rounded-xl border bg-card p-4"
      >
        <Div className="flex flex-wrap items-center justify-between gap-2">
          <Div className="flex flex-wrap items-center gap-2">
            <Span className="text-sm font-medium">
              {t("get.slotTitle", {
                from: hhmm.format(
                  new Date(new Date(cap.nextSlotAt).getTime() - 3_600_000),
                ),
                to: hhmm.format(new Date(cap.nextSlotAt)),
              })}{" "}
              UTC
            </Span>
            <StatusPill
              status={cap.stage}
              variant={STAGE_VARIANT[cap.stage]}
              label={t(STAGE_LABEL_KEYS[cap.stage])}
            />
          </Div>
          <Span className="text-xs text-muted-foreground tabular-nums">
            {t("get.slotUsed", {
              spend: credits.format(cap.slotSpend),
              available: credits.format(cap.slotAvailable),
              percent: credits.format(cap.slotPressurePercent),
            })}
          </Span>
        </Div>
        <Progress value={slotPercent} className="bg-muted">
          <ProgressIndicator value={slotPercent} className={slotBarColor} />
        </Progress>
        <Div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground tabular-nums">
          <Span>
            {t("get.slotSplit", {
              budget: credits.format(cap.slotBudget),
              carry: credits.format(cap.slotCarryOver),
            })}
          </Span>
          <Span data-testid="public-cap-slot-release">
            {t("get.slotRelease", {
              step: cap.slotReleaseStep.step,
              steps: cap.slotReleaseStep.steps,
              released: credits.format(cap.slotReleased),
              time: hhmm.format(new Date(cap.nextReleaseAt)),
            })}
          </Span>
          <Span>
            {t("get.stageHint", {
              prompt: credits.format(pct(cap.stageThresholds.prompt)),
              limited: credits.format(pct(cap.stageThresholds.limited)),
              full: credits.format(pct(cap.stageThresholds.slotFull)),
            })}
          </Span>
          {cap.stageSwitchedAt && (
            <Span>
              {t("get.phaseSwitchedAt", {
                time: time.format(new Date(cap.stageSwitchedAt)),
              })}
            </Span>
          )}
        </Div>
        <Span className="text-xs text-muted-foreground">
          {t("get.tierLimitsHint", {
            guest: credits.format(limits.guest),
            account: credits.format(limits.account),
            newsletter: credits.format(limits.accountNewsletter),
          })}
        </Span>
      </Div>

      <KpiGrid columns={4}>
        <KpiTile
          label={t("get.spendToday.content")}
          value={cap.spendToday}
          locale={locale}
          tone={tone}
        />
        <KpiTile
          label={t("get.remainingToday.content")}
          value={cap.remainingToday}
          locale={locale}
        />
        <KpiTile
          label={t("get.perLeadCap.content")}
          value={cap.perLeadCap}
          locale={locale}
          hint={t("get.perDayUnit")}
        />
        <KpiTile
          label={t("get.perIpCap.content")}
          value={cap.perIpCap}
          locale={locale}
          hint={t("get.perDayUnit")}
        />
      </KpiGrid>

      <SectionGroup title={t("get.funnel.content")}>
        <Div
          data-testid="public-cap-funnel"
          className="overflow-x-auto rounded-xl border"
        >
          <Div className="grid min-w-[640px] grid-cols-8 gap-x-3 gap-y-1 p-3 text-xs tabular-nums">
            {[
              t("get.funnelCols.stage"),
              t("get.funnelCols.visitors"),
              t("get.funnelCols.clicked"),
              t("get.funnelCols.dismissed"),
              t("get.funnelCols.notify"),
              t("get.funnelCols.signups"),
              t("get.funnelCols.newsletter"),
              t("get.funnelCols.checkouts"),
            ].map((label) => (
              <Span key={label} className="font-medium text-muted-foreground">
                {label}
              </Span>
            ))}
            {cap.funnel.map((row) => (
              <Div key={row.stage} className="contents">
                <Span className="font-medium">
                  {t(STAGE_LABEL_KEYS[row.stage])}
                </Span>
                <Span>{credits.format(row.visitors)}</Span>
                <Span>{credits.format(row.clicked)}</Span>
                <Span>{credits.format(row.dismissed)}</Span>
                <Span>
                  {credits.format(row.notifyRequests)}
                  {row.notifySent > 0
                    ? ` (${credits.format(row.notifySent)})`
                    : ""}
                </Span>
                <Span>{credits.format(row.signups)}</Span>
                <Span>{credits.format(row.newsletterConfirmations)}</Span>
                <Span>{credits.format(row.checkouts)}</Span>
              </Div>
            ))}
          </Div>
        </Div>
        <Span className="text-xs text-muted-foreground">
          {t("get.funnelHint")}
        </Span>
      </SectionGroup>

      <Div className="grid grid-cols-1 gap-4 @3xl:grid-cols-2">
        <SectionGroup title={t("get.topSpenders.content")}>
          {cap.topSpenders.length === 0 ? (
            <Span className="text-sm text-muted-foreground">
              {t("get.noData")}
            </Span>
          ) : (
            <Div className="flex flex-col gap-2">
              {cap.topSpenders.map((s) => (
                <ListItem
                  key={`${s.kind}:${s.key}`}
                  title={kindLabel(t, s.kind)}
                  subtitle={shortKey(s.key)}
                  meta={
                    <Span className="tabular-nums font-medium">
                      {credits.format(s.spend)}
                    </Span>
                  }
                />
              ))}
            </Div>
          )}
        </SectionGroup>
        <SectionGroup title={t("get.recentEvents.content")}>
          {cap.recentEvents.length === 0 ? (
            <Span className="text-sm text-muted-foreground">
              {t("get.noData")}
            </Span>
          ) : (
            <Div className="flex flex-col gap-2">
              {cap.recentEvents.map((e, index) => (
                <ListItem
                  // Events can repeat kind, time and visitor (pool reservations): index keeps keys unique.
                  key={`${index}:${e.kind}:${String(e.createdAt)}`}
                  title={kindLabel(t, e.kind)}
                  subtitle={[time.format(new Date(e.createdAt)), e.model]
                    .filter(Boolean)
                    .join(" · ")}
                  meta={
                    <Span className="tabular-nums">
                      {credits.format(e.cost)}
                    </Span>
                  }
                />
              ))}
            </Div>
          )}
        </SectionGroup>
      </Div>
    </WidgetShell>
  );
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
      ...current.data.pacing,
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
      ...DEFAULT_PACING,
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
        <NumberFieldWidget field={children.perLeadCap} fieldName="perLeadCap" />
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
      <AdminFormSection title={t("get.stageThresholds.content")} columns={2}>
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
        <NumberFieldWidget
          field={children.hourlyDigestHours}
          fieldName="hourlyDigestHours"
        />
        <BooleanFieldWidget
          field={children.hourlyAlertEnabled}
          fieldName="hourlyAlertEnabled"
        />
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
