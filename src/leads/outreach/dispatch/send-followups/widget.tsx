"use client";

import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { WaveSummary } from "../widget-parts";
import type definitions from "./definition";

export default function SendFollowupsWidget({
  field,
}: {
  field: (typeof definitions.POST)["fields"];
}): JSX.Element {
  const { children } = field;
  const t = useWidgetTranslation<typeof definitions.POST>();
  const result = useWidgetValue<typeof definitions.POST>();
  const responseOnly = useWidgetResponseOnly();
  return (
    <WidgetShell className="gap-3">
      {!responseOnly && (
        <>
          <WidgetHeader title={t("followup.title")} />
          <TextFieldWidget fieldName="source" field={children.source} />
          <TextFieldWidget fieldName="skip" field={children.skip} />
          <BooleanFieldWidget
            fieldName="scheduled"
            field={children.scheduled}
          />
          <BooleanFieldWidget
            fieldName="strictWindow"
            field={children.strictWindow}
          />
          <TextFieldWidget fieldName="stopFile" field={children.stopFile} />
          <TextFieldWidget
            fieldName="overdueFirstTouch"
            field={children.overdueFirstTouch}
          />
          <TextFieldWidget
            fieldName="verificationCache"
            field={children.verificationCache}
          />
          <BooleanFieldWidget fieldName="execute" field={children.execute} />
          <FormAlertWidget field={{}} />
          <SubmitButtonWidget<typeof definitions.POST>
            field={{ text: "run", icon: "send", variant: "primary" }}
          />
        </>
      )}
      {result?.result && <WaveSummary result={result} t={t} />}
    </WidgetShell>
  );
}
