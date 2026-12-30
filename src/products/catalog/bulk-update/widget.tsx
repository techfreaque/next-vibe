"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { P } from "next-vibe/ui/components/typography";
import { extractAllFields } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  formatMoney,
  formatPercent,
  formatQuantity,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import {
  BulkEditNothingChosen,
  BulkEditSummary,
} from "next-vibe/unified-ui/templates/collection/bulk-edit";
import { BulkFieldInput } from "next-vibe/unified-ui/templates/collection/bulk-field";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useState } from "react";

import listDefinition from "../list/definition";
import { scopedTranslation as listTranslation } from "../list/i18n";
import type definition from "./definition";
import { priceChangeRateSchema, PRODUCT_BULK_FIELDS } from "./definition";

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
  const interactive = useWidgetIsInteractive();
  const { push, replace } = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.PATCH>();
  const ids = form.watch("ids");
  const priceGroup = form.watch("priceGroup");
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { t: listT } = listTranslation.scopedT(locale);
  const [previewPage, setPreviewPage] = useState(1);
  const previewSize = 10;
  const rate = priceChangeRateSchema.safeParse(priceGroup?.rate).data;
  const showingPreview = Boolean(priceGroup?.categoryId && rate && interactive);
  const groupProducts = useApiQuery({
    endpoint: listDefinition.GET,
    requestData: {
      filters: {
        companyId: priceGroup?.companyId,
        categoryId: priceGroup?.categoryId,
      },
      page: previewPage,
      pageSize: previewSize,
      priceChangeRate: rate,
    },
    options: {
      enabled: interactive && Boolean(priceGroup?.categoryId) && !data,
    },
    logger,
    user,
  });
  const response = useWidgetResponse();
  const { setError } = form;
  const categoryError = t("group.categoryError");
  const percentError = t("group.percentError");
  const invalidRate =
    response?.success === false && response.message === percentError;
  const invalidCategory =
    response?.success === false && response.message === categoryError;
  useEffect(() => {
    if (invalidCategory) {
      setError("priceGroup.categoryId", { message: categoryError });
    }
    if (invalidRate) {
      setError("priceGroup.rate", { message: percentError });
    }
  }, [categoryError, invalidCategory, invalidRate, percentError, setError]);
  const nothingChosen = interactive && !data && !ids?.length;
  const openList = (): void => {
    void import("@/products/catalog/list/definition").then((list) => {
      push(list.default.GET, {});
      return undefined;
    });
  };
  if (priceGroup) {
    const groupFields = field.children.priceGroup.children;
    const previewReady =
      !groupProducts.isLoadingFresh && !groupProducts.isError;
    const productCount = groupProducts.data?.total ?? 0;
    const previews =
      previewReady && showingPreview
        ? (groupProducts.data?.products ?? []).flatMap(
            ({ id, name, basePrice, previewPrice, currency }) =>
              typeof previewPrice === "number"
                ? [
                    {
                      id,
                      name,
                      before: formatMoney(basePrice, currency, locale),
                      after: formatMoney(previewPrice, currency, locale),
                    },
                  ]
                : [],
          )
        : [];
    return (
      <AdminForm
        title={t("group.title")}
        overrideTitle
        saved={data !== undefined}
        description={data ? undefined : t("group.scope")}
        alert={invalidCategory || invalidRate ? <></> : undefined}
        stickyPrimaryAction
        primaryAction={
          <SubmitButtonWidget<typeof definition.PATCH>
            field={{ text: "group.apply" }}
            disabled={
              showingPreview &&
              (!previewReady || (productCount > 0 && previews.length === 0))
            }
          />
        }
        result={
          data && (
            <ResultBanner
              variant="success"
              title={t("success.title")}
              message={t("group.saved", {
                count: formatQuantity(data.updated, locale),
                change: formatPercent(priceGroup.rate ?? 0, locale),
              })}
            >
              <Button
                type="button"
                onClick={() => {
                  void import("../list/definition").then(({ default: list }) =>
                    replace(list.GET, {
                      data: {
                        filters: {
                          companyId: priceGroup.companyId,
                          categoryId: priceGroup.categoryId,
                        },
                      },
                    }),
                  );
                }}
              >
                {t("group.view")}
              </Button>
            </ResultBanner>
          )
        }
      >
        <EntityPickerFieldWidget
          fieldName="priceGroup.categoryId"
          field={groupFields.categoryId}
          listData={
            priceGroup.companyId
              ? { filters: { companyId: priceGroup.companyId } }
              : undefined
          }
          showPrefilled
          onValueChange={() => setPreviewPage(1)}
          selectedLabel={
            groupProducts.data?.selectedCategoryId === priceGroup.categoryId
              ? groupProducts.data?.selectedCategoryName
              : undefined
          }
        />
        {priceGroup.categoryId && groupProducts.data && (
          <P className="text-sm text-muted-foreground">
            {listT("get.widget.count", {
              count: formatQuantity(groupProducts.data.total, locale),
            })}
          </P>
        )}
        <NumberFieldWidget
          fieldName="priceGroup.rate"
          field={groupFields.rate}
          presentation="percent"
        />
        {showingPreview && (
          <SectionGroup title={t("group.preview")}>
            {groupProducts.isError ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => void groupProducts.refetch()}
              >
                {listT("get.widget.retry")}
              </Button>
            ) : !previewReady ? (
              <LoadingBlock announce size="sm" />
            ) : previews.length > 0 ? (
              <>
                <RecordTable
                  plain
                  label={t("group.preview")}
                  columns={[
                    { id: "product", label: listT("get.response.name") },
                    { id: "before", label: t("group.before"), numeric: true },
                    { id: "after", label: t("group.after"), numeric: true },
                  ]}
                  rows={previews.map(({ id, name, before, after }) => ({
                    id,
                    cells: { product: name, before, after },
                  }))}
                  compact={previews.map(({ id, name, before, after }) => (
                    <ListItem
                      key={id}
                      title={name}
                      wrapTitle
                      subtitle={t("group.example", { before, after })}
                      wrapSubtitle
                    />
                  ))}
                />
                {productCount > previewSize && (
                  <Div className="flex flex-wrap justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={previewPage < 2}
                      onClick={() => setPreviewPage(previewPage - 1)}
                    >
                      {listT("get.widget.previous")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={previewPage * previewSize >= productCount}
                      onClick={() => setPreviewPage(previewPage + 1)}
                    >
                      {listT("get.widget.next")}
                    </Button>
                  </Div>
                )}
              </>
            ) : (
              <P className="text-sm text-muted-foreground">
                {t("group.categoryError")}
              </P>
            )}
          </SectionGroup>
        )}
      </AdminForm>
    );
  }
  const editable = extractAllFields(field).filter(([key]) =>
    PRODUCT_BULK_FIELDS.some((candidate) => candidate === key),
  );
  return (
    <AdminForm
      title={t("title")}
      description={t("description")}
      alert={<FormAlertWidget field={{}} />}
      primaryAction={
        nothingChosen ? undefined : (
          <SubmitButtonWidget<typeof definition.PATCH>
            field={{ text: "titleShort" }}
          />
        )
      }
      result={
        data ? (
          <BulkEditSummary results={data.results} locale={locale} />
        ) : undefined
      }
    >
      {nothingChosen ? (
        <BulkEditNothingChosen locale={locale} onOpenList={openList} />
      ) : (
        <AdminFormSection title={t("titleShort")} columns={2}>
          {editable.map(([key, child]) => (
            <Div key={key} className="min-w-0">
              <BulkFieldInput name={key} field={child} optional />
            </Div>
          ))}
        </AdminFormSection>
      )}
    </AdminForm>
  );
}
