"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetIsInteractive,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { ArchiveBackButton } from "@/finance/document-archive/widget-parts";

import type definition from "./definition";

export default function ApplyWidget({
  field: { children },
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const receipt = useWidgetValue<typeof definition.POST>()?.receipt;
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("apply")}
        subtitle={t("applyHelp")}
        backButton={<ArchiveBackButton />}
      />
      <FormAlertWidget field={{}} />
      {receipt && (
        <DetailGrid>
          <DetailField label={t("applied")} value={receipt.supplierNumber} />
          <DetailField label={t("bookNumber")} value={receipt.bookNumber} />
        </DetailGrid>
      )}
      {interactive && !responseOnly && !receipt && (
        <>
          <TextareaFieldWidget fieldName="token" field={children.token} />
          <BooleanFieldWidget
            fieldName="confirmed"
            field={children.confirmed}
          />
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "confirm" }}
          />
        </>
      )}
    </WidgetShell>
  );
}
