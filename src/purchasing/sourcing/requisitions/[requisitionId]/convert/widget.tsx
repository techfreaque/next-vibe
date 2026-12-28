"use client";

import { Button } from "next-vibe/ui/components/button";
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
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { ConvertTarget } from "../../../enum";
import { useVendorName } from "../../../use-vendor-name";
import { useRequisitionLine } from "../../use-requisition-line";
import type definition from "./definition";

export function RequisitionConvertWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const { push } = useWidgetNavigation();
  const c = field.children;
  const target = form?.watch("target");
  const vendorId = form?.watch("vendorId");
  const vendorName = useVendorName(vendorId);
  const about = useRequisitionLine(form?.watch("requisitionId"));

  const openResult = (): void => {
    if (!data) {
      return;
    }
    void (async (): Promise<void> => {
      if (data.targetOut === ConvertTarget.ORDER) {
        const def = await import("@/purchasing/order/[poId]/get/definition");
        push(def.default.GET, { urlPathParams: { poId: data.documentId } });
        return;
      }
      const def = await import("../../../rfqs/[rfqId]/definition");
      push(def.default.GET, { urlPathParams: { rfqId: data.documentId } });
    })();
  };

  return (
    <AdminForm
      title={t("requisitions.convert.title")}
      description={about ?? t("requisitions.convert.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{
            text:
              target === ConvertTarget.ORDER
                ? "requisitions.detail.toOrder"
                : target === ConvertTarget.RFQ
                  ? "requisitions.detail.toRfq"
                  : "requisitions.convert.submit",
          }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={`${t("requisitions.convert.success")}: ${data.documentNumber}`}
            message={
              data.targetOut === ConvertTarget.ORDER
                ? t("requisitions.convert.orderNext")
                : t("requisitions.convert.rfqNext")
            }
          >
            <Button size="sm" variant="outline" onClick={openResult}>
              {t("requisitions.list.open")}
            </Button>
          </ResultBanner>
        ) : undefined
      }
    >
      <AdminFormSection title={t("requisitions.convert.titleShort")}>
        <SelectFieldWidget fieldName="target" field={c.target} />
        <EntityPickerFieldWidget
          fieldName="vendorId"
          showPrefilled
          selectedLabel={vendorName}
          field={c.vendorId}
          listData={{ companyId: form?.watch("companyId") }}
        />
        {target === ConvertTarget.RFQ ? (
          <TextFieldWidget fieldName="responseDue" field={c.responseDue} />
        ) : null}
      </AdminFormSection>
    </AdminForm>
  );
}
