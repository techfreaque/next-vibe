"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { IntFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/int-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function RatioSnapshotWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;

  return (
    <AdminForm
      title={t("snapshot.title")}
      description={t("snapshot.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "snapshot.submit" }}
        />
      }
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={t("snapshot.success")}
            message={t("snapshot.result", {
              saved: data.saved.join(", ") || "-",
              kept: data.kept.join(", ") || "-",
            })}
          />
        ) : undefined
      }
    >
      <AdminFormSection title={t("snapshot.titleShort")} columns={2}>
        <SelectFieldWidget fieldName="periodKind" field={c.periodKind} />
        <IntFieldWidget fieldName="periods" field={c.periods} />
        <BooleanFieldWidget fieldName="overwrite" field={c.overwrite} />
      </AdminFormSection>
    </AdminForm>
  );
}
