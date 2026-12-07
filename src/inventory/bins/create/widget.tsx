"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definitions from "./definition";

export function InventoryBinCreateWidget({
  field: { children },
}: {
  field: typeof definitions.POST.fields;
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definitions.POST>();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showActions = interactive && !responseOnly;

  const openList = (): void => {
    void (async (): Promise<void> => {
      const { default: listDef } = await import("../list/definition");
      navigation.push(listDef.GET, {
        data: data ? { companyId: data.companyId } : undefined,
      });
    })();
  };

  const createAnother = (): void => {
    void (async (): Promise<void> => {
      const { default: createDef } = await import("./definition");
      navigation.push(createDef.POST, {
        data: data ? { warehouseId: data.warehouseIdOut } : undefined,
      });
    })();
  };

  if (data?.id) {
    return (
      <WidgetShell layout="page">
        <WidgetHeader
          size="page"
          title={t("create.title")}
          subtitle={t("create.description")}
          actions={
            showActions ? (
              <Div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={openList}
                >
                  {t("create.backToList")}
                </Button>
                <Button type="button" size="sm" onClick={createAnother}>
                  {t("create.createAnother")}
                </Button>
              </Div>
            ) : undefined
          }
        />
        <ResultBanner
          variant="success"
          title={t("create.success")}
          message={t("create.createdNotice", {
            code: data.codeOut,
            warehouseName: data.warehouseName,
          })}
        />
        <DetailGrid>
          <DetailField label={t("fields.code")} value={data.codeOut} mono />
          <DetailField
            label={t("fields.warehouseName")}
            value={data.warehouseName}
          />
          <DetailField label={t("fields.zone")} value={data.zoneOut ?? "-"} />
          <DetailField label={t("fields.aisle")} value={data.aisleOut ?? "-"} />
          <DetailField label={t("fields.shelf")} value={data.shelfOut ?? "-"} />
        </DetailGrid>
      </WidgetShell>
    );
  }

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("create.title")}
        subtitle={t("create.description")}
        backButton={
          showActions && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("list.back")}
            </Button>
          ) : undefined
        }
      />

      <FormAlertWidget field={{}} />

      {showActions && (
        <Div className="flex flex-col gap-5">
          <SectionGroup title={t("create.sectionTitle")}>
            <Div className="grid gap-4 @md:grid-cols-2">
              <EntityPickerFieldWidget
                fieldName="warehouseId"
                field={children.warehouseId}
              />
              <TextFieldWidget
                fieldName="code"
                field={withValue(children.code, undefined, null)}
              />
              <TextFieldWidget
                fieldName="zone"
                field={withValue(children.zone, undefined, null)}
              />
              <TextFieldWidget
                fieldName="aisle"
                field={withValue(children.aisle, undefined, null)}
              />
              <TextFieldWidget
                fieldName="shelf"
                field={withValue(children.shelf, undefined, null)}
              />
              <BooleanFieldWidget
                fieldName="isActive"
                field={withValue(children.isActive, undefined, null)}
              />
            </Div>
          </SectionGroup>

          <Div className="flex justify-end">
            <SubmitButtonWidget<typeof definitions.POST>
              field={{
                text: "create.submitAction" as const,
              }}
            />
          </Div>
        </Div>
      )}
    </WidgetShell>
  );
}
