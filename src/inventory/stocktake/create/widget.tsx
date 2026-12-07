"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Trash2 } from "next-vibe/ui/components/icons/Trash2";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { ListItem } from "next-vibe/ui/components/list-item";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";
import { useFieldArray } from "react-hook-form";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import type definitions from "./definition";

export function InventoryStocktakeCreateWidget({
  field: { children },
}: {
  field: typeof definitions.POST.fields;
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.POST>();
  const form = useWidgetForm<typeof definitions.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definitions.POST>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showActions = interactive && !responseOnly;
  const editing = showActions && !data?.id;
  const toolCompanyId = useToolCompanyId();
  const companyId = form.watch("companyId") ?? toolCompanyId;

  const lineArray = useFieldArray({
    control: form.control,
    name: "lines",
  });

  useEffect(() => {
    if (!editing || !toolCompanyId) {
      return;
    }
    if (form.getValues("companyId") !== toolCompanyId) {
      form.setValue("companyId", toolCompanyId, {
        shouldDirty: false,
        shouldValidate: true,
      });
    }
  }, [editing, form, toolCompanyId]);

  useEffect(() => {
    if (!editing) {
      return;
    }
    if (!form.getValues("asOfDate")) {
      form.setValue("asOfDate", new Date().toISOString().slice(0, 10), {
        shouldDirty: false,
      });
    }
  }, [editing, form]);

  const openList = (): void => {
    void (async (): Promise<void> => {
      const { default: def } = await import("../list/definition");
      navigation.push(def.GET, {
        data: data ? { companyId: data.companyIdOut } : undefined,
      });
    })();
  };

  const openPost = (sessionId: string): void => {
    void (async (): Promise<void> => {
      const { default: def } = await import("../[sessionId]/post/definition");
      navigation.push(def.POST, {
        urlPathParams: { sessionId },
      });
    })();
  };

  if (data?.id) {
    const netVariance = formatMoney(
      data.netVarianceValueCents / 100,
      data.currencyOut,
      locale,
    );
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
                <Button
                  type="button"
                  size="sm"
                  onClick={() => openPost(data.id)}
                >
                  {t("create.postNowAction")}
                </Button>
              </Div>
            ) : undefined
          }
        />
        <ResultBanner
          variant="success"
          title={t("create.success")}
          message={t("create.createdNotice", {
            sessionNumber: data.sessionNumber,
            lineCount: String(data.linesOut.length),
            netVariance,
          })}
        />
        <DetailGrid>
          <DetailField
            label={t("fields.sessionNumber")}
            value={data.sessionNumber}
            mono
          />
          <DetailField
            label={t("fields.warehouseName")}
            value={data.warehouseName}
          />
          <DetailField
            label={t("fields.asOfDate")}
            value={formatDocDate(data.asOfDateOut, locale)}
          />
          <DetailField
            label={t("fields.netVarianceValue")}
            value={netVariance}
          />
        </DetailGrid>
        <RecordTable
          label={t("fields.lines")}
          columns={[
            { id: "product", label: t("fields.productName") },
            { id: "systemQty", label: t("fields.systemQty"), numeric: true },
            { id: "countedQty", label: t("fields.countedQty"), numeric: true },
            {
              id: "varianceQty",
              label: t("fields.varianceQty"),
              numeric: true,
            },
            {
              id: "varianceValue",
              label: t("fields.netVarianceValue"),
              numeric: true,
            },
            { id: "reason", label: t("fields.reason") },
          ]}
          rows={data.linesOut.map((line) => ({
            id: line.id,
            cells: {
              product: line.productName,
              systemQty: String(line.systemQty),
              countedQty: String(line.countedQty),
              varianceQty: String(line.varianceQty),
              varianceValue: formatMoney(
                line.varianceValueCents / 100,
                data.currencyOut,
                locale,
              ),
              reason: line.reason ?? "-",
            },
          }))}
          compact={
            <Div className="flex flex-col gap-2">
              {data.linesOut.map((line) => (
                <ListItem
                  key={line.id}
                  title={line.productName}
                  subtitle={`${line.systemQty} -> ${line.countedQty} (${line.varianceQty})`}
                  meta={formatMoney(
                    line.varianceValueCents / 100,
                    data.currencyOut,
                    locale,
                  )}
                />
              ))}
            </Div>
          }
        />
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

      {editing && (
        <Div className="flex flex-col gap-5">
          <SectionGroup title={t("create.sessionSection")}>
            <Div className="grid gap-4 @md:grid-cols-2">
              {!toolCompanyId && (
                <DocumentScopePicker
                  kind="company"
                  required
                  value={companyId}
                  onSelect={(next) => {
                    form.setValue("companyId", next, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }}
                />
              )}
              <EntityPickerFieldWidget
                fieldName="warehouseId"
                field={children.warehouseId}
              />
              <TextFieldWidget
                fieldName="asOfDate"
                field={withValue(children.asOfDate, undefined, null)}
              />
              <TextFieldWidget
                fieldName="currency"
                field={withValue(children.currency, undefined, null)}
              />
            </Div>
            <TextareaFieldWidget fieldName="notes" field={children.notes} />
          </SectionGroup>

          <SectionGroup title={t("create.accountsSection")}>
            <Div className="grid gap-4 @md:grid-cols-2">
              <TextFieldWidget
                fieldName="inventoryAssetAccountId"
                field={withValue(
                  children.inventoryAssetAccountId,
                  undefined,
                  null,
                )}
              />
              <TextFieldWidget
                fieldName="varianceAccountId"
                field={withValue(children.varianceAccountId, undefined, null)}
              />
            </Div>
          </SectionGroup>

          <SectionGroup title={t("create.linesSection")}>
            <Div className="flex flex-col gap-3">
              {lineArray.fields.map((item, index) => (
                <Div
                  key={item.id}
                  className="grid gap-3 rounded-lg border p-3 @md:grid-cols-4"
                >
                  <Div className="flex flex-col gap-1">
                    <Label>{t("fields.productId")}</Label>
                    <Input
                      value={form.watch(`lines.${index}.productId`) ?? ""}
                      onChangeText={(value) => {
                        form.setValue(`lines.${index}.productId`, value, {
                          shouldDirty: true,
                        });
                      }}
                    />
                  </Div>
                  <Div className="flex flex-col gap-1">
                    <Label>{t("fields.countedQty")}</Label>
                    <Input
                      value={String(
                        form.watch(`lines.${index}.countedQty`) ?? 0,
                      )}
                      onChangeText={(value) => {
                        const parsed = Number(value);
                        if (Number.isFinite(parsed)) {
                          form.setValue(`lines.${index}.countedQty`, parsed, {
                            shouldDirty: true,
                          });
                        }
                      }}
                    />
                  </Div>
                  <Div className="flex flex-col gap-1">
                    <Label>{t("fields.reason")}</Label>
                    <Input
                      value={form.watch(`lines.${index}.reason`) ?? ""}
                      onChangeText={(value) => {
                        form.setValue(
                          `lines.${index}.reason`,
                          value || undefined,
                          { shouldDirty: true },
                        );
                      }}
                    />
                  </Div>
                  <Div className="flex items-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => lineArray.remove(index)}
                    >
                      <Trash2 className="mr-1 h-4 w-4" />
                      {t("create.removeLine")}
                    </Button>
                  </Div>
                </Div>
              ))}
              <Div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    lineArray.append({
                      productId: "",
                      countedQty: 0,
                    })
                  }
                >
                  <Plus className="mr-1 h-4 w-4" />
                  {t("create.addLine")}
                </Button>
              </Div>
            </Div>
          </SectionGroup>

          <Div className="flex justify-end">
            <SubmitButtonWidget<typeof definitions.POST>
              field={{ text: "create.submitAction" as const }}
            />
          </Div>
        </Div>
      )}
    </WidgetShell>
  );
}
