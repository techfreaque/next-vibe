"use client";

import { isAgentPlatform, isCliPlatform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
  formatQuantity,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import { ControlPanelNewButton } from "next-vibe/unified-ui/templates/control-panel";
import type { JSX, ReactNode } from "react";

import definition, { type VendorPriceListResponseOutput } from "./definition";

type Price = VendorPriceListResponseOutput["prices"][number];

function useCreateVendorPrice(): () => void {
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.GET>();
  const productId = form?.watch("productId");
  const vendorId = form?.watch("vendorId");
  const companyId = data?.selectedCompanyId ?? undefined;
  return (): void => {
    void import("../create/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.POST, {
        data: {
          companyId,
          productId: productId ?? undefined,
          vendorId: vendorId ?? undefined,
        },
        renderInModal: true,
        popNavigationOnSuccess: 1,
      }),
    );
  };
}

/** The collection view's "New" button: opens the add-price form for the shown company. */
export function VendorPriceCollectionControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const create = useCreateVendorPrice();
  const navigation = useWidgetNavigation();
  const openImport = (): void => {
    void import("../import/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.POST, {
        data: { companyId: data?.selectedCompanyId ?? undefined },
      }),
    );
  };
  return (
    <CollectionSlots
      buttons={
        interactive && data?.canWrite === true ? (
          <>
            <Button type="button" variant="outline" onClick={openImport}>
              {t("list.widget.import")}
            </Button>
            <ControlPanelNewButton
              locale={locale}
              label={t("list.widget.add")}
              onClick={create}
            />
          </>
        ) : undefined
      }
    >
      {children}
    </CollectionSlots>
  );
}

export function VendorPriceListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const form = useWidgetForm<typeof definition.GET>();
  const productId = form?.watch("productId");
  const vendorId = form?.watch("vendorId");
  const prices = data?.prices ?? [];
  const canWrite = interactive && data?.canWrite === true;

  const create = useCreateVendorPrice();
  const edit = (price: Price): void => {
    void import("../[priceId]/update/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.PATCH, {
          urlPathParams: { priceId: price.id },
          data: {
            price: price.price,
            currency: price.currency,
            minQuantity: price.minQuantity,
            leadTimeDays: price.leadTimeDays,
            isPreferred: price.isPreferred,
            vendorProductCode: price.vendorProductCode,
            vendorProductName: price.vendorProductName,
            validFrom: price.validFrom
              ? new Date(`${price.validFrom}T00:00:00.000Z`)
              : undefined,
            validTo: price.validTo
              ? new Date(`${price.validTo}T00:00:00.000Z`)
              : undefined,
          },
          renderInModal: true,
          popNavigationOnSuccess: 1,
        }),
    );
  };
  const archive = (price: Price): void => {
    void import("../[priceId]/archive/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.POST, {
          urlPathParams: { priceId: price.id },
          renderInModal: true,
          popNavigationOnSuccess: 1,
        }),
    );
  };

  const validity = (price: Price): string => {
    if (price.validFrom && price.validTo) {
      return t("list.widget.validRange", {
        from: formatDocDate(price.validFrom, locale),
        to: formatDocDate(price.validTo, locale),
      });
    }
    if (price.validFrom) {
      return t("list.widget.validFromOnly", {
        from: formatDocDate(price.validFrom, locale),
      });
    }
    if (price.validTo) {
      return t("list.widget.validToOnly", {
        to: formatDocDate(price.validTo, locale),
      });
    }
    return t("list.widget.always");
  };

  const nameCell = (price: Price): JSX.Element => (
    <Div className="flex min-w-0 flex-col gap-0.5">
      <Div className="flex min-w-0 flex-wrap items-center gap-1.5">
        <Span className="font-medium [overflow-wrap:anywhere]">
          {productId ? price.vendorName : price.productName}
        </Span>
        {price.isPreferred && (
          <StatusPill
            status="preferred"
            variant="success"
            label={t("list.widget.preferred")}
          />
        )}
        {!price.isActive && (
          <StatusPill
            status="archived"
            variant="muted"
            label={t("list.widget.archived")}
          />
        )}
        {price.isExpired && (
          <StatusPill
            status="expired"
            variant="warning"
            label={t("list.widget.expired")}
          />
        )}
      </Div>
      <Span className="text-xs text-muted-foreground [overflow-wrap:anywhere]">
        {[productId ? null : price.vendorName, price.vendorProductCode]
          .filter(Boolean)
          .join(" · ")}
      </Span>
    </Div>
  );
  const actionsCell = (price: Price): JSX.Element | null =>
    canWrite && price.isActive ? (
      <Div className="flex flex-wrap justify-end gap-1">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => edit(price)}
        >
          {t("list.widget.edit")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="text-destructive"
          onClick={() => archive(price)}
        >
          {t("list.widget.archive")}
        </Button>
      </Div>
    ) : null;

  const rows = prices.map((price) => ({
    id: price.id,
    cells: {
      name: nameCell(price),
      price: formatMoney(price.price, price.currency, locale),
      minQuantity: formatQuantity(price.minQuantity, locale),
      leadTime: t("list.widget.leadTime", { days: price.leadTimeDays }),
      validity: validity(price),
      actions: actionsCell(price),
    },
  }));
  const compact = (
    <Div className="divide-y rounded-sm border">
      {prices.map((price) => (
        <Div key={price.id} className="flex flex-col gap-2 px-3 py-2 text-sm">
          <Div className="flex items-start justify-between gap-3">
            {nameCell(price)}
            <Span className="shrink-0 tabular-nums">
              {formatMoney(price.price, price.currency, locale)}
            </Span>
          </Div>
          <Span className="text-muted-foreground">
            {[
              t("list.widget.fromQuantity", {
                quantity: formatQuantity(price.minQuantity, locale),
              }),
              t("list.widget.leadTime", { days: price.leadTimeDays }),
              validity(price),
            ].join(" · ")}
          </Span>
          {actionsCell(price)}
        </Div>
      ))}
    </Div>
  );
  const title =
    productId || vendorId ? t("list.widget.panelTitle") : t("list.title");

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size={productId || vendorId ? "section" : "page"}
        title={title}
        backButton={
          interactive &&
          navigation.canGoBack &&
          !productId &&
          !vendorId && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="size-4" />
              {t("widget.back")}
            </Button>
          )
        }
        actions={
          canWrite && (
            <Button type="button" size="sm" onClick={create}>
              {t("list.widget.add")}
            </Button>
          )
        }
      />
      {response?.success === false ? (
        <EmptyBlock title={response.message} />
      ) : data === undefined ? (
        <LoadingBlock />
      ) : data.selectedCompanyId === null ? (
        <EmptyBlock title={t("list.widget.noCompany")} />
      ) : (
        <RecordTable
          label={title}
          columns={[
            {
              id: "name",
              label: productId
                ? t("response.vendorName")
                : t("response.productName"),
            },
            { id: "price", label: t("fields.price.label"), numeric: true },
            {
              id: "minQuantity",
              label: t("fields.minQuantity.label"),
              numeric: true,
            },
            {
              id: "leadTime",
              label: t("fields.leadTimeDays.label"),
              numeric: true,
            },
            { id: "validity", label: t("fields.validTo.label") },
            { id: "actions", label: "" },
          ]}
          rows={rows}
          compact={compact}
          empty={{ title: t("list.widget.empty") }}
        />
      )}
    </WidgetShell>
  );
}

/**
 * The vendor prices of one product or one vendor, embedded in its record
 * page. Web and native only; the CLI and AI read the list endpoint.
 */
const panel = <VendorPriceListWidget />;

export function RecordVendorPricesPanel({
  companyId,
  productId,
  vendorId,
}: {
  companyId: string;
  productId?: string;
  vendorId?: string;
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();
  const responseOnly = useWidgetResponseOnly();
  if (responseOnly || isCliPlatform(platform) || isAgentPlatform(platform)) {
    return null;
  }
  return (
    <EndpointsPage
      endpoint={definition}
      locale={locale}
      user={user}
      logger={logger}
      platform={platform}
      // Inside a record the short panel, not the whole search page.
      widget={panel}
      endpointOptions={{
        read: { initialState: { companyId, productId, vendorId } },
      }}
    />
  );
}
