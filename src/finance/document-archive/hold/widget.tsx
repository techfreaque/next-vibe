"use client";

import { Button } from "next-vibe/ui/components/button";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { ArchiveBackButton } from "../widget-parts";
import type definition from "./definition";

export function ArchiveHoldWidget({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const [active, companyId, billId, id] = form.watch([
    "active",
    "companyId",
    "billId",
    "id",
  ]);
  const navigation = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const data = useWidgetValue<typeof definition.POST>();
  const action = active ? "actions.place" : "actions.release";
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t(action)}
        subtitle={t("hold.description")}
        backButton={<ArchiveBackButton />}
      />
      <FormAlertWidget field={{}} />
      {data?.sequence && (
        <>
          <P>{t("actions.saved")}</P>
          {interactive && (
            <Button
              type="button"
              onClick={() => {
                void import("../original/definition").then(
                  ({ default: endpoint }) =>
                    navigation.push(endpoint.POST, {
                      data: { companyId, billId, id },
                    }),
                );
              }}
            >
              {t("original.title")}
            </Button>
          )}
        </>
      )}
      {interactive && !data?.sequence && (
        <>
          <TextareaFieldWidget
            fieldName="reason"
            field={field.children.reason}
          />
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: action }}
          />
        </>
      )}
    </WidgetShell>
  );
}
