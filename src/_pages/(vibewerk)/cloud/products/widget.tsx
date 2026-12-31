"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { prices } from "../../offer";
import { CloudPaymentMethod } from "../enum";
import { CloudBackButton, useCloudTranslation } from "../shared/widget-parts";
import type definition from "./definition";

export function CloudProductsWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useCloudTranslation();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.POST>();
  const onlineReady = data?.methods.some(
    (method) => method !== CloudPaymentMethod.TRANSFER,
  );
  return (
    <AdminForm
      title={t("products.title")}
      description={t("products.description")}
      backButton={<CloudBackButton />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "products.submit" }}
        />
      }
      result={
        data && (
          <ResultBanner
            variant="success"
            title={t("products.done")}
            message={onlineReady ? undefined : t("products.noOnline")}
          />
        )
      }
    >
      <DetailGrid columns={2}>
        <DetailField
          label={t("response.setup")}
          value={formatMoney(prices.setup, prices.currency, locale)}
        />
        <DetailField
          label={t("response.monthly")}
          value={formatMoney(prices.ourServerMonthly, prices.currency, locale)}
        />
      </DetailGrid>
      <EntityPickerFieldWidget
        fieldName="companyId"
        field={field.children.companyId}
      />
    </AdminForm>
  );
}
