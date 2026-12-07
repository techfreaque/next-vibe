"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { ValuationNotice } from "../../stock/valuation-notice";
import type definitions from "./definition";

export function InventoryLotReceiveWidget({
  field: { children },
}: {
  field: typeof definitions.POST.fields;
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definitions.POST>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showActions = interactive && !responseOnly;

  const openList = (): void => {
    void (async (): Promise<void> => {
      const { default: listDef } = await import("../list/definition");
      navigation.push(listDef.GET, {
        data: data ? { companyId: data.companyId } : undefined,
      });
    })();
  };

  const receiveAnother = (): void => {
    void (async (): Promise<void> => {
      const { default: receiveDef } = await import("./definition");
      navigation.push(receiveDef.POST, {
        data: data
          ? {
              warehouseId: data.warehouseIdOut,
              productId: data.productIdOut,
            }
          : undefined,
      });
    })();
  };

  if (data?.id) {
    return (
      <WidgetShell layout="page">
        <WidgetHeader
          size="page"
          title={t("receive.title")}
          subtitle={t("receive.description")}
          actions={
            showActions ? (
              <Div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={openList}
                >
                  {t("receive.backToList")}
                </Button>
                <Button type="button" size="sm" onClick={receiveAnother}>
                  {t("receive.receiveAnother")}
                </Button>
              </Div>
            ) : undefined
          }
        />
        <ResultBanner
          variant="success"
          title={t("receive.success")}
          message={t("receive.receivedNotice", {
            lotNumber: data.lotNumberOut,
            quantity: String(data.initialQty),
            warehouseName: data.warehouseName,
          })}
        />
        <ValuationNotice valuation={data.valuation} />
        <DetailGrid>
          <DetailField
            label={t("fields.lotNumber")}
            value={data.lotNumberOut}
            mono
          />
          <DetailField
            label={t("fields.trackingType")}
            value={t(`trackingType.${data.trackingTypeOut}`)}
          />
          <DetailField
            label={t("fields.serialNumber")}
            value={data.serialNumberOut ?? "-"}
            mono
          />
          <DetailField
            label={t("fields.initialQty")}
            value={String(data.initialQty)}
          />
          <DetailField
            label={t("fields.unitCost")}
            value={formatMoney(
              data.unitCostCentsOut / 100,
              data.currencyOut,
              locale,
            )}
          />
          <DetailField
            label={t("fields.quantityOnHand")}
            value={String(data.quantityOnHand)}
          />
        </DetailGrid>
      </WidgetShell>
    );
  }

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("receive.title")}
        subtitle={t("receive.description")}
        backButton={
          showActions && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("list.back")}
            </Button>
          ) : undefined
        }
      />

      <FormAlertWidget field={{}} />

      {showActions && (
        <Div className="flex flex-col gap-5">
          <SectionGroup title={t("receive.sectionTitle")}>
            <Div className="grid gap-4 @md:grid-cols-2">
              <EntityPickerFieldWidget
                fieldName="warehouseId"
                field={children.warehouseId}
              />
              <EntityPickerFieldWidget
                fieldName="productId"
                field={children.productId}
              />
              <EntityPickerFieldWidget
                fieldName="binId"
                field={children.binId}
              />
              <SelectFieldWidget
                fieldName="trackingType"
                field={children.trackingType}
              />
              <TextFieldWidget
                fieldName="lotNumber"
                field={withValue(children.lotNumber, undefined, null)}
              />
              <TextFieldWidget
                fieldName="serialNumber"
                field={withValue(children.serialNumber, undefined, null)}
              />
              <NumberFieldWidget
                fieldName="quantity"
                field={withValue(children.quantity, undefined, null)}
              />
              <NumberFieldWidget
                fieldName="unitCostCents"
                field={withValue(children.unitCostCents, undefined, null)}
              />
              <TextFieldWidget
                fieldName="expiresAt"
                field={withValue(children.expiresAt, undefined, null)}
              />
              <TextFieldWidget
                fieldName="sourceReference"
                field={withValue(children.sourceReference, undefined, null)}
              />
            </Div>
            <TextareaFieldWidget fieldName="notes" field={children.notes} />
            <EntityPickerFieldWidget
              fieldName="counterAccountId"
              field={withValue(children.counterAccountId, undefined, null)}
            />
          </SectionGroup>

          <Div className="flex justify-end">
            <SubmitButtonWidget<typeof definitions.POST>
              field={{ text: "receive.submitAction" as const }}
            />
          </Div>
        </Div>
      )}
    </WidgetShell>
  );
}
