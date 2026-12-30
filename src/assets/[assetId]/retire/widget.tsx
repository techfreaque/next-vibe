"use client";

import { Button } from "next-vibe/ui/components/button";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { isoDayFromPickerDate } from "next-vibe/unified-ui/widgets/form-fields/text-field/iso-date";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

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
  const t = useWidgetTranslation<typeof definitions.POST>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const retiredOn = form.watch("retiredOn");
  const reason = form.watch("retirementReason");
  const companyId = form.watch("companyId");
  const assetId = form.watch("assetId");
  const revision = form.watch("revision");
  const { detail, error } = useAssetActionDetail(companyId, assetId);
  useAssetActionRevision(detail, revision, (value) =>
    form.setValue("revision", value),
  );

  useEffect(() => {
    const today = isoDayFromPickerDate(new Date());
    if (today && detail?.commissionedOn && !form.getValues("retiredOn")) {
      form.setValue(
        "retiredOn",
        today < detail.commissionedOn ? detail.commissionedOn : today,
        {
          shouldDirty: false,
        },
      );
    }
  }, [detail, form]);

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
      receipt={{
        title:
          retiredOn && reason
            ? [detail?.name, reason, formatDocDate(retiredOn, locale)]
                .filter(Boolean)
                .join(" · ")
            : t("workflow.endSaved"),
        message: t("workflow.endNext"),
        secondary: reason === t("workflow.sold") && (
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              void import("../../lifecycle/post/definition").then((mod) =>
                navigation.push(mod.default.POST, {
                  data: {
                    companyId,
                    assetId,
                    eventType: "DISPOSAL_SALE",
                    eventDate: retiredOn,
                  },
                }),
              )
            }
          >
            {t("workflow.bookSale")}
          </Button>
        ),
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
