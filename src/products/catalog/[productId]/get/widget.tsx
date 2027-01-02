"use client";

import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
  formatPercent,
  formatQuantity,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  RecordFieldGroup,
  RecordFieldGroups,
  RecordSheet,
} from "next-vibe/unified-ui/templates/record/form-view";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { CustomFieldEntity } from "@/companies/custom-fields/enum";
import { RecordCustomFieldsPanel } from "@/companies/custom-fields/values/widget";
import { RecordAttachmentsPanel } from "@/documents/attachment/list/widget";
import { AttachmentRecordType } from "@/documents/enum";
import { scopedTranslation as accountingTranslation } from "@/payment/accounting/i18n";
import { PaymentProvider } from "@/payment/enum";
import { RecordVendorPricesPanel } from "@/purchasing/vendor-price/list/widget";

import { ProductType } from "../../../enum";
import { catalogUnitLabel } from "../../format-unit";
import type definition from "./definition";

export function CatalogProductGetWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const { push, pop, canGoBack } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const { t: accountingT } = accountingTranslation.scopedT(locale);
  const product = data?.result;
  const commerce = data?.commerce;

  const browse = (): void => {
    if (canGoBack) {
      pop();
      return;
    }
    void import("../../list/definition").then(({ default: catalog }) => {
      push(catalog.GET, {});
      return undefined;
    });
  };
  const back = interactive ? (
    <Button type="button" variant="ghost" size="sm" onClick={browse}>
      <ChevronLeft className="size-4" />
      {t("get.widget.back")}
    </Button>
  ) : undefined;

  if (!product) {
    return (
      <WidgetShell layout="page">
        <WidgetHeader size="page" title={t("get.title")} backButton={back} />
        {response?.success === false ? (
          <EmptyBlock
            title={t("get.widget.unavailable")}
            message={response.message}
          />
        ) : (
          interactive && (
            <>
              <EntityPickerFieldWidget
                fieldName="productId"
                field={field.children.productId}
              />
              <SubmitButtonWidget<typeof definition.GET>
                field={{ text: "get.widget.select" }}
              />
            </>
          )
        )}
      </WidgetShell>
    );
  }

  const physical = product.type === ProductType.PHYSICAL;
  const typeLabel = physical
    ? t("get.widget.typePhysical")
    : product.type === ProductType.SERVICE
      ? t("get.widget.typeService")
      : t("get.widget.typeDigital");
  const interval =
    product.billingInterval === "MONTHLY"
      ? t("get.widget.billingMonthly")
      : product.billingInterval === "YEARLY"
        ? t("get.widget.billingYearly")
        : undefined;
  const canMap = commerce?.canConfigure && product.isActive && !!product.sku;
  const companyId = product.companyId ?? undefined;
  const configure = (): void => {
    if (!companyId) {
      return;
    }
    void import("@/payment/accounting/mapping/definition").then(
      ({ default: mapping }) => {
        push(mapping.POST, {
          data: {
            companyId,
            productId: product.id,
            currency: CurrenciesArr.find(
              (code) => code === commerce?.companyCurrency,
            ),
          },
        });
        return undefined;
      },
    );
  };

  const openEditor = (activate: boolean): void => {
    void import("../update/definition").then(({ default: editor }) => {
      push(editor.PATCH, {
        urlPathParams: { productId: product.id },
        // Deactivate only ever sets isActive=false; reactivation goes through
        // the edit form with the active switch pre-set.
        ...(activate ? { data: { fields: { isActive: true } } } : {}),
        popNavigationOnSuccess: 1,
      });
      return undefined;
    });
  };
  const deactivate = (): void => {
    void import("../deactivate/definition").then(({ default: endpoint }) => {
      push(endpoint.POST, {
        urlPathParams: { productId: product.id },
        popNavigationOnSuccess: 1,
      });
      return undefined;
    });
  };
  const addToInvoice = (): void => {
    void import("@/payment/invoice/line/add/definition").then(
      ({ default: invoice }) => {
        push(invoice.POST, {
          data: {
            productId: product.id,
            description: product.name,
            quantity: 1,
          },
        });
        return undefined;
      },
    );
  };
  const openStock = (): void => {
    void import("@/inventory/stock/list/definition").then(
      ({ default: stock }) => {
        push(stock.GET, { data: { companyId, productId: product.id } });
        return undefined;
      },
    );
  };
  const stock = commerce?.stock;
  const actions =
    interactive && (product.isActive || commerce?.canEdit) ? (
      <Div className="flex flex-wrap gap-2">
        {commerce?.canEdit && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => (product.isActive ? deactivate() : openEditor(true))}
          >
            {t(
              product.isActive
                ? "get.widget.deactivate"
                : "get.widget.activate",
            )}
          </Button>
        )}
        {physical && commerce?.canViewStock && companyId && (
          <Button type="button" variant="outline" onClick={openStock}>
            {t("get.widget.viewStock")}
          </Button>
        )}
        {product.isActive && (
          <Button type="button" variant="outline" onClick={addToInvoice}>
            {t("get.widget.addToInvoice")}
          </Button>
        )}
        {commerce?.canEdit && (
          <Button type="button" onClick={() => openEditor(false)}>
            {t("get.widget.edit")}
          </Button>
        )}
      </Div>
    ) : undefined;

  return (
    <WidgetShell layout="page" className="mx-auto w-full max-w-7xl">
      <WidgetHeader
        size="page"
        title={product.name}
        subtitle={[typeLabel, commerce?.categoryName, commerce?.companyName]
          .filter(Boolean)
          .join(" · ")}
        backButton={back}
        titleAccessory={
          <StatusPill
            status={product.isActive ? "active" : "inactive"}
            label={
              product.isActive
                ? t("get.widget.active")
                : t("get.widget.inactive")
            }
            variant={product.isActive ? "success" : "muted"}
          />
        }
        actions={actions}
      />

      <Div className="@container/rf grid min-w-0 items-start gap-4 @4xl:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
        <Div className="flex min-w-0 flex-col gap-4">
          {product.otherSizes && product.otherSizes.length > 0 && (
            <SectionGroup title={t("otherSizes")}>
              <Div className="flex flex-col items-start gap-1">
                {product.otherSizes.map((size) => (
                  <Button
                    key={size.id}
                    type="button"
                    variant="ghost"
                    className="h-auto max-w-full whitespace-normal text-left"
                    disabled={!interactive}
                    onClick={() => {
                      void import("./definition").then(({ default: detail }) =>
                        push(detail.GET, {
                          urlPathParams: { productId: size.id },
                        }),
                      );
                    }}
                  >
                    {`${size.name} · ${formatMoney(size.price, size.currency, locale)}`}
                  </Button>
                ))}
              </Div>
            </SectionGroup>
          )}
          <RecordSheet>
            <Div className="flex min-w-0 flex-wrap items-end gap-x-10 gap-y-3">
              <Div className="flex flex-col">
                <Span className="text-sm text-muted-foreground">
                  {t("get.response.basePrice")}
                </Span>
                <Span className="text-2xl font-semibold tabular-nums">
                  {formatMoney(product.basePrice, product.currency, locale)}
                  {product.unit && (
                    <Span className="text-sm font-normal text-muted-foreground">
                      {" "}
                      {t("get.widget.perUnit", {
                        unit: catalogUnitLabel(product.unit, locale),
                      })}
                    </Span>
                  )}
                </Span>
              </Div>
              {stock && (
                <Div className="flex flex-col">
                  <Span className="text-sm text-muted-foreground">
                    {t("get.widget.inStock")}
                  </Span>
                  <Span className="text-2xl font-semibold tabular-nums">
                    {formatQuantity(stock.onHand, locale)}
                    {stock.reserved > 0 && (
                      <Span className="text-sm font-normal text-muted-foreground">
                        {" "}
                        {t("get.widget.reserved", {
                          quantity: formatQuantity(stock.reserved, locale),
                        })}
                      </Span>
                    )}
                  </Span>
                </Div>
              )}
            </Div>
            {product.description && (
              <P className="text-sm whitespace-pre-wrap">
                {product.description}
              </P>
            )}
            <RecordFieldGroups>
              <RecordFieldGroup
                title={t("get.widget.sales")}
                fields={[
                  {
                    id: "tax",
                    label: t("get.response.defaultTaxRate"),
                    value:
                      product.defaultTaxRate === null
                        ? null
                        : formatPercent(product.defaultTaxRate, locale),
                  },
                  ...(product.isSubscription
                    ? [
                        {
                          id: "recurring",
                          label: t("get.widget.recurring"),
                          value: interval,
                        },
                      ]
                    : []),
                  ...(commerce?.prices ?? []).map((price) => ({
                    id: price.id,
                    label: [price.tierName, price.currency]
                      .filter(Boolean)
                      .join(" · "),
                    value: formatMoney(price.price, price.currency, locale),
                  })),
                ]}
              />
              <RecordFieldGroup
                title={t("get.widget.organization")}
                fields={[
                  {
                    id: "sku",
                    label: t("get.response.sku"),
                    value: product.sku,
                  },
                  {
                    id: "ean",
                    label: t("get.response.ean"),
                    value: product.ean,
                  },
                  {
                    id: "category",
                    label: t("get.response.categoryId"),
                    value: commerce?.categoryName,
                  },
                  {
                    id: "updated",
                    label: t("get.response.updatedAt"),
                    value: formatDocDate(product.updatedAt, locale),
                  },
                ]}
              />
            </RecordFieldGroups>
          </RecordSheet>
          {interactive && product.companyId ? (
            <Div className="min-w-0 rounded-xl border bg-card">
              <RecordVendorPricesPanel
                companyId={product.companyId}
                productId={product.id}
              />
            </Div>
          ) : null}
          {commerce?.canConfigure && (
            <SectionGroup title={t("get.widget.offers")}>
              {commerce.offers.length > 0 ? (
                commerce.offers.map((offer) => (
                  <Div key={offer.id} className="rounded-md border p-3">
                    <DetailGrid columns={3}>
                      <DetailField
                        label={accountingT(
                          offer.provider === PaymentProvider.STRIPE
                            ? "providerStripe"
                            : "providerNow",
                        )}
                        value={offer.offerId}
                      />
                      <DetailField
                        label={t("get.response.currency")}
                        value={offer.currency}
                      />
                      <DetailField
                        label={t(
                          offer.recognition === "immediate"
                            ? "get.widget.revenueAccount"
                            : "get.widget.liabilityAccount",
                        )}
                        value={offer.accountName ?? undefined}
                      />
                    </DetailGrid>
                  </Div>
                ))
              ) : (
                <P className="text-sm text-muted-foreground">
                  {t("get.widget.noOffers")}
                </P>
              )}
              {interactive &&
                (canMap ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="self-start"
                    onClick={configure}
                  >
                    {t("get.widget.configureOffer")}
                  </Button>
                ) : (
                  <P className="text-sm text-muted-foreground">
                    {t("get.widget.offerNeedsSku")}
                  </P>
                ))}
            </SectionGroup>
          )}
        </Div>
        <Div className="flex min-w-0 flex-col gap-4">
          {interactive && product.companyId ? (
            <Div className="min-w-0 rounded-xl border bg-card">
              <RecordAttachmentsPanel
                companyId={product.companyId}
                recordType={AttachmentRecordType.PRODUCT}
                recordId={product.id}
              />
            </Div>
          ) : null}
          {interactive && product.companyId ? (
            <RecordCustomFieldsPanel
              companyId={product.companyId}
              entity={CustomFieldEntity.PRODUCT}
              recordId={product.id}
            />
          ) : null}
        </Div>
      </Div>
    </WidgetShell>
  );
}
