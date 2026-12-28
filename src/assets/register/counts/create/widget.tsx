"use client";

import { Button } from "next-vibe/ui/components/button";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function AssetCountCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const { push } = useWidgetNavigation();
  const c = field.children;

  const openCount = (countId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[countId]/definition");
      push(def.default.GET, { urlPathParams: { countId } });
    })();
  };

  return (
    <AdminForm
      title={t("counts.create.title")}
      description={t("counts.create.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "counts.create.submit" }}
        />
      }
      saved={data !== undefined}
      result={
        data ? (
          <ResultBanner
            variant="success"
            title={`${t("counts.create.success")}: ${data.countNumber}`}
            message={`${t("fields.lines")}: ${data.lineCount}`}
          >
            <Button
              size="sm"
              variant="outline"
              onClick={(): void => openCount(data.countId)}
            >
              {t("counts.list.open")}
            </Button>
          </ResultBanner>
        ) : undefined
      }
    >
      <AdminFormSection title={t("counts.create.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <TextFieldWidget fieldName="countDate" field={c.countDate} />
        <TextFieldWidget fieldName="scopeLocation" field={c.scopeLocation} />
        <EntityPickerFieldWidget
          fieldName="scopeDepartmentId"
          field={c.scopeDepartmentId}
        />
        <TextareaFieldWidget fieldName="notes" field={c.notes} />
      </AdminFormSection>
    </AdminForm>
  );
}
