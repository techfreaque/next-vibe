"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function AssetCountApproveWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  return (
    <AdminForm
      title={t("counts.approve.title")}
      description={t("counts.approve.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "counts.approve.submit" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <>
            <ResultBanner
              variant="success"
              title={t("counts.approve.success")}
              message={t("counts.approve.moved", { count: data.movedApplied })}
            />
            {data.movedSkipped > 0 ? (
              <ResultBanner
                variant="info"
                title={t("counts.approve.skipped", {
                  count: data.movedSkipped,
                })}
              />
            ) : null}
            {data.missingAssets.length > 0 ? (
              <ResultBanner
                variant="warning"
                title={t("counts.detail.missingHint")}
                message={data.missingAssets
                  .map((asset) => `${asset.inventoryNumber} ${asset.name}`)
                  .join(", ")}
              />
            ) : null}
          </>
        ) : undefined
      }
    >
      <AdminFormSection title={t("counts.approve.titleShort")}>
        <TextareaFieldWidget fieldName="approvalNote" field={c.approvalNote} />
      </AdminFormSection>
    </AdminForm>
  );
}
