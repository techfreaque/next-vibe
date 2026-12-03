"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextArrayFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-array-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type React from "react";

import type definition from "./definition";

export default function SuppressionImportWidget({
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
            title={t("ops.suppression.title")}
            backButton={<NavigateButtonWidget field={children.backButton} />}
          />
          <TextArrayFieldWidget
            fieldName="ruleTokens"
            field={children.ruleTokens}
          />
          <FormAlertWidget field={{}} />
          <SubmitButtonWidget<typeof definition.POST>
            field={{
              text: "ops.suppression.submit",
              loadingText: "ops.suppression.importing",
              icon: "shield",
              variant: "primary",
            }}
          />
        </>
      )}
      {result?.accepted !== undefined && result.added !== undefined && (
        <SectionGroup title={t("ops.suppression.done")}>
          <DetailGrid columns={2}>
            <DetailField
              label={t("ops.suppression.accepted")}
              value={String(result.accepted)}
            />
            <DetailField
              label={t("ops.suppression.added")}
              value={String(result.added)}
            />
          </DetailGrid>
        </SectionGroup>
      )}
    </WidgetShell>
  );
}
