"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ListItem } from "next-vibe/ui/components/list-item";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import {
  formatDocDate,
  formatMoney,
  formatQuantity,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import { ToolPageCaption } from "next-vibe/unified-ui/templates/control-panel/frame";
import type { JSX, ReactNode } from "react";

import { BookingStatus } from "./booking-status";
import type definition from "./definition";

export function LandedCostsControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  const allocate = (lotId?: string): void => {
    void import("./allocate/definition").then(({ default: endpoint }) =>
      push(endpoint.POST, {
        data: {
          companyId: form.getValues("companyId"),
          lots: lotId,
          preview: true,
        },
      }),
    );
  };
  return (
    <CollectionButtons
      allowed={data?.canManage}
      main={{ label: t("list.add"), onClick: () => allocate() }}
      renderCell={(field, value) => {
        if (field === "journalEntryId") {
          return <BookingStatus booked={typeof value === "string"} />;
        }
        if (field === "allocationDate" && typeof value === "string") {
          return formatDocDate(value, locale);
        }
        return undefined;
      }}
      header={
        data && data.lots.length > 0 ? (
          <SectionGroup
            title={t("list.eligibleLots")}
            collapsible
            defaultOpen={false}
            className="mb-3"
          >
            <Div className="grid gap-2 @2xl:grid-cols-2">
              {data.lots.map((lot) => (
                <ListItem
                  key={lot.lotId}
                  title={lot.productName}
                  wrapTitle
                  meta={
                    <>
                      <Span>
                        {[
                          lot.lotNumber,
                          lot.warehouseName,
                          lot.sourceReference,
                          formatDocDate(lot.receivedAt, locale),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </Span>
                      <Span>
                        {t("fields.onHand")}{" "}
                        {formatQuantity(lot.onHandQty, locale)} /{" "}
                        {formatQuantity(lot.receivedQty, locale)}
                      </Span>
                      {lot.unitCost !== null && (
                        <Span>
                          {t("fields.unitCost")}{" "}
                          {formatQuantity(Number(lot.unitCost), locale)}{" "}
                          {data.currency}
                        </Span>
                      )}
                      <Span>
                        {t("fields.landedSoFar")}{" "}
                        {formatMoney(lot.landedSoFar, data.currency, locale)}
                      </Span>
                    </>
                  }
                  actions={
                    data.canManage && (
                      <Button
                        size="sm"
                        type="button"
                        variant="outline"
                        aria-label={`${t("list.addCost")}: ${lot.lotNumber}`}
                        onClick={() => allocate(lot.lotId)}
                      >
                        {t("list.addCost")}
                      </Button>
                    )
                  }
                />
              ))}
            </Div>
          </SectionGroup>
        ) : undefined
      }
    >
      <ToolPageCaption>
        <P className="text-sm text-muted-foreground">{t("list.description")}</P>
      </ToolPageCaption>
      {children}
    </CollectionButtons>
  );
}

export function LandedCostsWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  return (
    <CollectionResult
      title={t("list.title")}
      description={t("list.description")}
      empty={t("list.empty")}
      emptyHint={t("list.emptyMessage")}
      rows={(data?.rows ?? []).map((row) => {
        const badges = <BookingStatus booked={Boolean(row.journalEntryId)} />;
        return {
          id: row.id,
          title: row.reference,
          facts: [
            formatDocDate(row.allocationDate, locale),
            row.supplierName,
            t(row.method),
          ],
          meta: formatMoney(row.amount, row.currency, locale),
          badges,
          onClick: () => {
            void import("./[landedCostId]/definition").then(
              ({ default: endpoint }) =>
                push(endpoint.GET, { urlPathParams: { landedCostId: row.id } }),
            );
          },
        };
      })}
    />
  );
}
