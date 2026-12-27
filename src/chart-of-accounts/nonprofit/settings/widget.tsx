"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  useWidgetForm,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

export function NonprofitSettingsWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  const companyId = form.watch("companyId");
  const sphere = form.watch("sphere");
  const dimensionId = form.watch("dimensionId");

  return (
    <AdminForm
      title={t("settings.title")}
      description={t("settings.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "settings.submit" }}
        />
      }
      result={
        data ? (
          <>
            <ResultBanner variant="success" title={t("settings.success")} />
            <DetailGrid columns={2}>
              <DetailField label={t("fields.country")} value={data.country} />
              <DetailField
                label={t("fields.isNonprofit")}
                value={data.isNonprofitResponse ? t("yes") : t("no")}
              />
              <DetailField
                label={t("fields.legalBasis")}
                value={
                  data.legalBasis.length
                    ? data.legalBasis.join("; ")
                    : t("statements.genericProfile")
                }
              />
            </DetailGrid>
            <RecordTable
              label={t("fields.sphereDimensions")}
              compact={
                <DetailGrid columns={1}>
                  {data.sphereDimensions.map((row) => (
                    <DetailField
                      key={row.sphere}
                      label={t(row.sphere)}
                      value={
                        row.dimensionName ??
                        (row.isDefault ? t("settings.untagged") : "-")
                      }
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "sphere", label: t("fields.sphere") },
                { id: "dimension", label: t("fields.dimensionId") },
                { id: "taxable", label: t("fields.taxable") },
              ]}
              rows={data.sphereDimensions.map((row) => ({
                id: row.sphere,
                cells: {
                  sphere: t(row.sphere),
                  dimension:
                    row.dimensionName ??
                    (row.isDefault ? t("settings.untagged") : "-"),
                  taxable: row.taxable ? t("yes") : t("no"),
                },
              }))}
            />
          </>
        ) : undefined
      }
    >
      <AdminFormSection title={t("settings.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
        <BooleanFieldWidget fieldName="isNonprofit" field={c.isNonprofit} />
        <SelectFieldWidget fieldName="sphere" field={c.sphere} />
        {companyId && sphere && (
          <Div className="flex flex-col gap-2">
            <EntityPickerFieldWidget
              fieldName="dimensionId"
              field={c.dimensionId}
              listData={{ companyId }}
            />
            {dimensionId && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="self-start"
                onClick={() =>
                  form.setValue("dimensionId", undefined, { shouldDirty: true })
                }
              >
                {t("fields.dimensionClear")}
              </Button>
            )}
          </Div>
        )}
      </AdminFormSection>
      <ResultBanner variant="info" title={t("settings.howItWorks")} />
    </AdminForm>
  );
}
