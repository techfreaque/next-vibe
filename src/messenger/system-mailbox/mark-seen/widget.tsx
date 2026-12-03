"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextArrayFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-array-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type React from "react";

import type definition from "./definition";

export default function MarkSeenWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): React.JSX.Element {
  const { children } = field;
  const t = useWidgetTranslation<typeof definition.POST>();
  const result = useWidgetValue<typeof definition.POST>();
  const responseOnly = useWidgetResponseOnly();

  return (
    <WidgetShell className="gap-4">
      {!responseOnly && (
        <>
          <WidgetHeader
            title={t("ops.markSeen.title")}
            backButton={<NavigateButtonWidget field={children.backButton} />}
          />
          <Div className="flex flex-col gap-3">
            <NumberFieldWidget
              fieldName="uidValidity"
              field={children.uidValidity}
            />
            <TextArrayFieldWidget
              fieldName="messageUids"
              field={children.messageUids}
            />
            <FormAlertWidget field={{}} />
            <SubmitButtonWidget<typeof definition.POST>
              field={{
                text: "ops.markSeen.submit",
                loadingText: "ops.markSeen.submitting",
                icon: "check",
                variant: "primary",
              }}
            />
          </Div>
        </>
      )}
      {result?.markedUids && (
        <SectionGroup title={t("ops.markSeen.done")}>
          <DetailGrid columns={2}>
            <DetailField
              label={t("ops.markSeen.marked")}
              value={result.markedUids.join(", ") || t("ops.markSeen.none")}
            />
            <DetailField
              label={t("ops.markSeen.missing")}
              value={result.missingUids.join(", ") || t("ops.markSeen.none")}
            />
          </DetailGrid>
        </SectionGroup>
      )}
    </WidgetShell>
  );
}
