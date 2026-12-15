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

import { DispatchStats } from "../widget-parts";
import type definitions from "./definition";

export default function VerifyAddressWidget({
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
          <WidgetHeader title={t("verify.title")} />
          <TextFieldWidget fieldName="address" field={children.address} />
          <BooleanFieldWidget fieldName="live" field={children.live} />
          <FormAlertWidget field={{}} />
          <SubmitButtonWidget<typeof definitions.POST>
            field={{ text: "run", icon: "search", variant: "primary" }}
          />
        </>
      )}
      {result?.status && result.reason && (
        <DispatchStats
          rows={[
            [t("fields.status"), t(result.status)],
            [t("fields.reason"), t(result.reason)],
          ]}
        />
      )}
    </WidgetShell>
  );
}
