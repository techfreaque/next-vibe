"use client";

import { Button } from "next-vibe/ui/components/button";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { PartnerRoleFilter } from "@/contacts/enum";

import { AttachmentRecordType } from "../../../enum";
import type definition from "./definition";

export function LinkCustomerWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const result = useWidgetValue<typeof definition.POST>();
  const interactive = useWidgetIsInteractive();
  const navigation = useWidgetNavigation();
  const companyId = form?.watch("companyId");
  return (
    <WidgetShell layout="compact">
      <FormAlertWidget field={{}} />
      {result ? (
        <>
          <P aria-live="polite">{t("linkCustomer.done", result)}</P>
          {interactive && navigation.canGoBack && (
            <Button onClick={() => navigation.pop()}>
              {t("list.widget.back")}
            </Button>
          )}
        </>
      ) : interactive ? (
        <>
          <EntityPickerFieldWidget
            fieldName="recordId"
            field={{
              ...field.children.recordId,
              label: AttachmentRecordType.CONTACT,
            }}
            listData={
              companyId
                ? { companyId, role: PartnerRoleFilter.CUSTOMER }
                : undefined
            }
          />
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "linkCustomer.title" }}
          />
        </>
      ) : null}
    </WidgetShell>
  );
}
