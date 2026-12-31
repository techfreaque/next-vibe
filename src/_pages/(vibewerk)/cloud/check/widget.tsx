"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { useWidgetValue } from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CountrySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/country-select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { CloudNameState } from "../enum";
import { CloudOrderSummary } from "../shared/order-summary";
import { CloudBackButton, useCloudTranslation } from "../shared/widget-parts";
import type definition from "./definition";

export function CloudCheckWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const t = useCloudTranslation();
  const data = useWidgetValue<typeof definition.GET>();
  return (
    <AdminForm
      title={t("check.title")}
      description={t("check.description")}
      backButton={<CloudBackButton />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "check.title" }}
        />
      }
      result={
        data && (
          <>
            {data.name && (
              <ResultBanner
                variant={
                  data.name === CloudNameState.FREE ? "success" : "warning"
                }
                title={t(data.name)}
              />
            )}
            {!data.open && (
              <ResultBanner variant="info" title={t("order.closed.title")} />
            )}
            <CloudOrderSummary check={data} />
          </>
        )
      }
    >
      <TextFieldWidget
        fieldName="instanceName"
        field={field.children.instanceName}
      />
      <CountrySelectFieldWidget
        fieldName="country"
        field={field.children.country}
      />
      <TextFieldWidget fieldName="vatNumber" field={field.children.vatNumber} />
    </AdminForm>
  );
}
