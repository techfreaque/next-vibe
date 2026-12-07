"use client";

import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetIsInteractive,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { PreviewView } from "../widget-parts";
import type definition from "./definition";

/** Standalone check (CLI, MCP, AI). The app page uses the opening-balance widget. */
export default function OpeningPreviewWidget({
  field: { children },
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const preview = useWidgetValue<typeof definition.POST>()?.preview;
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("previewTitle")}
        subtitle={t("previewDescription")}
      />
      <FormAlertWidget field={{}} />
      {interactive && !responseOnly && (
        <>
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={children.companyId}
          />
          <DateFieldWidget fieldName="goLiveDate" field={children.goLiveDate} />
          <TextareaFieldWidget
            fieldName="trialBalance"
            field={children.trialBalance}
          />
          <TextareaFieldWidget
            fieldName="openItems"
            field={children.openItems}
          />
          <BooleanFieldWidget
            fieldName="acceptDifference"
            field={children.acceptDifference}
          />
          <TextFieldWidget
            fieldName="differenceReason"
            field={children.differenceReason}
          />
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "check" }}
          />
        </>
      )}
      {preview && <PreviewView preview={preview} />}
    </WidgetShell>
  );
}
