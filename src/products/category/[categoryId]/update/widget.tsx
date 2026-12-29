"use client";

import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef } from "react";

import record from "../get/definition";
import type definition from "./definition";

export function CategoryUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { getValues, setValue, watch } =
    useWidgetForm<typeof definition.PATCH>();
  const categoryId = watch("categoryId");
  const options = useMemo(
    () => ({
      read: {
        urlPathParams: { categoryId },
        queryOptions: { enabled: !!categoryId },
      },
    }),
    [categoryId],
  );
  const category = useEndpoint(record, options, logger, user).read?.data;
  const c = field.children;

  // The form opens with the saved values; what a caller already chose stays.
  const filledFor = useRef<string | null>(null);
  useEffect(() => {
    if (!category || filledFor.current === categoryId) {
      return;
    }
    filledFor.current = categoryId;
    const { name, parentId, sortOrder, isActive } = getValues();
    const quiet = { shouldDirty: false };
    setValue("name", name ?? category.name, quiet);
    setValue(
      "parentId",
      parentId === undefined ? category.parentId : parentId,
      quiet,
    );
    setValue("sortOrder", sortOrder ?? category.sortOrder, quiet);
    setValue("isActive", isActive ?? category.isActive, quiet);
  }, [category, categoryId, getValues, setValue]);
  return (
    <AdminForm
      title={t("patch.title")}
      about={category?.name}
      description={t("patch.description")}
      saved={data !== undefined}
      result={
        data && (
          <ResultBanner
            variant="success"
            title={t("patch.saved")}
            message={data.updatedName}
          />
        )
      }
      primaryAction={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "patch.save" }}
        />
      }
    >
      <TextFieldWidget
        fieldName="name"
        field={withValue(c.name, undefined, null)}
      />
      <Div className="grid grid-cols-1 gap-4 @md:grid-cols-2">
        <EntityPickerFieldWidget
          fieldName="parentId"
          field={c.parentId}
          listData={
            category?.companyId
              ? { filters: { companyId: category.companyId } }
              : undefined
          }
          selectedLabel={category?.parentName ?? undefined}
          showPrefilled
        />
        <NumberFieldWidget
          fieldName="sortOrder"
          field={withValue(c.sortOrder, undefined, null)}
        />
      </Div>
      <BooleanFieldWidget
        fieldName="isActive"
        field={withValue(c.isActive, undefined, null)}
      />
    </AdminForm>
  );
}
