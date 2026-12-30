"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { Wallet } from "next-vibe/ui/components/icons/Wallet";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { ControlPanelPager } from "next-vibe/unified-ui/templates/control-panel";
import { type JSX, useEffect, useState } from "react";
import { z } from "zod";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import type definitions from "./definition";
import {
  DIGITAL_PRODUCT_PAGE_SIZE,
  DIGITAL_STOCK_ALIAS,
  digitalProductPage,
} from "./layout";

const providerLinkSchema = z.object({ provider: z.string() });

export function DigitalStockWidget(): JSX.Element {
  const data = useWidgetValue<typeof definitions.GET>();
  const form = useWidgetForm<typeof definitions.GET>();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showActions = interactive && !responseOnly;
  const toolCompanyId = useToolCompanyId();
  const companyId = form.watch("companyId") ?? toolCompanyId;
  const [currentYear] = useState(() => new Date().getFullYear());
  const year = form.watch("year") ?? data?.yearOut ?? currentYear;

  useEffect(() => {
    if (
      showActions &&
      toolCompanyId &&
      form.getValues("companyId") !== toolCompanyId
    ) {
      form.setValue("companyId", toolCompanyId, { shouldValidate: true });
    }
  }, [form, showActions, toolCompanyId]);

  const scoped =
    data && (companyId ?? data.scopeCompanyId) === data.scopeCompanyId
      ? data
      : undefined;
  const wallets = scoped?.wallets ?? [];
  const selected = form.watch("provider");
  const provider =
    wallets.find(({ source }) => source === selected)?.source ??
    wallets[0]?.source;
  const setProvider = (source: string): void =>
    form.setValue("provider", source, { shouldDirty: true });
  const setYear = (next: number): void => {
    form.setValue("productPage", 1, { shouldDirty: true });
    form.setValue("year", next, { shouldDirty: true, shouldValidate: true });
  };
  const total = scoped?.products.length ?? 0;
  const page = digitalProductPage(total, form.watch("productPage") ?? 1);
  const companyPicker = (
    <DocumentScopePicker
      kind="company"
      required
      value={companyId}
      onSelect={(next) => {
        form.setValue("productPage", 1, { shouldDirty: true });
        form.setValue("companyId", next, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }}
    />
  );
  if (!companyId && showActions) {
    return (
      <Div className="space-y-3">
        {companyPicker}
        <EmptyBlock
          size="compact"
          icon={<Wallet className="h-5 w-5" />}
          title={t("get.pickCompany")}
        />
      </Div>
    );
  }
  return (
    <SenseDashboardWidget
      filters={
        <Div className="flex flex-wrap items-end gap-3">
          {!toolCompanyId && companyPicker}
          <Div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label={String(year - 1)}
              disabled={year <= 2000}
              onClick={() => setYear(year - 1)}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Span className="min-w-14 text-center font-medium tabular-nums">
              {year}
            </Span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label={String(year + 1)}
              disabled={year >= currentYear}
              onClick={() => setYear(year + 1)}
            >
              <ChevronRight className="size-4" />
            </Button>
          </Div>
          {wallets.map((wallet) => (
            <Button
              key={wallet.source}
              type="button"
              size="sm"
              variant={wallet.source === provider ? "default" : "outline"}
              onClick={() => setProvider(wallet.source)}
            >
              {wallet.label}
            </Button>
          ))}
        </Div>
      }
      visibleBlock={({ source }) =>
        wallets.length > 0 || !source.figure.startsWith("prepaid")
      }
      onOpenLink={(link) => {
        const selection = providerLinkSchema.safeParse(link.data);
        if (link.tool === DIGITAL_STOCK_ALIAS && selection.success) {
          setProvider(selection.data.provider);
          return true;
        }
        return false;
      }}
      footer={
        interactive && total > DIGITAL_PRODUCT_PAGE_SIZE ? (
          <ControlPanelPager
            locale={locale}
            rowCount={Math.min(
              DIGITAL_PRODUCT_PAGE_SIZE,
              total - (page - 1) * DIGITAL_PRODUCT_PAGE_SIZE,
            )}
            paging={{
              currentPage: page,
              pageSizeApplied: DIGITAL_PRODUCT_PAGE_SIZE,
              total,
            }}
            onPage={(next) =>
              form.setValue("productPage", next, { shouldDirty: true })
            }
          />
        ) : undefined
      }
    />
  );
}
