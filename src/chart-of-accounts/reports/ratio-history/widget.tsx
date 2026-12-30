"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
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
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";
export function RatioHistoryWidget({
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

  const openSnapshot = (): void => {
    void (async (): Promise<void> => {
      const def = await import("./snapshot/definition");
      push(def.default.POST, {
        data: {
          companyId,
          periodKind: form?.watch("periodKind"),
          periods: form?.watch("periods"),
        },
      });
    })();
  };

  return (
    <AdminForm
      width="wide"
      title={t("history.title")}
      description={t("history.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "history.show" }}
        />
      }
      secondaryActions={
        data?.canManage ? (
          <Button size="sm" variant="outline" onClick={openSnapshot}>
            {t("history.saveSnapshot")}
          </Button>
        ) : undefined
      }
      result={
        data ? (
          <Div className="flex flex-col gap-4">
            {data.view && <SenseDashboardWidget inline />}
            <ResultBanner
              variant="info"
              title={t("history.formulaTitle", {
                version: data.formulaVersion,
              })}
              message={t("history.disclaimer")}
            />
          </Div>
        ) : undefined
      }
    >
      <AdminFormSection title={t("history.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <SelectFieldWidget fieldName="periodKind" field={c.periodKind} />
        <IntFieldWidget fieldName="periods" field={c.periods} />
      </AdminFormSection>
    </AdminForm>
  );
}
