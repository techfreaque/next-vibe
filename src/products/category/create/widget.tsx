"use client";

import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef } from "react";

import type definition from "./definition";

export function ProductCategoryCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const result = useWidgetValue<typeof definition.POST>()?.result;
  const t = useWidgetTranslation<typeof definition.POST>();
  const companyId =
    useWidgetForm<typeof definition.POST>().watch("details.companyId");
  const { replace, pop } = useWidgetNavigation();
  const onPick = usePickerCallback<{ id: string; name: string }>();
  const handedBack = useRef(false);
  useEffect(() => {
    if (result && onPick && !handedBack.current) {
      handedBack.current = true;
      onPick({ id: result.id, name: result.name });
      pop();
    }
  }, [onPick, pop, result]);
  const details = field.children.details.children;
  const openCategory = (categoryId: string): void => {
    void import("../[categoryId]/get/definition").then(({ default: record }) =>
      replace(record.GET, { urlPathParams: { categoryId } }),
    );
  };
  useOpenSaved(result?.id, openCategory);
  return (
    <AdminForm
      title={t("post.title")}
      description={t("post.description")}
      saved={result !== undefined}
      result={
        result && (
          <ResultBanner
            variant="success"
            title={t("post.success.title")}
            message={result.name}
          />
        )
      }
      primaryAction={<SubmitButtonWidget<typeof definition.POST> field={{}} />}
    >
      <EntityPickerFieldWidget
        fieldName="details.companyId"
        field={withValue(details.companyId, undefined, null)}
      />
      <TextFieldWidget
        fieldName="details.name"
        field={withValue(details.name, undefined, null)}
      />
      <Div className="grid grid-cols-1 gap-4 @md:grid-cols-2">
        <EntityPickerFieldWidget
          fieldName="details.parentId"
          field={details.parentId}
          listData={companyId ? { filters: { companyId } } : undefined}
        />
        <NumberFieldWidget
          fieldName="details.sortOrder"
          field={withValue(details.sortOrder, undefined, null)}
        />
      </Div>
    </AdminForm>
  );
}
