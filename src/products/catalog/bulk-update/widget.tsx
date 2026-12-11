"use client";

import { Div } from "next-vibe/ui/components/div";
import {
  extractAllFields,
  withValueNonStrict,
} from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { LazyWidgetRenderer } from "next-vibe/unified-ui/renderers/web/LazyWidgetRenderer";
import { BulkEditSummary } from "next-vibe/unified-ui/templates/collection/bulk-edit";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";
import { PRODUCT_BULK_FIELDS } from "./definition";

/**
 * Bulk product edit outside the product list: the list's selection opens it
 * with the chosen products; CLI and AI pass `ids` directly.
 */
export function ProductBulkUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const locale = useWidgetLocale();
  const editable = extractAllFields(field).filter(([key]) =>
    PRODUCT_BULK_FIELDS.some((candidate) => candidate === key),
  );
  return (
    <AdminForm
      title={t("title")}
      description={t("description")}
      alert={<FormAlertWidget field={{}} />}
      primaryAction={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "titleShort" }}
        />
      }
      result={
        data ? (
          <BulkEditSummary results={data.results} locale={locale} />
        ) : undefined
      }
    >
      <AdminFormSection title={t("titleShort")} columns={2}>
        {editable.map(([key, child]) => (
          <Div key={key} className="min-w-0">
            <LazyWidgetRenderer
              fieldName={key}
              field={withValueNonStrict(child, undefined, null)}
            />
          </Div>
        ))}
      </AdminFormSection>
    </AdminForm>
  );
}
