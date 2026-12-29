"use client";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "next-vibe/ui/components/alert";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Calendar } from "next-vibe/ui/components/icons/Calendar";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Info } from "next-vibe/ui/components/icons/Info";
import { ListItem } from "next-vibe/ui/components/list-item";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { MetricGrid } from "next-vibe/ui/components/metric-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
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
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { DecimalTextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-text-widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, type ReactNode, useEffect, useMemo, useRef } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import invoiceDefinition from "@/payment/invoice/[invoiceId]/get/definition";

import { buildInstalmentSchedule, parseMoneyToCents } from "../calculator";
import type { InstalmentPlanStatus } from "../enum";
import planDefinition from "./[id]/definition";
import { openPart, planStatusVariant } from "./[id]/shared/display";
import definition from "./definition";

function planPill(status: InstalmentPlanStatus, label: string): JSX.Element {
  return (
    <StatusPill
      status={status}
      variant={planStatusVariant(status)}
      label={label}
    />
  );
}

export function InstalmentControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const companyId = form.watch("companyId");
  const matchedData = data?.selectedCompanyId === companyId ? data : undefined;
  const openCreatePlan = (): void => {
    if (!companyId) {
      return;
    }
    const todayIso = new Date().toISOString().slice(0, 10);
    navigation.push(definition.POST, {
      data: {
        companyId,
        action: "create_plan",
        instalmentCount: 3,
        firstDueDate: todayIso,
        cadence: "MONTHLY",
        intervalDays: 30,
        instalmentIndex: null,
      },
      popNavigationOnSuccess: 1,
    });
  };

  const openLimits = (): void => {
    void import("../limits/definition").then((m) =>
      navigation.push(m.default.GET, {
        data: companyId ? { companyId } : undefined,
      }),
    );
  };

  const openLateCharges = (): void => {
    void import("../late-charges/definition").then((m) =>
      navigation.push(m.default.GET, {
        data: companyId ? { companyId } : undefined,
      }),
    );
  };

  const header = matchedData && (
    <MetricGrid columns={4} className="mb-3 grid-cols-2">
      <MetricCard
        label={t("instalments.summaryActive")}
        value={matchedData.summary.activeCount}
        icon={<Calendar className="h-4 w-4" />}
      />
      <MetricCard
        label={t("instalments.summaryCompleted")}
        value={matchedData.summary.completedCount}
        variant="success"
      />
      <MetricCard
        label={t("instalments.summaryOverdueItems")}
        value={matchedData.summary.overdueInstalmentsCount}
        variant={
          matchedData.summary.overdueInstalmentsCount > 0 ? "danger" : "default"
        }
        colored={matchedData.summary.overdueInstalmentsCount > 0}
      />
      <MetricCard
        label={t("instalments.summaryDefaulted")}
        value={matchedData.summary.defaultedCount}
        variant={matchedData.summary.defaultedCount > 0 ? "danger" : "default"}
      />
    </MetricGrid>
  );
  return (
    <CollectionButtons
      allowed={matchedData?.canManage}
      main={{ label: t("instalments.createAction"), onClick: openCreatePlan }}
      more={[
        { label: t("common.openLimits"), onClick: openLimits, everybody: true },
        {
          label: t("common.openLateCharges"),
          onClick: openLateCharges,
          everybody: true,
        },
      ]}
      header={header}
      renderCell={(column, status) => {
        if (
          column === "status" &&
          (status === "ACTIVE" ||
            status === "COMPLETED" ||
            status === "DEFAULTED" ||
            status === "CANCELLED")
        ) {
          return planPill(status, t(`instalmentPlanStatus.${status}`));
        }
        return undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}

export function InstalmentPlansGetWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  return (
    <CollectionResult
      title={t("instalments.title")}
      description={t("instalments.description")}
      empty={t("instalments.empty")}
      emptyHint={t("instalments.description")}
      rows={(data?.items ?? []).map((plan) => ({
        id: plan.id,
        title: plan.planNumber,
        facts: [
          plan.invoiceNumber,
          formatMoney(plan.totalRemainingAmount, plan.currency, locale),
        ],
        badges: planPill(plan.status, t(`instalmentPlanStatus.${plan.status}`)),
      }))}
    />
  );
}

export function InstalmentPlansPostWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const toolCompanyId = useToolCompanyId();
  const companyId = form?.watch("companyId") ?? toolCompanyId;

  const action = form?.watch("action") ?? "create_plan";
  const totalAgreedRaw = form?.watch("totalAgreedAmount");
  const instalmentCount = form?.watch("instalmentCount") ?? 3;
  const firstDueDate = form?.watch("firstDueDate");
  const cadence = form?.watch("cadence") ?? "MONTHLY";
  const intervalDays = form?.watch("intervalDays") ?? 30;

  useEffect(() => {
    if (!interactive || !form || !toolCompanyId) {
      return;
    }
    if (form.getValues("companyId") !== toolCompanyId) {
      form.setValue("companyId", toolCompanyId, { shouldDirty: false });
    }
  }, [form, interactive, toolCompanyId]);

  const chosenInvoiceId = form?.watch("invoiceId");
  const plansRead = useEndpoint(
    definition,
    useMemo(
      () => ({
        read: {
          initialState: { companyId },
          queryOptions: { enabled: interactive && Boolean(companyId) },
        },
      }),
      [companyId, interactive],
    ),
    logger,
    user,
  ).read;
  const plans = (
    plansRead?.response?.success ? plansRead.response.data.items : []
  ).filter((plan) =>
    action === "record_payment"
      ? plan.status === "ACTIVE" && Number(plan.totalRemainingAmount) > 0
      : plan.status === "ACTIVE" || plan.status === "DEFAULTED",
  );
  const planId = form?.watch("planId");
  const selectedPlan = useApiQuery({
    endpoint: planDefinition.GET,
    requestData: {},
    urlPathParams: { id: planId ?? "" },
    options: {
      enabled: interactive && Boolean(planId) && action !== "create_plan",
    },
    logger,
    user,
  }).data;
  const plan =
    selectedPlan?.companyId === companyId ? selectedPlan?.plan : undefined;
  const pendingSelection = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!plan || plan.id !== pendingSelection.current) {
      return;
    }
    pendingSelection.current = undefined;
    if (action === "renegotiate_plan") {
      form.setValue("totalAgreedAmount", plan.totalRemainingAmount);
      return;
    }
    const first = plan.instalments.find(
      (item) => item.status === "PENDING" || item.status === "OVERDUE",
    );
    form.setValue("instalmentIndex", first?.index ?? null, {
      shouldDirty: true,
    });
    form.setValue("paymentAmount", first ? openPart(first) : undefined);
  }, [action, form, plan]);
  const instalmentIndex = form?.watch("instalmentIndex");
  const openItems = (plan?.instalments ?? []).filter(
    (item) => item.status === "PENDING" || item.status === "OVERDUE",
  );

  const invoice = useApiQuery({
    endpoint: invoiceDefinition.GET,
    urlPathParams: { invoiceId: chosenInvoiceId ?? "" },
    options: { enabled: interactive && Boolean(chosenInvoiceId) },
    logger,
    user,
  }).data;
  const invoiceOpen = invoice?.amountDue;
  const currency =
    (action === "create_plan" ? invoice?.currency : plan?.currency) ??
    undefined;

  // The plan covers what is still open until the person enters less.
  useEffect(() => {
    if (action !== "create_plan" || typeof invoiceOpen !== "number") {
      return;
    }
    if (!form.getValues("totalAgreedAmount")) {
      form.setValue("totalAgreedAmount", invoiceOpen.toFixed(2));
    }
  }, [action, form, invoiceOpen]);

  const openInvoicePayment = (invoiceId: string): void => {
    void import("@/payment/invoice/[invoiceId]/record-payment/definition").then(
      (m) => navigation.push(m.default.POST, { urlPathParams: { invoiceId } }),
    );
  };

  const choosePlan = (next: (typeof plans)[number] | undefined): void => {
    pendingSelection.current = next?.id;
    form.setValue("planId", next?.id, { shouldDirty: true });
    form.setValue("instalmentIndex", null);
    form.setValue("paymentAmount", undefined);
    if (action === "renegotiate_plan") {
      form.setValue("totalAgreedAmount", next?.totalRemainingAmount);
    }
  };
  const chooseItem = (item: (typeof openItems)[number] | undefined): void => {
    form.setValue("instalmentIndex", item?.index ?? null, {
      shouldDirty: true,
    });
    form.setValue("paymentAmount", item ? openPart(item) : undefined);
  };

  const planPicker = (
    <Div className="flex flex-col gap-1">
      <Span className="text-sm font-medium">{t("fields.planId")}</Span>
      <Select
        value={planId ?? ""}
        onValueChange={(value) =>
          choosePlan(plans.find((entry) => entry.id === value))
        }
      >
        <SelectTrigger aria-label={t("fields.planId")}>
          <SelectValue placeholder={t("instalments.choosePlan")} />
        </SelectTrigger>
        <SelectContent>
          {plans.map((entry) => (
            <SelectItem key={entry.id} value={entry.id}>
              {`${entry.invoiceNumber} · ${entry.planNumber} · ${formatMoney(entry.totalRemainingAmount, entry.currency, locale)}`}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Div>
  );

  const previewSchedule = useMemo(() => {
    if (action !== "create_plan" && action !== "renegotiate_plan") {
      return null;
    }
    if (!totalAgreedRaw || !firstDueDate) {
      return null;
    }
    const cents = parseMoneyToCents(totalAgreedRaw);
    if (cents === null || cents <= BigInt(0)) {
      return null;
    }
    return buildInstalmentSchedule({
      totalCents: cents,
      instalmentCount: instalmentCount || 3,
      firstDueDate,
      cadence,
      intervalDays: intervalDays || 30,
    });
  }, [
    action,
    cadence,
    firstDueDate,
    instalmentCount,
    intervalDays,
    totalAgreedRaw,
  ]);

  const backButton = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
    >
      <ChevronLeft className="h-4 w-4" />
      {t("common.back")}
    </Button>
  ) : undefined;

  const noteField = (
    <Div className="@md:col-span-2">
      <TextareaFieldWidget fieldName="note" field={field.children.note} />
    </Div>
  );

  return (
    <AdminForm
      title={t("instalments.saveTitle")}
      description={t("instalments.saveDescription")}
      backButton={backButton}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "common.saveAction" }}
        />
      }
    >
      {data?.saved && (
        <ResultBanner
          variant="success"
          title={t("instalments.saveSuccess")}
          message={`${data.planNumber} · ${formatMoney(data.agreedTotal, data.currency, locale)}`}
        />
      )}

      {(!navigation.canGoBack || !toolCompanyId) && (
        <AdminFormSection title={t("fields.action")} columns={2}>
          {!toolCompanyId && (
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={field.children.companyId}
            />
          )}
          <SelectFieldWidget fieldName="action" field={field.children.action} />
        </AdminFormSection>
      )}

      {interactive && action === "record_payment" && plan && (
        <Alert icon={Info}>
          <AlertTitle>{t("instalments.bookTitle")}</AlertTitle>
          <AlertDescription>
            <Div className="flex flex-wrap items-center justify-between gap-3">
              <Span>
                {t("instalments.bookHint", { invoice: plan.invoiceNumber })}
              </Span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => openInvoicePayment(plan.invoiceId)}
              >
                {t("instalments.bookAction")}
              </Button>
            </Div>
          </AlertDescription>
        </Alert>
      )}

      {action === "create_plan" && (
        <AdminFormSection
          title={t("instalmentActions.create_plan")}
          columns={2}
        >
          <EntityPickerFieldWidget
            fieldName="invoiceId"
            field={field.children.invoiceId}
          />
          <DecimalTextFieldWidget
            fieldName="totalAgreedAmount"
            suffix={currency}
            field={field.children.totalAgreedAmount}
          />
          <NumberFieldWidget
            fieldName="instalmentCount"
            field={field.children.instalmentCount}
          />
          <TextFieldWidget
            fieldName="firstDueDate"
            field={field.children.firstDueDate}
          />
          <SelectFieldWidget
            fieldName="cadence"
            field={field.children.cadence}
          />
          {cadence === "CUSTOM_DAYS" && (
            <NumberFieldWidget
              fieldName="intervalDays"
              field={field.children.intervalDays}
            />
          )}
          {noteField}
        </AdminFormSection>
      )}

      {action === "record_payment" && (
        <AdminFormSection
          title={t("instalments.recordPaymentAction")}
          columns={2}
        >
          {planPicker}
          <Div className="flex flex-col gap-1">
            <Span className="text-sm font-medium">
              {t("instalments.whichInstalment")}
            </Span>
            <Select
              value={instalmentIndex ? String(instalmentIndex) : ""}
              onValueChange={(value) =>
                chooseItem(
                  openItems.find((item) => String(item.index) === value),
                )
              }
            >
              <SelectTrigger aria-label={t("instalments.whichInstalment")}>
                <SelectValue placeholder={t("instalments.oldestFirst")} />
              </SelectTrigger>
              <SelectContent>
                {openItems.map((item) => (
                  <SelectItem key={item.index} value={String(item.index)}>
                    {`${t("instalments.instalmentNumber", { index: item.index })} · ${formatDocDate(item.dueDate, locale)} · ${formatMoney(openPart(item), plan?.currency ?? "", locale)}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Div>
          <DecimalTextFieldWidget
            fieldName="paymentAmount"
            suffix={currency}
            field={field.children.paymentAmount}
          />
          <TextFieldWidget fieldName="paidAt" field={field.children.paidAt} />
          {noteField}
        </AdminFormSection>
      )}

      {action === "renegotiate_plan" && (
        <AdminFormSection
          title={t("instalments.renegotiateAction")}
          columns={2}
        >
          {planPicker}
          <DecimalTextFieldWidget
            fieldName="totalAgreedAmount"
            suffix={currency}
            field={field.children.totalAgreedAmount}
          />
          <NumberFieldWidget
            fieldName="instalmentCount"
            field={field.children.instalmentCount}
          />
          <TextFieldWidget
            fieldName="firstDueDate"
            field={field.children.firstDueDate}
          />
          <SelectFieldWidget
            fieldName="cadence"
            field={field.children.cadence}
          />
          {cadence === "CUSTOM_DAYS" && (
            <NumberFieldWidget
              fieldName="intervalDays"
              field={field.children.intervalDays}
            />
          )}
          {noteField}
        </AdminFormSection>
      )}

      {(action === "mark_defaulted" || action === "cancel_plan") && (
        <AdminFormSection title={t(`instalmentActions.${action}`)} columns={1}>
          {planPicker}
          {noteField}
        </AdminFormSection>
      )}

      {previewSchedule && previewSchedule.length > 0 && (
        <SectionGroup title={t("instalments.previewSection")}>
          <RecordTable
            label={t("instalments.previewSection")}
            columns={[
              { id: "index", label: t("fields.instalmentIndex") },
              { id: "dueDate", label: t("fields.dueDate") },
              { id: "amount", label: t("fields.amount") },
            ]}
            rows={previewSchedule.map((item) => ({
              id: String(item.index),
              cells: {
                index: t("instalments.instalmentNumber", { index: item.index }),
                dueDate: formatDocDate(item.dueDate, locale),
                amount: formatMoney(item.amount, currency ?? "", locale),
              },
            }))}
            compact={
              <Div className="flex flex-col gap-1.5">
                {previewSchedule.map((item) => (
                  <ListItem
                    key={item.index}
                    title={t("instalments.instalmentNumber", {
                      index: item.index,
                    })}
                    subtitle={formatDocDate(item.dueDate, locale)}
                    meta={formatMoney(item.amount, currency ?? "", locale)}
                  />
                ))}
              </Div>
            }
          />
        </SectionGroup>
      )}
    </AdminForm>
  );
}
