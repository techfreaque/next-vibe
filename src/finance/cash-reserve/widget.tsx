"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function CashReserveWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const c = field.children;
  const companyId = form?.watch("companyId");

  const openPolicy = (): void => {
    if (!data) {
      return;
    }
    void (async (): Promise<void> => {
      const def = await import("./policy/definition");
      push(def.default.POST, {
        data: {
          companyId,
          reserveMonths: data.policy.reserveMonths,
          minimumAmount: Number(data.policy.minimumAmount),
          horizonDays: data.policy.horizonDays,
          outflowBufferPercent: data.policy.outflowBufferPercent,
          receivablesPercent: data.policy.receivablesPercent,
          averageMonths: data.policy.averageMonths,
        },
      });
    })();
  };
  const openPlan = (): void => {
    void (async (): Promise<void> => {
      const def = await import("@/payment/bill/payment-plan/definition");
      push(def.default.GET, { data: { companyId } });
    })();
  };

  return (
    <AdminForm
      width="wide"
      title={t("reserve.title")}
      description={t("reserve.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "reserve.show" }}
        />
      }
      secondaryActions={
        data ? (
          <Div className="flex flex-wrap gap-2">
            {data.canManage ? (
              <Button size="sm" variant="outline" onClick={openPolicy}>
                {t("reserve.editPolicy")}
              </Button>
            ) : null}
            <Button size="sm" variant="ghost" onClick={openPlan}>
              {t("reserve.openPlan")}
            </Button>
          </Div>
        ) : undefined
      }
      result={data?.view ? <SenseDashboardWidget inline /> : undefined}
    >
      <AdminFormSection title={t("reserve.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
      </AdminFormSection>
    </AdminForm>
  );
}
