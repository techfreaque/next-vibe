"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ListItem } from "next-vibe/ui/components/list-item";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";

import { ValuationNotice } from "../../stock/valuation-notice";
import type definitions from "./definition";

export function InventoryLotConsumeFifoWidget({
  field: { children },
}: {
  field: typeof definitions.POST.fields;
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definitions.POST>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showActions = interactive && !responseOnly;
  const form = useWidgetForm<typeof definitions.POST>();
  const requestKey = form.watch("idempotencyKey");
  // Sent with the form so that a repeated click never takes the goods twice.
  useEffect(() => {
    if (showActions && !requestKey) {
      form.setValue("idempotencyKey", crypto.randomUUID());
    }
  }, [form, requestKey, showActions]);

  const openList = (): void => {
    void (async (): Promise<void> => {
      const { default: listDef } = await import("../list/definition");
      navigation.push(listDef.GET, {
        data: data ? { companyId: data.companyId } : undefined,
      });
    })();
  };

  const consumeAnother = (): void => {
    void (async (): Promise<void> => {
      const { default: consumeDef } = await import("./definition");
      navigation.push(consumeDef.POST, {
        data: data
          ? {
              warehouseId: data.warehouseIdOut,
              productId: data.productIdOut,
            }
          : undefined,
      });
    })();
  };

  if (data) {
    const formattedTotalCost = formatMoney(
      data.totalCostCents / 100,
      data.currency,
      locale,
    );
    return (
      <WidgetShell layout="page">
        <WidgetHeader
          size="page"
          title={t("consume.title")}
          subtitle={t("consume.description")}
          actions={
            showActions ? (
              <Div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={openList}
                >
                  {t("consume.backToList")}
                </Button>
                <Button type="button" size="sm" onClick={consumeAnother}>
                  {t("consume.consumeAnother")}
                </Button>
              </Div>
            ) : undefined
          }
        />
        <ResultBanner
          variant={data.idempotentReplay ? "info" : "success"}
          title={t("consume.success")}
          message={
            data.idempotentReplay
              ? t("consume.replayNotice", {
                  idempotencyKey: data.idempotencyKeyOut,
                })
              : t("consume.consumedNotice", {
                  quantity: String(data.totalQuantityIssued),
                  sliceCount: String(data.slices.length),
                  totalCost: formattedTotalCost,
                })
          }
        />
        <ValuationNotice valuation={data.valuation} />
        <DetailGrid>
          <DetailField
            label={t("fields.quantity")}
            value={String(data.totalQuantityIssued)}
          />
          <DetailField
            label={t("fields.totalValue")}
            value={formattedTotalCost}
          />
          <DetailField
            label={t("fields.unitCost")}
            value={formatMoney(
              data.weightedUnitCostCents / 100,
              data.currency,
              locale,
            )}
          />
        </DetailGrid>
        <SectionGroup title={t("consume.slicesTitle")}>
          <RecordTable
            label={t("fields.slices")}
            columns={[
              { id: "lotNumber", label: t("fields.lotNumber") },
              {
                id: "quantityIssued",
                label: t("fields.quantity"),
                numeric: true,
              },
              {
                id: "remainingAfter",
                label: t("fields.remainingQty"),
                numeric: true,
              },
              { id: "unitCost", label: t("fields.unitCost"), numeric: true },
              { id: "totalCost", label: t("fields.totalValue"), numeric: true },
              { id: "status", label: t("fields.status") },
            ]}
            rows={data.slices.map((slice) => {
              const lotNumberCell = (
                <Span className="font-mono font-medium">{slice.lotNumber}</Span>
              );
              const statusCell = (
                <StatusPill
                  status={slice.newStatus}
                  variant={slice.newStatus === "DEPLETED" ? "muted" : "success"}
                  label={t(`status.${slice.newStatus}`)}
                />
              );
              return {
                id: slice.allocationId,
                cells: {
                  lotNumber: lotNumberCell,
                  quantityIssued: String(slice.quantityIssued),
                  remainingAfter: String(slice.remainingAfter),
                  unitCost: formatMoney(
                    slice.unitCostCents / 100,
                    slice.currency,
                    locale,
                  ),
                  totalCost: formatMoney(
                    slice.totalCostCents / 100,
                    slice.currency,
                    locale,
                  ),
                  status: statusCell,
                },
              };
            })}
            compact={
              <Div className="flex flex-col gap-2">
                {data.slices.map((slice) => (
                  <ListItem
                    key={slice.allocationId}
                    title={slice.lotNumber}
                    subtitle={`${slice.quantityIssued} · ${formatMoney(slice.unitCostCents / 100, slice.currency, locale)}`}
                    meta={formatMoney(
                      slice.totalCostCents / 100,
                      slice.currency,
                      locale,
                    )}
                  />
                ))}
              </Div>
            }
          />
        </SectionGroup>
      </WidgetShell>
    );
  }

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("consume.title")}
        subtitle={t("consume.description")}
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
          <SectionGroup title={t("consume.sectionTitle")}>
            <Div className="flex flex-col gap-4">
              <Div className="grid gap-4 @md:grid-cols-2">
                <EntityPickerFieldWidget
                  fieldName="warehouseId"
                  field={children.warehouseId}
                />
                <EntityPickerFieldWidget
                  fieldName="productId"
                  field={children.productId}
                />
                <NumberFieldWidget
                  fieldName="quantity"
                  presentation="quantity"
                  field={withValue(children.quantity, undefined, null)}
                />
                <TextFieldWidget
                  fieldName="movementReference"
                  field={withValue(children.movementReference, undefined, null)}
                />
                <BooleanFieldWidget
                  fieldName="includeExpired"
                  field={withValue(children.includeExpired, undefined, null)}
                />
              </Div>
              <AdminFormMore title={t("receive.moreTitle")}>
                <TextareaFieldWidget fieldName="notes" field={children.notes} />
                <AccountFieldWidget
                  fieldName="counterAccountId"
                  field={withValue(children.counterAccountId, undefined, null)}
                />
              </AdminFormMore>
            </Div>
          </SectionGroup>

          <Div className="flex justify-end">
            <SubmitButtonWidget<typeof definitions.POST>
              field={{ text: "consume.submitAction" as const }}
            />
          </Div>
        </Div>
      )}
    </WidgetShell>
  );
}
