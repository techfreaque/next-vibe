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

import { ReceiptView } from "../widget-parts";
import type definition from "./definition";

/** Standalone posting (CLI, MCP, AI). The app page uses the opening-balance widget. */
export default function OpeningApplyWidget({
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
        title={t("applyTitle")}
        subtitle={t("applyDescription")}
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
          <BooleanFieldWidget
            fieldName="confirmed"
            field={children.confirmed}
          />
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "confirm" }}
          />
        </>
      )}
      {receipt && <ReceiptView receipt={receipt} />}
    </WidgetShell>
  );
}
