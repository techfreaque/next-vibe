"use client";

import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { ArchiveEvidence } from "../[id]/shared/evidence";
import { ArchiveBackButton } from "../widget-parts";
import definition from "./definition";

export function ArchiveOriginalWidget({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const row = data?.original;
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={row?.filename ?? t("original.title")}
        subtitle={row?.billNumber ?? t("original.description")}
        backButton={<ArchiveBackButton />}
      />
      <FormAlertWidget field={{}} />
      {interactive && !row && (
        <>
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={field.children.companyId}
          />
          <EntityPickerFieldWidget
            fieldName="billId"
            field={field.children.billId}
          />
          <TextFieldWidget fieldName="id" field={field.children.id} />
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "original.title" }}
          />
        </>
      )}
      {row && data && (
        <>
          <ArchiveEvidence
            data={data}
            onNext={(before) =>
              navigation.replace(definition.POST, {
                data: {
                  id: row.id,
                  companyId: row.companyId,
                  billId: row.recordId,
                  before,
                },
              })
            }
          />
        </>
      )}
    </WidgetShell>
  );
}
