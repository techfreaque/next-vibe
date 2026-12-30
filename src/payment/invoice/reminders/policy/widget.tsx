"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Building } from "next-vibe/ui/components/icons/Building";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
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
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import { OVERDUE_INVOICE_FILTER } from "../../list/filters";
import { ReminderStatus } from "../shared/reminder-status";
import { ReminderTable } from "../shared/reminder-table";
import definition, {
  type InvoiceReminderPolicyGetResponse,
  type InvoiceReminderPolicyPostRequest,
} from "./definition";

type CustomerRule =
  InvoiceReminderPolicyGetResponse["customerOverrides"][number];

/** Removing a rule or ending a pause changes no days; the endpoint wants them anyway. */
const UNCHANGED = {
  enabled: false,
  excluded: false,
  preDueDays: null,
  stage1Days: 7,
  stage2Days: 14,
  stage3Days: 30,
  holdReason: "disputed",
} as const;

export function InvoiceReminderPolicyGetWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const navigation = useWidgetNavigation();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const toolCompanyId = useToolCompanyId();
  const companyId = form?.watch("companyId") ?? toolCompanyId;

  const change = useApiMutation(definition.POST, logger, user);

  useEffect(() => {
    if (!interactive || !form || !toolCompanyId) {
      return;
    }
    if (form.getValues("companyId") !== toolCompanyId) {
      form.setValue("companyId", toolCompanyId, { shouldDirty: false });
      onSubmit?.();
    }
  }, [form, interactive, onSubmit, toolCompanyId]);

  const page =
    data && (!companyId || data.selectedCompanyId === companyId)
      ? data
      : undefined;
  const canChange = interactive && Boolean(companyId && page?.canManage);

  const openForm = (
    values: Partial<InvoiceReminderPolicyPostRequest> &
      Pick<InvoiceReminderPolicyPostRequest, "action">,
  ): void =>
    navigation.push(definition.POST, {
      data: { ...values, companyId },
      popNavigationOnSuccess: 1,
    });
  const openRule = (rule?: CustomerRule): void =>
    openForm({
      action: "upsert_customer_override",
      customerEmail: rule?.customerEmail,
      enabled: true,
      excluded: rule ? rule.excluded || !rule.enabled : false,
      preDueDays: rule ? rule.preDueDays : page?.policy.preDueDays,
      stage1Days: rule?.stage1Days ?? page?.policy.stage1Days,
      stage2Days: rule?.stage2Days ?? page?.policy.stage2Days,
      stage3Days: rule?.stage3Days ?? page?.policy.stage3Days,
      customStage1Text: rule?.customStage1Text,
      customStage2Text: rule?.customStage2Text,
      customStage3Text: rule?.customStage3Text,
    });
  const openPause = (invoiceId?: string): void =>
    openForm({ action: "set_hold", invoiceId, holdReason: "disputed" });
  const openSend = (): void => {
    void import("../run/definition").then((run) =>
      navigation.push(run.default.POST, { data: { companyId, dryRun: true } }),
    );
  };

  const button = (label: string, onClick: () => void): JSX.Element => (
    <Button
      type="button"
      size="sm"
      variant="outline"
      disabled={change.isPending}
      onClick={onClick}
    >
      {label}
    </Button>
  );
  const daysAfterDue = (days: number): string =>
    t("policy.daysAfterDue", { days });

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("policy.title")}
        subtitle={t("policy.description")}
        actions={
          interactive && companyId ? (
            <Button
              type="button"
              size="sm"
              onClick={() =>
                void import("../../list/definition").then(
                  ({ default: invoices }) =>
                    navigation.push(invoices.GET, {
                      data: { companyId, status: OVERDUE_INVOICE_FILTER },
                    }),
                )
              }
            >
              {t("arrangement.overdue")}
            </Button>
          ) : undefined
        }
        backButton={
          interactive && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("policy.back")}
            </Button>
          ) : undefined
        }
      />

      {interactive && !toolCompanyId && (
        <Div className="flex flex-wrap items-start gap-2 rounded-lg border bg-card p-3">
          <DocumentScopePicker
            kind="company"
            required
            value={companyId}
            onSelect={(id) => {
              form.setValue("companyId", id, { shouldDirty: true });
              onSubmit?.();
            }}
          />
        </Div>
      )}

      <FormAlertWidget field={{}} />

      {!companyId && interactive ? (
        <Div className="rounded-lg border border-dashed bg-card">
          <EmptyBlock
            size="page"
            icon={<Building className="h-6 w-6" />}
            title={t("policy.pickCompany")}
          />
        </Div>
      ) : !page ? (
        <LoadingBlock />
      ) : (
        <Div className="flex flex-col gap-4">
          <SectionGroup
            title={t("policy.companySection")}
            subtitle={
              canChange ? (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => openForm({ action: "save_policy" })}
                >
                  {t("policy.editAction")}
                </Button>
              ) : undefined
            }
          >
            <Div className="flex flex-col gap-4">
              <Div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <P className="text-sm font-medium">{t("fields.enabled")}</P>
                <StatusPill
                  status={page.policy.enabled ? "enabled" : "disabled"}
                  variant={page.policy.enabled ? "success" : "muted"}
                  label={
                    page.policy.enabled
                      ? t("policy.enabledLabel")
                      : t("policy.disabledLabel")
                  }
                />
                {!page.policy.enabled && (
                  <P className="w-full text-sm text-muted-foreground">
                    {t("policy.disabledBanner")}
                  </P>
                )}
              </Div>
              <DetailGrid columns={2}>
                <DetailField
                  label={t("stages.pre_due")}
                  value={
                    page.policy.preDueDays === null
                      ? t("policy.notConfigured")
                      : t("policy.daysBeforeDue", {
                          days: page.policy.preDueDays,
                        })
                  }
                />
                <DetailField
                  label={t("stages.stage_1")}
                  value={daysAfterDue(page.policy.stage1Days)}
                />
                <DetailField
                  label={t("stages.stage_2")}
                  value={daysAfterDue(page.policy.stage2Days)}
                />
                <DetailField
                  label={t("stages.stage_3")}
                  value={daysAfterDue(page.policy.stage3Days)}
                />
              </DetailGrid>
            </Div>
          </SectionGroup>

          <SectionGroup
            title={t("policy.upcomingSection")}
            subtitle={
              canChange && page.upcomingPreview.length > 0
                ? button(t("policy.runRemindersAction"), openSend)
                : undefined
            }
          >
            {page.upcomingPreview.length === 0 ? (
              <P className="text-sm text-muted-foreground">
                {page.policy.enabled
                  ? t("policy.noUpcoming")
                  : t("policy.noUpcomingOff")}
              </P>
            ) : (
              <ReminderTable
                label={t("policy.upcomingSection")}
                columns={[
                  { id: "invoiceNumber", label: t("fields.invoiceNumber") },
                  { id: "recipientEmail", label: t("fields.recipientEmail") },
                  { id: "stage", label: t("fields.stage") },
                  { id: "dueDate", label: t("fields.dueDate") },
                  {
                    id: "openAmount",
                    label: t("fields.openAmount"),
                    numeric: true,
                  },
                  { id: "status", label: t("fields.status") },
                ]}
                rows={page.upcomingPreview.map((item) => {
                  const money = formatMoney(
                    item.openAmount,
                    item.currency,
                    locale,
                  );
                  const stage = t(`stages.${item.stage}`);
                  const status = (
                    <ReminderStatus
                      status={item.status}
                      stopReason={item.stopReason}
                    />
                  );
                  return {
                    id: `${item.invoiceId}:${item.stage}`,
                    invoiceId: item.invoiceId,
                    cells: {
                      invoiceNumber: item.invoiceNumber,
                      recipientEmail: item.recipientEmail,
                      stage,
                      dueDate: formatDocDate(item.dueDate, locale),
                      openAmount: money,
                      status,
                    },
                    title: item.invoiceNumber,
                    subtitle: [money, stage, item.recipientEmail]
                      .filter(Boolean)
                      .join(" · "),
                    badge: status,
                    action:
                      canChange && item.status === "preview"
                        ? button(t("policy.placeDisputeHold"), () =>
                            openPause(item.invoiceId),
                          )
                        : undefined,
                  };
                })}
              />
            )}
          </SectionGroup>

          <SectionGroup
            title={t("policy.overridesSection")}
            subtitle={
              canChange
                ? button(t("policy.addOverrideAction"), () => openRule())
                : undefined
            }
          >
            {page.customerOverrides.length === 0 ? (
              <P className="text-sm text-muted-foreground">
                {t("policy.noOverrides")}
              </P>
            ) : (
              <ReminderTable
                label={t("policy.overridesSection")}
                columns={[
                  { id: "customerEmail", label: t("fields.customerEmail") },
                  { id: "rule", label: t("policy.scheduleSection") },
                ]}
                rows={page.customerOverrides.map((rule) => {
                  const text =
                    rule.excluded || !rule.enabled
                      ? t("policy.excludedLabel")
                      : t("policy.ownDays", {
                          first: rule.stage1Days,
                          second: rule.stage2Days,
                          third: rule.stage3Days,
                        });
                  return {
                    id: rule.id,
                    cells: { customerEmail: rule.customerEmail, rule: text },
                    title: rule.customerEmail,
                    subtitle: text,
                    badge: null,
                    action: canChange ? (
                      <Div className="flex flex-wrap justify-end gap-2">
                        {button(t("policy.editAction"), () => openRule(rule))}
                        {button(t("policy.removeOverride"), () =>
                          change.mutate({
                            requestData: {
                              ...UNCHANGED,
                              companyId,
                              action: "delete_customer_override",
                              customerEmail: rule.customerEmail,
                            },
                          }),
                        )}
                      </Div>
                    ) : undefined,
                  };
                })}
              />
            )}
          </SectionGroup>

          <SectionGroup
            title={t("policy.holdsSection")}
            subtitle={
              canChange
                ? button(t("policy.addHoldAction"), () => openPause())
                : undefined
            }
          >
            {page.holds.length === 0 ? (
              <P className="text-sm text-muted-foreground">
                {t("policy.noHolds")}
              </P>
            ) : (
              <ReminderTable
                label={t("policy.holdsSection")}
                columns={[
                  { id: "invoiceNumber", label: t("fields.invoiceNumber") },
                  { id: "reason", label: t("fields.holdReason") },
                  { id: "note", label: t("fields.holdNote") },
                  { id: "status", label: t("fields.status") },
                ]}
                rows={page.holds.map((hold) => {
                  const reason = t(`holdReasons.${hold.reason}`);
                  const status = (
                    <StatusPill
                      status={hold.releasedAt ? "released" : "active"}
                      variant={hold.releasedAt ? "muted" : "warning"}
                      label={
                        hold.releasedAt
                          ? t("policy.releasedLabel")
                          : t("policy.pausedLabel")
                      }
                    />
                  );
                  return {
                    id: hold.id,
                    invoiceId: hold.invoiceId,
                    cells: {
                      invoiceNumber: hold.invoiceNumber,
                      reason,
                      note: hold.note,
                      status,
                    },
                    title: hold.invoiceNumber,
                    subtitle: [reason, hold.note].filter(Boolean).join(" · "),
                    badge: status,
                    action:
                      canChange && !hold.releasedAt
                        ? button(t("policy.releaseHold"), () =>
                            change.mutate({
                              requestData: {
                                ...UNCHANGED,
                                companyId,
                                action: "release_hold",
                                invoiceId: hold.invoiceId,
                              },
                            }),
                          )
                        : undefined,
                  };
                })}
              />
            )}
          </SectionGroup>

          <SectionGroup title={t("policy.deliveriesSection")}>
            {page.recentDeliveries.length === 0 ? (
              <P className="text-sm text-muted-foreground">
                {t("policy.noDeliveries")}
              </P>
            ) : (
              <ReminderTable
                label={t("policy.deliveriesSection")}
                columns={[
                  { id: "date", label: t("fields.scheduledForDate") },
                  { id: "invoiceNumber", label: t("fields.invoiceNumber") },
                  { id: "stage", label: t("fields.stage") },
                  { id: "recipientEmail", label: t("fields.recipientEmail") },
                  {
                    id: "openAmount",
                    label: t("fields.openAmount"),
                    numeric: true,
                  },
                  {
                    id: "attemptCount",
                    label: t("fields.attemptCount"),
                    numeric: true,
                  },
                  { id: "status", label: t("fields.status") },
                ]}
                rows={page.recentDeliveries.map((delivery) => {
                  const date = formatDocDate(delivery.scheduledForDate, locale);
                  const money = formatMoney(
                    delivery.openAmount,
                    delivery.currency,
                    locale,
                  );
                  const stage = t(`stages.${delivery.stage}`);
                  const status = (
                    <ReminderStatus
                      status={delivery.status}
                      stopReason={delivery.stopReason}
                    />
                  );
                  return {
                    id: delivery.id,
                    invoiceId: delivery.invoiceId,
                    cells: {
                      date,
                      invoiceNumber: delivery.invoiceNumber,
                      stage,
                      recipientEmail: delivery.recipientEmail,
                      openAmount: money,
                      attemptCount: delivery.attemptCount,
                      status,
                    },
                    title: delivery.invoiceNumber,
                    subtitle: [money, stage, date, delivery.recipientEmail]
                      .filter(Boolean)
                      .join(" · "),
                    badge: status,
                  };
                })}
              />
            )}
          </SectionGroup>
        </Div>
      )}
    </WidgetShell>
  );
}
