"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ListItem } from "next-vibe/ui/components/list-item";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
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
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";
import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import { CountDate, CountSheet } from "./count-sheet";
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

  const warehouseId = form.watch("warehouseId");
  const counted = form.watch("lines")?.length ?? 0;
  const { errors } = form.formState;

  return (
    <AdminForm
      title={t("create.title")}
      description={t("create.description")}
      width="wide"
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
      primaryAction={
        editing && counted > 0 ? (
          <SubmitButtonWidget<typeof definitions.POST>
            field={{ text: "create.submitAction" as const }}
          />
        ) : undefined
      }
    >
      {editing && (
        <>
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
            listData={companyId ? { companyId } : undefined}
          />
          {companyId && warehouseId ? (
            // Another warehouse is another shelf: start its count empty.
            <CountSheet
              key={warehouseId}
              companyId={companyId}
              warehouseId={warehouseId}
            />
          ) : (
            <P className="text-sm text-muted-foreground">
              {t("create.pickWarehouse")}
            </P>
          )}
          <AdminFormMore
            title={t("create.accountsSection")}
            expanded={Boolean(
              errors.asOfDate ||
              errors.currency ||
              errors.inventoryAssetAccountId ||
              errors.varianceAccountId ||
              errors.notes,
            )}
          >
            <CountDate />
            <CurrencySelectFieldWidget
              fieldName="currency"
              field={children.currency}
            />
            <AccountFieldWidget
              fieldName="inventoryAssetAccountId"
              field={children.inventoryAssetAccountId}
            />
            <AccountFieldWidget
              fieldName="varianceAccountId"
              field={children.varianceAccountId}
            />
            <Div className="@lg:col-span-2">
              <TextareaFieldWidget fieldName="notes" field={children.notes} />
            </Div>
          </AdminFormMore>
        </>
      )}
    </AdminForm>
  );
}
