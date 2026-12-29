"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { groupedIban } from "../shared/mandate-words";
import type definition from "./definition";

export function DirectDebitSettingsWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;

  return (
    <AdminForm
      title={t("settings.title")}
      description={t("settings.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "settings.submit" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <ResultBanner
            variant={data.creditorIban ? "success" : "warning"}
            title={`${t("settings.success")}: ${data.creditorIdOut}`}
            message={
              data.creditorIban
                ? t("settings.ibanFrom", {
                    iban: groupedIban(data.creditorIban),
                  })
                : t("settings.noIban")
            }
          />
        ) : undefined
      }
    >
      <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
      <TextFieldWidget fieldName="creditorId" field={c.creditorId} />
    </AdminForm>
  );
}
