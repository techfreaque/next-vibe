"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";

import type definition from "./definition";

export function PayrollMappingWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const { push, pop, canGoBack } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const companyId = form.watch("companyId");

  const openList = (): void => {
    if (canGoBack) {
      pop();
      return;
    }
    void (async (): Promise<void> => {
      const def = await import("./definition");
      push(def.default.GET, {
        data: companyId ? { companyId } : undefined,
      });
    })();
  };

  const backButton = canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => pop()}
      className="self-start gap-1.5 -ml-1"
    >
      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      {t("mapping.widget.back")}
    </Button>
  ) : undefined;

  return (
    <AdminForm
      title={t("mapping.title")}
      description={t("mapping.description")}
      backButton={backButton}
      primaryAction={
        data?.saved || !interactive ? null : (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "mapping.widget.submit" as const }}
          />
        )
      }
    >
      {data?.saved ? (
        <ResultBanner
          variant="success"
          title={t("mapping.success.title")}
          message={t("mapping.widget.savedMessage")}
        >
          {interactive && (
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={openList}
              >
                {t("mapping.widget.backToList")}
              </Button>
            </Div>
          )}
        </ResultBanner>
      ) : (
        <Div className="flex flex-col gap-4">
          <ResultBanner
            variant="info"
            title={t("list.widget.disclaimerTitle")}
            message={t("disclaimer")}
          />
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={field.children.companyId}
          />
          <Div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <AccountFieldWidget
              fieldName="grossWageExpenseAccountId"
              field={field.children.grossWageExpenseAccountId}
              presentation="cost"
              types={["EXPENSE"]}
            />
            <AccountFieldWidget
              fieldName="employerSocialExpenseAccountId"
              field={field.children.employerSocialExpenseAccountId}
              presentation="cost"
              types={["EXPENSE"]}
            />
            <AccountFieldWidget
              fieldName="employerHealthExpenseAccountId"
              field={field.children.employerHealthExpenseAccountId}
              presentation="cost"
              types={["EXPENSE"]}
            />
            <AccountFieldWidget
              fieldName="netWagesPayableAccountId"
              field={field.children.netWagesPayableAccountId}
              presentation="cost"
              types={["LIABILITY"]}
            />
            <AccountFieldWidget
              fieldName="incomeTaxPayableAccountId"
              field={field.children.incomeTaxPayableAccountId}
              presentation="cost"
              types={["LIABILITY"]}
            />
            <AccountFieldWidget
              fieldName="socialFundPayableAccountId"
              field={field.children.socialFundPayableAccountId}
              presentation="cost"
              types={["LIABILITY"]}
            />
            <AccountFieldWidget
              fieldName="healthFundPayableAccountId"
              field={field.children.healthFundPayableAccountId}
              presentation="cost"
              types={["LIABILITY"]}
            />
            <AccountFieldWidget
              fieldName="otherDeductionsPayableAccountId"
              field={field.children.otherDeductionsPayableAccountId}
              presentation="cost"
              types={["LIABILITY"]}
            />
          </Div>
          <P className="text-xs text-muted-foreground">
            {t("mapping.widget.hint")}
          </P>
        </Div>
      )}
    </AdminForm>
  );
}
