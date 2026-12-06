"use client";

import {
  useWidgetForm,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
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

export function AssetRetireWidget({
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
    detail?.canManage && detail.status === AssetStatus.COMMISSIONED,
  );
  return (
    <AssetActionForm
      title="retire.title"
      description="retire.description"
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
          <TextFieldWidget fieldName="retiredOn" field={children.retiredOn} />
          <TextareaFieldWidget
            fieldName="retirementReason"
            field={children.retirementReason}
          />
          <SubmitButtonWidget<typeof definitions.POST>
            field={{ text: "retire.title", className: "self-start" }}
          />
        </>
      )}
    </AssetActionForm>
  );
}
