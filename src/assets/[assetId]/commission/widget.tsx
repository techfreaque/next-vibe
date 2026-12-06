"use client";

import { Div } from "next-vibe/ui/components/div";
import {
  useWidgetForm,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import {
  AssetActionAvailability,
  AssetActionForm,
  AssetRecordPickers,
  useAssetActionDetail,
  useAssetActionRevision,
} from "../../action-form";
import { AssetStatus } from "../../enum";
import type definitions from "./definition";

export function AssetCommissionWidget({
  field: { children },
}: {
  field: typeof definitions.POST.fields;
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.POST>();
  const form = useWidgetForm<typeof definitions.POST>();
  const companyId = form.watch("companyId");
  const assetId = form.watch("assetId");
  const revision = form.watch("revision");
  const { detail, error } = useAssetActionDetail(companyId, assetId);
  useAssetActionRevision(detail, revision, (value) =>
    form.setValue("revision", value),
  );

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
              field={children.usefulLifeMonths}
            />
            <TextFieldWidget
              fieldName="residualValue"
              field={children.residualValue}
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
