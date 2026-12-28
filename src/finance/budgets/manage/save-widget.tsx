"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef, useState } from "react";

import dimensionsDefinition from "@/chart-of-accounts/dimensions/manage/definition";
import {
  useToolCompanyId,
  useWorkspaceCompany,
} from "@/companies/_shared/workspace-company-context";

import { type BudgetPlan, planFromLines, planToLines } from "../plan";
import definitions from "./definition";
import { PlanTable } from "./plan-table";

const WHOLE_COMPANY = "__company__";

/** A new budget, or a saved one with its amounts, in one form. */
export function BudgetsSaveWidget({
  field: { children },
}: {
  field: (typeof definitions.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.POST>();
  const data = useWidgetValue<typeof definitions.POST>();
  const form = useWidgetForm<typeof definitions.POST>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const toolCompanyId = useToolCompanyId();
  const activeCompanyId = useWorkspaceCompany()?.active?.id;
  const companyId =
    form?.watch("companyId") ?? toolCompanyId ?? activeCompanyId;
  const budgetId = form?.watch("budgetId");
  const rawYear = Number(form?.watch("fiscalYear"));
  const year = rawYear >= 2000 && rawYear <= 2100 ? rawYear : undefined;
  const [nextYear] = useState(() => new Date().getFullYear() + 1);
  const [plan, setPlan] = useState<BudgetPlan>();

  const read = useApiQuery({
    endpoint: definitions.GET,
    requestData: { companyId, budgetId, planYear: year },
    options: {
      enabled: interactive && Boolean(companyId) && year !== undefined,
    },
    logger,
    user,
  }).data;
  const list = useApiQuery({
    endpoint: definitions.GET,
    requestData: { companyId, budgetId },
    options: { enabled: interactive && Boolean(companyId && budgetId) },
    logger,
    user,
  }).data;
  const dimensions = useApiQuery({
    endpoint: dimensionsDefinition.GET,
    requestData: { companyId },
    options: { enabled: interactive && Boolean(companyId) },
    logger,
    user,
  }).data?.dimensions;

  const budget = list?.budgets.find((item) => item.id === budgetId);
  const savedLines = budgetId ? (list?.selectedBudgetLines ?? []) : [];
  const started = useRef<string | null>(null);
  useEffect(() => {
    if (!form || !interactive) {
      return;
    }
    if (companyId && !form.getValues("companyId")) {
      form.setValue("companyId", companyId, { shouldDirty: false });
    }
    if (!budgetId && started.current === null) {
      started.current = "new";
      form.setValue("fiscalYear", nextYear, { shouldDirty: false });
      form.setValue("status", "ACTIVE", { shouldDirty: false });
    }
    if (budget && started.current !== budget.id) {
      started.current = budget.id;
      form.setValue("action", "UPDATE_BUDGET", { shouldDirty: false });
      form.setValue("name", budget.name, { shouldDirty: false });
      form.setValue("fiscalYear", budget.fiscalYear, { shouldDirty: false });
      form.setValue("currency", budget.currency, { shouldDirty: false });
      form.setValue("status", budget.status, { shouldDirty: false });
      form.setValue("dimensionId", budget.dimensionId, { shouldDirty: false });
    }
  }, [budget, budgetId, companyId, form, interactive, nextYear]);

  // What was just created is changed by the next save, not created again.
  const savedId = data?.budget?.id;
  useEffect(() => {
    if (form && interactive && savedId && !form.getValues("budgetId")) {
      form.setValue("budgetId", savedId, { shouldDirty: false });
    }
  }, [form, interactive, savedId]);

  const compare = (): void => {
    void import("../variance/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: { companyId, budgetId: savedId },
      }),
    );
  };

  const dimensionId = form?.watch("dimensionId");
  const costCentres = (dimensions ?? []).filter(
    (item) => item.isActive || item.id === dimensionId,
  );
  return (
    <AdminForm
      width="wide"
      title={budgetId ? t("plan.editTitle") : t("manage.saveTitle")}
      description={t("manage.saveDescription")}
      primaryAction={
        <SubmitButtonWidget<typeof definitions.POST>
          field={{ text: "manage.saveTitleShort" }}
        />
      }
      result={
        data?.budget ? (
          <ResultBanner
            variant="success"
            title={t("plan.saved", { name: data.budget.name })}
          >
            {interactive && (
              <Button type="button" size="sm" onClick={compare}>
                {t("widget.openVariance")}
              </Button>
            )}
          </ResultBanner>
        ) : undefined
      }
    >
      <AdminFormSection title={t("fields.budgetId")} columns={2}>
        <TextFieldWidget fieldName="name" field={children.name} />
        <NumberFieldWidget fieldName="fiscalYear" field={children.fiscalYear} />
        {interactive && costCentres.length > 0 && form && (
          <Div className="flex flex-col gap-1">
            <Label htmlFor="budget-scope" className="flex min-h-6 items-center">
              {t("fields.dimensionId")}
            </Label>
            <Select
              value={dimensionId ?? WHOLE_COMPANY}
              onValueChange={(value) =>
                form.setValue(
                  "dimensionId",
                  value === WHOLE_COMPANY ? null : value,
                  { shouldDirty: true },
                )
              }
            >
              <SelectTrigger id="budget-scope" className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={WHOLE_COMPANY}>
                  {t("widget.companyWide")}
                </SelectItem>
                {costCentres.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {`${item.code} ${item.name}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Div>
        )}
      </AdminFormSection>
      {interactive && (
        <AdminFormSection title={t("plan.title")}>
          {read && (!budgetId || list) ? (
            <PlanTable
              accounts={read.planAccounts}
              plan={plan ?? planFromLines(savedLines)}
              currency={form?.watch("currency") ?? read.planCurrency}
              lastYear={(year ?? nextYear) - 1}
              onChange={(next) => {
                setPlan(next);
                form?.setValue("lines", planToLines(next, savedLines), {
                  shouldDirty: true,
                });
                form?.setValue("replaceAll", true, { shouldDirty: true });
              }}
            />
          ) : (
            year !== undefined && <LoadingBlock />
          )}
        </AdminFormSection>
      )}
      <AdminFormMore title={t("plan.more")}>
        <SelectFieldWidget fieldName="status" field={children.status} />
        <CurrencySelectFieldWidget
          emptyIsCompanyCurrency
          fieldName="currency"
          field={children.currency}
        />
      </AdminFormMore>
    </AdminForm>
  );
}
