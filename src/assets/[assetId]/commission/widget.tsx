"use client";

import { Div } from "next-vibe/ui/components/div";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

import {
  AssetActionAvailability,
  AssetActionForm,
  AssetRecordPickers,
  useAssetActionDetail,
  useAssetActionRevision,
} from "../../action-form";
import { AssetAmountField } from "../../amount-field";
import { AssetStatus } from "../../enum";
import type definitions from "./definition";

export function AssetCommissionWidget({
  field: { children },
}: {
  field: typeof definitions.POST.fields;
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.POST>();
  const form = useWidgetForm<typeof definitions.POST>();
  const t = useWidgetTranslation<typeof definitions.POST>();
  const companyId = form.watch("companyId");
  const assetId = form.watch("assetId");
  const revision = form.watch("revision");
  const { detail, error } = useAssetActionDetail(companyId, assetId);
  useAssetActionRevision(detail, revision, (value) =>
    form.setValue("revision", value),
  );

  // Most assets start on the day they are entered and end at zero.
  useEffect(() => {
    if (!detail) {
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const start = today < detail.acquiredOn ? detail.acquiredOn : today;
    for (const name of ["commissionedOn", "depreciationStartOn"] as const) {
      if (!form.getValues(name)) {
        form.setValue(name, start, { shouldDirty: false });
      }
    }
    if (!form.getValues("residualValue")) {
      form.setValue("residualValue", "0", { shouldDirty: false });
    }
  }, [detail, form]);

  const stale = Boolean(detail && revision && detail.revision !== revision);
  const allowed = Boolean(
    detail?.canManage && detail.status === AssetStatus.ACQUIRED,
  );
  return (
    <AssetActionForm
      title="commission.title"
      description="commission.description"
      companyId={companyId}
      savedId={data?.id}
    >
      <AssetRecordPickers companyId={companyId} />
      <AssetActionAvailability
        assetId={assetId}
        error={error}
        stale={stale}
        unavailable={Boolean(detail && !allowed)}
        loading={!detail}
      />
      {allowed && !stale && revision && (
        <>
          <Div className="grid gap-4 @sm:grid-cols-2">
            <TextFieldWidget
              fieldName="commissionedOn"
              field={children.commissionedOn}
            />
            <TextFieldWidget
              fieldName="depreciationStartOn"
              field={children.depreciationStartOn}
            />
            <NumberFieldWidget
              fieldName="usefulLifeMonths"
              presentation="quantity"
              field={children.usefulLifeMonths}
            />
            <AssetAmountField
              label={t("fields.residualValue")}
              value={form.watch("residualValue")}
              currency={detail?.currency}
              invalid={Boolean(form.formState.errors.residualValue)}
              onChange={(value) =>
                form.setValue("residualValue", value, { shouldDirty: true })
              }
            />
          </Div>
          <SubmitButtonWidget<typeof definitions.POST>
            field={{ text: "commission.title", className: "self-start" }}
          />
        </>
      )}
    </AssetActionForm>
  );
}
