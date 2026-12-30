"use client";

import { Div } from "next-vibe/ui/components/div";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { isoDayFromPickerDate } from "next-vibe/unified-ui/widgets/form-fields/text-field/iso-date";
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
import { AssetYearEndValue } from "../book-schedule";
import type definitions from "./definition";

export function AssetCommissionWidget({
  field: { children },
}: {
  field: typeof definitions.POST.fields;
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.POST>();
  const form = useWidgetForm<typeof definitions.POST>();
  const t = useWidgetTranslation<typeof definitions.POST>();
  const locale = useWidgetLocale();
  const commissionedOn = form.watch("commissionedOn");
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
    const today = isoDayFromPickerDate(new Date()) ?? detail.acquiredOn;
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
      receipt={{
        title: t("workflow.planSaved"),
        message: t("workflow.planNext"),
        summary: detail ? <AssetYearEndValue asset={detail} /> : undefined,
      }}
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
          <NumberFieldWidget
            fieldName="usefulLifeMonths"
            presentation="quantity"
            field={{
              ...children.usefulLifeMonths,
              description: "workflow.durationHelp",
            }}
          />
          <SectionGroup
            title={t("workflow.options")}
            subtitle={
              commissionedOn
                ? t("workflow.useFrom", {
                    date: formatDocDate(commissionedOn, locale),
                  })
                : undefined
            }
            collapsible={
              !form.formState.errors.commissionedOn &&
              !form.formState.errors.depreciationStartOn &&
              !form.formState.errors.residualValue
            }
            defaultOpen={false}
          >
            <Div className="grid gap-4 @sm:grid-cols-2">
              <TextFieldWidget
                fieldName="commissionedOn"
                field={children.commissionedOn}
              />
              <TextFieldWidget
                fieldName="depreciationStartOn"
                field={children.depreciationStartOn}
              />
              <AssetAmountField
                label={t("fields.residualValue")}
                value={form.watch("residualValue")}
                currency={detail?.currency}
                invalid={Boolean(form.formState.errors.residualValue)}
                errorMessage={t("feedback.residual")}
                onChange={(value) =>
                  form.setValue("residualValue", value, {
                    shouldDirty: true,
                    shouldValidate: form.formState.isSubmitted,
                  })
                }
              />
            </Div>
          </SectionGroup>
          <SubmitButtonWidget<typeof definitions.POST>
            field={{ text: "workflow.showValue", className: "self-start" }}
          />
        </>
      )}
    </AssetActionForm>
  );
}
