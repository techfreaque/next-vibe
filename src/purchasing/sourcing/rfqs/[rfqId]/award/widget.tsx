"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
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
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { RfqVendorStatus } from "../../../enum";
import detailDefinition from "../definition";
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

  const form = useWidgetForm<typeof definition.POST>();
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const rfqId = form?.watch("rfqId");
  const vendorId = form?.watch("vendorId");
  const detail = useApiQuery({
    endpoint: detailDefinition.GET,
    urlPathParams: { rfqId: rfqId ?? "" },
    options: { enabled: interactive && Boolean(rfqId) },
    logger,
    user,
  }).data;
  const quotes = (detail?.vendors ?? []).filter(
    (vendor) => vendor.status === RfqVendorStatus.QUOTED && vendor.quoteTotal,
  );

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
      saved={data !== undefined}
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
      <AdminFormSection title={t("rfqs.award.titleShort")}>
        {quotes.length > 0 ? (
          <Div className="flex flex-col gap-1.5">
            <Label>{t("fields.vendor")}</Label>
            <Div className="flex flex-wrap gap-2">
              {quotes.map((vendor) => (
                <Button
                  key={vendor.vendorId}
                  type="button"
                  size="sm"
                  variant={vendor.vendorId === vendorId ? "default" : "outline"}
                  aria-pressed={vendor.vendorId === vendorId}
                  onClick={(): void =>
                    form?.setValue("vendorId", vendor.vendorId, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                >
                  {`${vendor.vendorName}, ${formatMoney(vendor.quoteTotal ?? "0", detail?.rfq.currency ?? "EUR", intlLocale)}`}
                </Button>
              ))}
            </Div>
          </Div>
        ) : null}
        <BooleanFieldWidget fieldName="savePrices" field={c.savePrices} />
        <TextareaFieldWidget fieldName="note" field={c.note} />
      </AdminFormSection>
    </AdminForm>
  );
}
