"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Building } from "next-vibe/ui/components/icons/Building";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Pencil } from "next-vibe/ui/components/icons/Pencil";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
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
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef, useState } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import definition from "./definition";

const STAGE_DAY_FIELDS = {
  stage1Days: "stage1Days",
  stage2Days: "stage2Days",
  stage3Days: "stage3Days",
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

  const quickMutate = useApiMutation(definition.POST, logger, user);

  useEffect(() => {
    if (!interactive || !form || !toolCompanyId) {
      return;
    }
    if (form.getValues("companyId") !== toolCompanyId) {
      form.setValue("companyId", toolCompanyId, { shouldDirty: false });
      onSubmit?.();
    }
  }, [form, interactive, onSubmit, toolCompanyId]);

  const matchedData =
    data && (!companyId || data.selectedCompanyId === companyId)
      ? data
      : undefined;

  const openEditPolicy = (): void => {
    if (!companyId) {
      return;
    }
    navigation.push(definition.POST, {
      data: { companyId, action: "save_policy" },
      popNavigationOnSuccess: 1,
    });
  };

  const openAddOverride = (): void => {
    if (!companyId) {
      return;
    }
    navigation.push(definition.POST, {
      data: {
        companyId,
        action: "upsert_customer_override",
        enabled: true,
        excluded: false,
      },
      popNavigationOnSuccess: 1,
    });
  };

  const openAddHold = (invoiceId?: string): void => {
    if (!companyId) {
      return;
    }
    navigation.push(definition.POST, {
      data: {
        companyId,
        action: "set_hold",
        invoiceId: invoiceId ?? undefined,
        holdReason: "disputed",
      },
      popNavigationOnSuccess: 1,
    });
  };

  const openRunner = (): void => {
    void import("../run/definition").then((m) =>
      navigation.push(m.default.POST, {
        data: companyId ? { companyId, dryRun: true } : { dryRun: true },
      }),
    );
  };

  const releaseHoldNow = (invoiceId: string): void => {
    if (!companyId) {
      return;
    }
    quickMutate.mutate({
      requestData: {
        companyId,
        action: "release_hold",
        invoiceId,
        enabled: false,
        excluded: false,
        preDueDays: null,
        stage1Days: 7,
        stage2Days: 14,
        stage3Days: 30,
        holdReason: "disputed",
      },
    });
  };

  const removeOverrideNow = (customerEmail: string): void => {
    if (!companyId) {
      return;
    }
    quickMutate.mutate({
      requestData: {
        companyId,
        action: "delete_customer_override",
        customerEmail,
        enabled: false,
        excluded: false,
        preDueDays: null,
        stage1Days: 7,
        stage2Days: 14,
        stage3Days: 30,
        holdReason: "disputed",
      },
    });
  };

  const canManage = Boolean(matchedData?.canManage);

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("policy.title")}
        subtitle={t("policy.description")}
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
        actions={
          interactive && companyId && canManage ? (
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openRunner}
              >
                {t("policy.runRemindersAction")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openAddOverride}
              >
                {t("policy.addOverrideAction")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => openAddHold()}
              >
                {t("policy.addHoldAction")}
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={openEditPolicy}
                className="gap-1.5"
              >
                <Pencil className="h-3.5 w-3.5" />
                {t("policy.editAction")}
              </Button>
            </Div>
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
      ) : !matchedData ? (
        <LoadingBlock />
      ) : (
        <Div className="flex flex-col gap-4">
          {!matchedData.policy.enabled && (
            <ResultBanner
              variant="info"
              title={t("policy.disabledLabel")}
              message={t("policy.disabledBanner")}
            />
          )}

          <SectionGroup title={t("policy.companySection")}>
            <DetailGrid columns={3}>
              <DetailField
                label={t("fields.enabled")}
                value={
                  <StatusPill
                    status={matchedData.policy.enabled ? "enabled" : "disabled"}
                    variant={matchedData.policy.enabled ? "success" : "muted"}
                    label={
                      matchedData.policy.enabled
                        ? t("policy.enabledLabel")
                        : t("policy.disabledLabel")
                    }
                  />
                }
              />
              <DetailField
                label={t("fields.preDueDays")}
                value={
                  matchedData.policy.preDueDays !== null
                    ? t("policy.daysBeforeDue", {
                        days: matchedData.policy.preDueDays,
                      })
                    : t("policy.notConfigured")
                }
              />
              <DetailField
                label={t("fields.stage1Days")}
                value={t("policy.daysAfterDue", {
                  days: matchedData.policy.stage1Days,
                })}
              />
              <DetailField
                label={t("fields.stage2Days")}
                value={t("policy.daysAfterDue", {
                  days: matchedData.policy.stage2Days,
                })}
              />
              <DetailField
                label={t("fields.stage3Days")}
                value={t("policy.daysAfterDue", {
                  days: matchedData.policy.stage3Days,
                })}
              />
            </DetailGrid>
          </SectionGroup>

          <SectionGroup title={t("policy.upcomingSection")}>
            {matchedData.upcomingPreview.length === 0 ? (
              <P className="text-sm text-muted-foreground">
                {t("policy.noUpcoming")}
              </P>
            ) : (
              <RecordTable
                label={t("policy.upcomingSection")}
                columns={[
                  { id: "invoiceNumber", label: t("fields.invoiceNumber") },
                  { id: "recipientEmail", label: t("fields.recipientEmail") },
                  { id: "dueDate", label: t("fields.dueDate") },
                  { id: "openAmount", label: t("fields.openAmount") },
                  { id: "stage", label: t("fields.stage") },
                  { id: "status", label: t("fields.status") },
                  ...(interactive && canManage
                    ? [{ id: "actions", label: t("fields.action") }]
                    : []),
                ]}
                rows={matchedData.upcomingPreview.map((item) => {
                  const statusPill = (
                    <StatusPill
                      status={item.status}
                      variant={item.status === "stopped" ? "warning" : "info"}
                      label={
                        item.stopReason
                          ? t(`stopReasons.${item.stopReason}`)
                          : t(`deliveryStatus.${item.status}`)
                      }
                    />
                  );
                  const holdButton =
                    item.status === "preview" ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => openAddHold(item.invoiceId)}
                      >
                        {t("policy.placeDisputeHold")}
                      </Button>
                    ) : (
                      "-"
                    );
                  return {
                    id: `${item.invoiceId}:${item.stage}`,
                    cells: {
                      invoiceNumber: item.invoiceNumber,
                      recipientEmail: item.recipientEmail ?? "-",
                      dueDate: formatDocDate(item.dueDate, locale),
                      openAmount: formatMoney(
                        item.openAmount,
                        item.currency,
                        locale,
                      ),
                      stage: t(`stages.${item.stage}`),
                      status: statusPill,
                      ...(interactive && canManage
                        ? { actions: holdButton }
                        : {}),
                    },
                  };
                })}
                compact={
                  <Div className="flex flex-col gap-2">
                    {matchedData.upcomingPreview.map((item) => (
                      <ListItem
                        key={`${item.invoiceId}:${item.stage}`}
                        title={`${item.invoiceNumber} · ${t(`stages.${item.stage}`)}`}
                        subtitle={`${item.recipientEmail ?? "-"} · ${formatMoney(item.openAmount, item.currency, locale)}`}
                        meta={
                          item.stopReason
                            ? t(`stopReasons.${item.stopReason}`)
                            : t(`deliveryStatus.${item.status}`)
                        }
                      />
                    ))}
                  </Div>
                }
              />
            )}
          </SectionGroup>

          <SectionGroup title={t("policy.overridesSection")}>
            {matchedData.customerOverrides.length === 0 ? (
              <P className="text-sm text-muted-foreground">
                {t("policy.noOverrides")}
              </P>
            ) : (
              <RecordTable
                label={t("policy.overridesSection")}
                columns={[
                  { id: "customerEmail", label: t("fields.customerEmail") },
                  { id: "status", label: t("fields.status") },
                  { id: "schedule", label: t("policy.scheduleSection") },
                  ...(interactive && canManage
                    ? [{ id: "actions", label: t("fields.action") }]
                    : []),
                ]}
                rows={matchedData.customerOverrides.map((ov) => {
                  const statusPill = (
                    <StatusPill
                      status={ov.excluded ? "excluded" : "active"}
                      variant={ov.excluded ? "warning" : "success"}
                      label={
                        ov.excluded
                          ? t("policy.excludedLabel")
                          : t("policy.activeLabel")
                      }
                    />
                  );
                  const removeButton = (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={quickMutate.isPending}
                      onClick={() => removeOverrideNow(ov.customerEmail)}
                    >
                      {t("policy.removeOverride")}
                    </Button>
                  );
                  return {
                    id: ov.id,
                    cells: {
                      customerEmail: ov.customerEmail,
                      status: statusPill,
                      schedule: `${ov.stage1Days} / ${ov.stage2Days} / ${ov.stage3Days}`,
                      ...(interactive && canManage
                        ? { actions: removeButton }
                        : {}),
                    },
                  };
                })}
                compact={
                  <Div className="flex flex-col gap-2">
                    {matchedData.customerOverrides.map((ov) => (
                      <ListItem
                        key={ov.id}
                        title={ov.customerEmail}
                        subtitle={`${ov.stage1Days} / ${ov.stage2Days} / ${ov.stage3Days}`}
                        meta={
                          ov.excluded
                            ? t("policy.excludedLabel")
                            : t("policy.activeLabel")
                        }
                      />
                    ))}
                  </Div>
                }
              />
            )}
          </SectionGroup>

          <SectionGroup title={t("policy.holdsSection")}>
            {matchedData.holds.length === 0 ? (
              <P className="text-sm text-muted-foreground">
                {t("policy.noHolds")}
              </P>
            ) : (
              <RecordTable
                label={t("policy.holdsSection")}
                columns={[
                  { id: "invoiceNumber", label: t("fields.invoiceNumber") },
                  { id: "reason", label: t("fields.holdReason") },
                  { id: "note", label: t("fields.holdNote") },
                  { id: "status", label: t("fields.status") },
                  ...(interactive && canManage
                    ? [{ id: "actions", label: t("fields.action") }]
                    : []),
                ]}
                rows={matchedData.holds.map((hold) => {
                  const statusPill = (
                    <StatusPill
                      status={hold.releasedAt ? "released" : "active"}
                      variant={hold.releasedAt ? "muted" : "warning"}
                      label={
                        hold.releasedAt
                          ? t("policy.releasedLabel")
                          : t("policy.activeLabel")
                      }
                    />
                  );
                  const releaseButton = !hold.releasedAt ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={quickMutate.isPending}
                      onClick={() => releaseHoldNow(hold.invoiceId)}
                    >
                      {t("policy.releaseHold")}
                    </Button>
                  ) : (
                    "-"
                  );
                  return {
                    id: hold.id,
                    cells: {
                      invoiceNumber: hold.invoiceNumber,
                      reason: t(`holdReasons.${hold.reason}`),
                      note: hold.note ?? "-",
                      status: statusPill,
                      ...(interactive && canManage
                        ? { actions: releaseButton }
                        : {}),
                    },
                  };
                })}
                compact={
                  <Div className="flex flex-col gap-2">
                    {matchedData.holds.map((hold) => (
                      <ListItem
                        key={hold.id}
                        title={`${hold.invoiceNumber} · ${t(`holdReasons.${hold.reason}`)}`}
                        subtitle={hold.note ?? "-"}
                        meta={
                          hold.releasedAt
                            ? t("policy.releasedLabel")
                            : t("policy.activeLabel")
                        }
                      />
                    ))}
                  </Div>
                }
              />
            )}
          </SectionGroup>

          <SectionGroup title={t("policy.deliveriesSection")}>
            {matchedData.recentDeliveries.length === 0 ? (
              <P className="text-sm text-muted-foreground">
                {t("policy.noDeliveries")}
              </P>
            ) : (
              <RecordTable
                label={t("policy.deliveriesSection")}
                columns={[
                  { id: "invoiceNumber", label: t("fields.invoiceNumber") },
                  { id: "stage", label: t("fields.stage") },
                  { id: "recipientEmail", label: t("fields.recipientEmail") },
                  { id: "openAmount", label: t("fields.openAmount") },
                  { id: "status", label: t("fields.status") },
                  { id: "stopReason", label: t("fields.stopReason") },
                  { id: "attemptCount", label: t("fields.attemptCount") },
                  {
                    id: "scheduledForDate",
                    label: t("fields.scheduledForDate"),
                  },
                ]}
                rows={matchedData.recentDeliveries.map((del) => {
                  const statusPill = (
                    <StatusPill
                      status={del.status}
                      variant={
                        del.status === "sent"
                          ? "success"
                          : del.status === "failed"
                            ? "danger"
                            : del.status === "stopped"
                              ? "warning"
                              : "info"
                      }
                      label={t(`deliveryStatus.${del.status}`)}
                    />
                  );
                  return {
                    id: del.id,
                    cells: {
                      invoiceNumber: del.invoiceNumber,
                      stage: t(`stages.${del.stage}`),
                      recipientEmail: del.recipientEmail ?? "-",
                      openAmount: formatMoney(
                        del.openAmount,
                        del.currency,
                        locale,
                      ),
                      status: statusPill,
                      stopReason: del.stopReason
                        ? t(`stopReasons.${del.stopReason}`)
                        : "-",
                      attemptCount: String(del.attemptCount),
                      scheduledForDate: formatDocDate(
                        del.scheduledForDate,
                        locale,
                      ),
                    },
                  };
                })}
                compact={
                  <Div className="flex flex-col gap-2">
                    {matchedData.recentDeliveries.map((del) => (
                      <ListItem
                        key={del.id}
                        title={`${del.invoiceNumber} · ${t(`stages.${del.stage}`)}`}
                        subtitle={`${del.recipientEmail ?? "-"} · ${formatMoney(del.openAmount, del.currency, locale)}`}
                        meta={t(`deliveryStatus.${del.status}`)}
                      />
                    ))}
                  </Div>
                }
              />
            )}
          </SectionGroup>
        </Div>
      )}
    </WidgetShell>
  );
}

export function InvoiceReminderPolicyPostWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const toolCompanyId = useToolCompanyId();
  const companyId = form?.watch("companyId") ?? toolCompanyId;
  const action = form?.watch("action") ?? "save_policy";

  useEffect(() => {
    if (!interactive || !form || !toolCompanyId) {
      return;
    }
    if (form.getValues("companyId") !== toolCompanyId) {
      form.setValue("companyId", toolCompanyId, { shouldDirty: false });
    }
  }, [form, interactive, toolCompanyId]);

  const hydratedCompanyRef = useRef<string | undefined>(undefined);
  const [hydratedCompanyId, setHydratedCompanyId] = useState<
    string | undefined
  >(undefined);

  const shouldHydrate =
    interactive &&
    !data?.saved &&
    Boolean(companyId) &&
    action === "save_policy";

  const existingQuery = useApiQuery({
    endpoint: definition.GET,
    requestData: { companyId: companyId ?? "" },
    options: { enabled: shouldHydrate },
    logger,
    user,
  });
  const existing = existingQuery.data;

  useEffect(() => {
    if (
      !form ||
      !existing ||
      !companyId ||
      action !== "save_policy" ||
      existing.selectedCompanyId !== companyId ||
      existingQuery.isFetching ||
      hydratedCompanyRef.current === companyId
    ) {
      return;
    }
    hydratedCompanyRef.current = companyId;
    form.reset({
      companyId,
      action: "save_policy",
      enabled: existing.policy.enabled,
      excluded: existing.policy.excluded,
      preDueDays: existing.policy.preDueDays,
      stage1Days: existing.policy.stage1Days,
      stage2Days: existing.policy.stage2Days,
      stage3Days: existing.policy.stage3Days,
      customStage1Text: existing.policy.customStage1Text ?? "",
      customStage2Text: existing.policy.customStage2Text ?? "",
      customStage3Text: existing.policy.customStage3Text ?? "",
      customerEmail: "",
      invoiceId: null,
      holdReason: "disputed",
      holdNote: "",
    });
    setHydratedCompanyId(companyId);
  }, [action, companyId, existing, existingQuery.isFetching, form]);

  const isHydrated = !shouldHydrate || hydratedCompanyId === companyId;
  const loadFailed =
    shouldHydrate &&
    !isHydrated &&
    !existingQuery.isLoading &&
    !existingQuery.isFetching &&
    Boolean(existingQuery.error);

  const backButton = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
    >
      <ChevronLeft className="h-4 w-4" />
      {t("policy.back")}
    </Button>
  ) : undefined;

  return (
    <AdminForm
      title={toolCompanyId ? t(`actions.${action}`) : t("policy.saveTitle")}
      description={t("policy.saveDescription")}
      backButton={backButton}
      primaryAction={
        isHydrated && !loadFailed ? (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "policy.saveAction" }}
          />
        ) : null
      }
    >
      {data?.saved && (
        <ResultBanner variant="success" title={t("policy.saveSuccess")} />
      )}

      {/* In the tools every operation has its own button on the policy page. */}
      {!toolCompanyId && (
        <AdminFormSection title={t("fields.action")} columns={2}>
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={field.children.companyId}
          />
          <SelectFieldWidget fieldName="action" field={field.children.action} />
        </AdminFormSection>
      )}

      {loadFailed ? (
        <ResultBanner
          variant="danger"
          title={t("errors.server.title")}
          message={t("errors.server.description")}
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void existingQuery.refetch()}
          >
            {t("policy.retry")}
          </Button>
        </ResultBanner>
      ) : !isHydrated ? (
        <LoadingBlock />
      ) : action === "save_policy" ? (
        <>
          <AdminFormSection title={t("policy.companySection")} columns={2}>
            <BooleanFieldWidget
              fieldName="enabled"
              field={field.children.enabled}
            />
            {/* Excluding is meant for single customers; shown here only to undo it. */}
            {existing?.policy.excluded && (
              <BooleanFieldWidget
                fieldName="excluded"
                field={field.children.excluded}
              />
            )}
          </AdminFormSection>
          <AdminFormSection title={t("policy.scheduleSection")} columns={2}>
            <NumberFieldWidget
              fieldName="preDueDays"
              field={field.children.preDueDays}
            />
            <NumberFieldWidget
              fieldName={STAGE_DAY_FIELDS.stage1Days}
              field={field.children.stage1Days}
            />
            <NumberFieldWidget
              fieldName={STAGE_DAY_FIELDS.stage2Days}
              field={field.children.stage2Days}
            />
            <NumberFieldWidget
              fieldName={STAGE_DAY_FIELDS.stage3Days}
              field={field.children.stage3Days}
            />
          </AdminFormSection>
          <AdminFormSection title={t("policy.customTextSection")}>
            <TextareaFieldWidget
              fieldName="customStage1Text"
              field={field.children.customStage1Text}
            />
            <TextareaFieldWidget
              fieldName="customStage2Text"
              field={field.children.customStage2Text}
            />
            <TextareaFieldWidget
              fieldName="customStage3Text"
              field={field.children.customStage3Text}
            />
          </AdminFormSection>
        </>
      ) : action === "upsert_customer_override" ? (
        <>
          <AdminFormSection title={t("policy.overridesSection")} columns={2}>
            <TextFieldWidget
              fieldName="customerEmail"
              field={field.children.customerEmail}
            />
            <BooleanFieldWidget
              fieldName="excluded"
              field={field.children.excluded}
            />
            <BooleanFieldWidget
              fieldName="enabled"
              field={field.children.enabled}
            />
          </AdminFormSection>
          <AdminFormSection title={t("policy.scheduleSection")} columns={2}>
            <NumberFieldWidget
              fieldName="preDueDays"
              field={field.children.preDueDays}
            />
            <NumberFieldWidget
              fieldName={STAGE_DAY_FIELDS.stage1Days}
              field={field.children.stage1Days}
            />
            <NumberFieldWidget
              fieldName={STAGE_DAY_FIELDS.stage2Days}
              field={field.children.stage2Days}
            />
            <NumberFieldWidget
              fieldName={STAGE_DAY_FIELDS.stage3Days}
              field={field.children.stage3Days}
            />
          </AdminFormSection>
        </>
      ) : action === "delete_customer_override" ? (
        <AdminFormSection title={t("policy.overridesSection")}>
          <TextFieldWidget
            fieldName="customerEmail"
            field={field.children.customerEmail}
          />
        </AdminFormSection>
      ) : (
        <AdminFormSection title={t("policy.holdsSection")} columns={2}>
          <EntityPickerFieldWidget
            fieldName="invoiceId"
            field={field.children.invoiceId}
          />
          {action === "set_hold" && (
            <>
              <SelectFieldWidget
                fieldName="holdReason"
                field={field.children.holdReason}
              />
              <TextareaFieldWidget
                fieldName="holdNote"
                field={field.children.holdNote}
              />
            </>
          )}
        </AdminFormSection>
      )}
    </AdminForm>
  );
}
