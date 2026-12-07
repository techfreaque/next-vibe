"use client";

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
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type definition from "./definition";
import type { PricelistListResponseOutput } from "./definition";

type Pricelist = PricelistListResponseOutput["pricelists"][number];

export function PricelistListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const interactive = useWidgetIsInteractive();
  const onPick = usePickerCallback<{ id: string; name: string }>();
  const companyId = data?.selectedCompanyId ?? undefined;
  const pricelists = data?.pricelists ?? [];
  const canWrite = interactive && data?.canWrite === true && !onPick;

  const open = (pricelist: Pricelist): void => {
    if (onPick) {
      onPick({ id: pricelist.id, name: pricelist.name });
      navigation.pop();
      return;
    }
    void import("../[pricelistId]/get/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.GET, {
          urlPathParams: { pricelistId: pricelist.id },
        }),
    );
  };
  const create = (): void => {
    void import("../create/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.POST, {
        data: companyId ? { companyId } : undefined,
        renderInModal: true,
        popNavigationOnSuccess: 1,
      }),
    );
  };

  const nameCell = (pricelist: Pricelist): JSX.Element => (
    <Div className="flex min-w-0 flex-wrap items-center gap-1.5">
      {interactive ? (
        <Button
          type="button"
          variant="link"
          className="h-auto justify-start p-0 text-left font-medium"
          onClick={() => open(pricelist)}
        >
          {pricelist.name}
        </Button>
      ) : (
        <Span className="font-medium">{pricelist.name}</Span>
      )}
      {pricelist.isDefault && (
        <StatusPill
          status="default"
          variant="info"
          label={t("list.widget.defaultBadge")}
        />
      )}
    </Div>
  );
  const rows = pricelists.map((pricelist) => ({
    id: pricelist.id,
    cells: {
      name: nameCell(pricelist),
      currency: pricelist.currency,
      items: String(pricelist.itemCount),
    },
  }));
  const compact = (
    <Div className="divide-y rounded-sm border">
      {pricelists.map((pricelist) => (
        <Div
          key={pricelist.id}
          className="flex items-start justify-between gap-3 px-3 py-2 text-sm"
        >
          {nameCell(pricelist)}
          <Span className="flex shrink-0 gap-2 tabular-nums text-muted-foreground">
            <Span>{pricelist.currency}</Span>
            <Span>{pricelist.itemCount}</Span>
          </Span>
        </Div>
      ))}
    </Div>
  );
  const title = t("list.title");

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={title}
        subtitle={t("list.description")}
        backButton={
          interactive &&
          navigation.canGoBack && (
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
        <EmptyBlock title={t("errors.noCompany")} />
      ) : (
        <RecordTable
          label={title}
          columns={[
            { id: "name", label: t("response.name") },
            { id: "currency", label: t("response.currency") },
            { id: "items", label: t("response.itemCount"), numeric: true },
          ]}
          rows={rows}
          compact={compact}
          empty={{ title: t("list.widget.empty") }}
        />
      )}
    </WidgetShell>
  );
}
