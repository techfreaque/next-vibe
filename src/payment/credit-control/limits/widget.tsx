"use client";

import { Button } from "next-vibe/ui/components/button";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Shield } from "next-vibe/ui/components/icons/Shield";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { MetricGrid } from "next-vibe/ui/components/metric-grid";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { DecimalTextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-text-widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, type ReactNode, useEffect } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import type { CreditLimitAlertStatus } from "../enum";
import { alertPillVariant } from "./[id]/shared/display";
import definition from "./definition";

function limitPill(status: CreditLimitAlertStatus, label: string): JSX.Element {
  return (
    <StatusPill
      status={status}
      variant={alertPillVariant(status)}
      label={label}
    />
  );
}

export function CreditLimitControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const companyId = form.watch("companyId");
  const navigation = useWidgetNavigation();
  const matchedData = data?.selectedCompanyId === companyId ? data : undefined;
  const create = (): void => {
    if (companyId) {
      navigation.push(definition.POST, {
        data: {
          companyId,
          action: "upsert_limit",
          customerEmail: "",
          customerName: "",
          currency: "EUR",
          creditLimit: "5000.00",
          warningThresholdPercent: 80,
          creditHold: false,
          holdReason: "",
        },
        popNavigationOnSuccess: 1,
      });
    }
  };
  const openInstalments = (): void => {
    void import("../instalments/definition").then((m) =>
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
        label={t("limits.summaryTotal")}
        value={matchedData.summary.totalCustomers}
        icon={<Shield className="h-4 w-4" />}
      />
      <MetricCard
        label={t("limits.summaryBreached")}
        value={matchedData.summary.breachedCount}
        variant={matchedData.summary.breachedCount > 0 ? "danger" : "default"}
        colored={matchedData.summary.breachedCount > 0}
      />
      <MetricCard
        label={t("limits.summaryWarning")}
        value={matchedData.summary.warningCount}
        variant={matchedData.summary.warningCount > 0 ? "warning" : "default"}
        colored={matchedData.summary.warningCount > 0}
      />
      <MetricCard
        label={t("limits.summaryOnHold")}
        value={matchedData.summary.onHoldCount}
        variant={matchedData.summary.onHoldCount > 0 ? "danger" : "default"}
        colored={matchedData.summary.onHoldCount > 0}
      />
    </MetricGrid>
  );
  const rows = new Map(data?.items.map((item) => [item.id, item]));
  return (
    <CollectionButtons
      allowed={matchedData?.canManage}
      main={{ label: t("limits.addAction"), onClick: create }}
      more={[
        {
          label: t("common.openInstalments"),
          onClick: openInstalments,
          everybody: true,
        },
        {
          label: t("common.openLateCharges"),
          onClick: openLateCharges,
          everybody: true,
        },
      ]}
      header={header}
      renderCell={(...[column, , { id }]) => {
        const item = typeof id === "string" ? rows.get(id) : undefined;
        if (!item) {
          return undefined;
        }
        if (column === "alertStatus") {
          return limitPill(
            item.alertStatus,
            t(`alertStatus.${item.alertStatus}`),
          );
        }
        if (column === "utilizationPercent") {
          return t("limits.utilizationLabel", {
            percent: item.utilizationPercent.toFixed(1),
          });
        }
        return undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}

export function CreditLimitsGetWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  return (
    <CollectionResult
      title={t("limits.title")}
      description={t("limits.description")}
      empty={t("limits.empty")}
      emptyHint={t("limits.description")}
      rows={(data?.items ?? []).map((item) => ({
        id: item.id,
        title: item.displayName,
        facts: [
          formatMoney(item.openExposure, item.currency, locale),
          formatMoney(item.creditLimit, item.currency, locale),
        ],
        badges: limitPill(
          item.alertStatus,
          t(`alertStatus.${item.alertStatus}`),
        ),
      }))}
    />
  );
}

export function CreditLimitsPostWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const toolCompanyId = useToolCompanyId();
  const action = form?.watch("action") ?? "upsert_limit";

  useEffect(() => {
    if (!interactive || !form || !toolCompanyId) {
      return;
    }
    if (form.getValues("companyId") !== toolCompanyId) {
      form.setValue("companyId", toolCompanyId, { shouldDirty: false });
    }
  }, [form, interactive, toolCompanyId]);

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

  return (
    <AdminForm
      title={t("limits.saveTitle")}
      description={t("limits.saveDescription")}
      backButton={backButton}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "common.saveAction" }}
        />
      }
    >
      {data?.saved && (
        <ResultBanner variant="success" title={t("limits.saveSuccess")} />
      )}

      <AdminFormSection title={t(`limitActions.${action}`)} columns={2}>
        {!toolCompanyId && (
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={field.children.companyId}
          />
        )}
        {!navigation.canGoBack && (
          <SelectFieldWidget fieldName="action" field={field.children.action} />
        )}
        <TextFieldWidget
          fieldName="customerEmail"
          field={field.children.customerEmail}
        />
      </AdminFormSection>

      {action === "upsert_limit" && (
        <>
          <AdminFormSection title={t("limits.formSection")} columns={2}>
            <TextFieldWidget
              fieldName="customerName"
              field={field.children.customerName}
            />
            <CurrencySelectFieldWidget
              fieldName="currency"
              field={field.children.currency}
            />
            <DecimalTextFieldWidget
              fieldName="creditLimit"
              suffix={form?.watch("currency")}
              field={field.children.creditLimit}
            />
            <NumberFieldWidget
              fieldName="warningThresholdPercent"
              presentation="quantity"
              field={field.children.warningThresholdPercent}
            />
          </AdminFormSection>
          <AdminFormSection title={t("limits.holdSection")} columns={2}>
            <BooleanFieldWidget
              fieldName="creditHold"
              field={field.children.creditHold}
            />
            <TextareaFieldWidget
              fieldName="holdReason"
              field={field.children.holdReason}
            />
          </AdminFormSection>
        </>
      )}

      {(action === "set_credit_hold" || action === "release_credit_hold") && (
        <AdminFormSection title={t("limits.holdSection")} columns={1}>
          <TextareaFieldWidget
            fieldName="holdReason"
            field={field.children.holdReason}
          />
        </AdminFormSection>
      )}
    </AdminForm>
  );
}
