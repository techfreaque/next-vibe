"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function RfqAwardWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const { push } = useWidgetNavigation();
  const c = field.children;

  const openOrder = (poId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("@/purchasing/order/[poId]/get/definition");
      push(def.default.GET, { urlPathParams: { poId } });
    })();
  };

  return (
    <AdminForm
      title={t("rfqs.award.title")}
      description={t("rfqs.award.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "rfqs.award.submit" }}
        />
      }
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={`${t("rfqs.award.success")}: ${data.vendorName}, ${data.purchaseOrderNumber}`}
            message={`${formatMoney(data.total, data.currencyOut, intlLocale)}. ${t("rfqs.award.next", { count: data.pricesSaved })}`}
          >
            <Button
              size="sm"
              variant="outline"
              onClick={(): void => openOrder(data.purchaseOrderId)}
            >
              {t("requisitions.detail.openOrder")}
            </Button>
          </ResultBanner>
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("rfqs.award.titleShort")}>
        <BooleanFieldWidget fieldName="savePrices" field={c.savePrices} />
        <TextareaFieldWidget fieldName="note" field={c.note} />
      </AdminFormSection>
    </AdminForm>
  );
}
