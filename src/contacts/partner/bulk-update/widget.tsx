"use client";

import { Div } from "next-vibe/ui/components/div";
import { extractAllFields } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  BulkEditNothingChosen,
  BulkEditSummary,
} from "next-vibe/unified-ui/templates/collection/bulk-edit";
import { BulkFieldInput } from "next-vibe/unified-ui/templates/collection/bulk-field";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";
import { PARTNER_BULK_FIELDS } from "./definition";

/**
 * Bulk contact edit outside the contact list: the list's selection opens it
 * with the chosen contacts; CLI and AI pass `ids` directly.
 */
export function PartnerBulkUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const { push } = useWidgetNavigation();
  const ids = useWidgetForm<typeof definition.PATCH>()?.watch("ids");
  const nothingChosen = interactive && !data && !ids?.length;
  const openList = (): void => {
    void import("@/contacts/partner/list/definition").then((list) => {
      push(list.default.GET, {});
      return undefined;
    });
  };
  const editable = extractAllFields(field).filter(([key]) =>
    PARTNER_BULK_FIELDS.some((candidate) => candidate === key),
  );
  return (
    <AdminForm
      title={t("bulkUpdate.title")}
      description={t("bulkUpdate.description")}
      alert={<FormAlertWidget field={{}} />}
      primaryAction={
        nothingChosen ? undefined : (
          <SubmitButtonWidget<typeof definition.PATCH>
            field={{ text: "bulkUpdate.titleShort" }}
          />
        )
      }
      result={
        data ? (
          <BulkEditSummary results={data.results} locale={locale} />
        ) : undefined
      }
    >
      {nothingChosen ? (
        <BulkEditNothingChosen locale={locale} onOpenList={openList} />
      ) : (
        <AdminFormSection title={t("bulkUpdate.titleShort")} columns={2}>
          {editable.map(([key, child]) => (
            <Div key={key} className="min-w-0">
              <BulkFieldInput name={key} field={child} optional />
            </Div>
          ))}
        </AdminFormSection>
      )}
    </AdminForm>
  );
}
