"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import {
  cellButton,
  cellPill,
  percent,
  rfqVariant,
} from "../../../widget-parts";
import type definition from "./definition";

export function RfqCompareWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const { push } = useWidgetNavigation();
  const c = field.children;
  const rfqId = form?.watch("rfqId");
  const money = (amount: string | null): string =>
    amount === null || !data
      ? "-"
      : formatMoney(amount, data.currency, intlLocale);

  const openAward = (vendorId: string): void => {
    if (!rfqId) {
      return;
    }
    void (async (): Promise<void> => {
      const def = await import("../award/definition");
      push(def.default.POST, {
        urlPathParams: { rfqId },
        data: { vendorId, savePrices: true },
      });
    })();
  };
  const recommended = data?.rankings.find(
    (ranking) => ranking.vendorId === data.recommendedVendorId,
  );

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={
          data
            ? `${t("rfqs.compare.title")}: ${data.rfqNumber} ${data.title}`
            : t("rfqs.compare.title")
        }
        subtitle={t("rfqs.compare.description")}
        actions={
          data?.canAward && recommended ? (
            <Button
              type="button"
              onClick={(): void => openAward(recommended.vendorId)}
            >
              {`${t("rfqs.compare.awardTo")} ${recommended.vendorName}`}
            </Button>
          ) : undefined
        }
      />
      <FormAlertWidget field={{}} />
      {data ? (
        <>
          <DetailGrid columns={3}>
            <DetailField
              label={t("fields.status")}
              value={cellPill(
                data.status,
                t(data.status),
                rfqVariant(data.status),
              )}
            />
            <DetailField
              label={t("fields.recommended")}
              value={recommended?.vendorName ?? "-"}
            />
            <DetailField
              label={t("fields.weights")}
              value={`${t("fields.priceWeight")} ${data.weights.price} · ${t("fields.leadTimeWeight")} ${data.weights.leadTime} · ${t("fields.performanceWeight")} ${data.weights.performance}`}
            />
          </DetailGrid>
          {data.rankings.length > 0 &&
          !data.rankings.some((ranking) => ranking.rank !== null) ? (
            <ResultBanner
              variant="warning"
              title={t("rfqs.compare.noneComplete")}
            />
          ) : null}
          <RecordTable
            label={t("fields.rankings")}
            compact={
              <DetailGrid columns={1}>
                {data.rankings.map((ranking) => (
                  <DetailField
                    key={ranking.vendorId}
                    label={`${ranking.rank === null ? "-" : `#${ranking.rank}`} ${ranking.vendorName}`}
                    value={`${money(ranking.total)} · ${t("fields.score")} ${ranking.weightedScore ?? "-"}`}
                  />
                ))}
              </DetailGrid>
            }
            empty={{
              title: t("rfqs.compare.empty"),
              message: t("rfqs.compare.emptyMessage"),
            }}
            columns={[
              { id: "rank", label: "#", numeric: true },
              { id: "vendor", label: t("fields.vendor") },
              { id: "total", label: t("fields.quoteTotal"), numeric: true },
              { id: "lead", label: t("fields.leadTimeDays"), numeric: true },
              { id: "price", label: t("fields.priceWeight"), numeric: true },
              {
                id: "speed",
                label: t("fields.leadTimeWeight"),
                numeric: true,
              },
              {
                id: "perf",
                label: t("fields.performanceWeight"),
                numeric: true,
              },
              { id: "score", label: t("fields.score"), numeric: true },
              { id: "action", label: "" },
            ]}
            rows={data.rankings.map((ranking) => ({
              id: ranking.vendorId,
              cells: {
                rank: ranking.rank === null ? "-" : String(ranking.rank),
                vendor: ranking.expired
                  ? `${ranking.vendorName} (${t("rfqs.compare.expired")})`
                  : ranking.complete
                    ? ranking.vendorName
                    : `${ranking.vendorName} (${t("rfqs.compare.partial", {
                        count: ranking.quotedLines,
                      })})`,
                total: money(ranking.total),
                lead:
                  ranking.leadTimeDays === null
                    ? "-"
                    : String(ranking.leadTimeDays),
                price: percent(ranking.priceScore),
                speed: percent(ranking.leadTimeScore),
                perf: percent(
                  ranking.performanceScore === null
                    ? null
                    : ranking.performanceScore / 100,
                ),
                score:
                  ranking.weightedScore === null
                    ? "-"
                    : String(ranking.weightedScore),
                action:
                  data.canAward && ranking.complete
                    ? cellButton(t("rfqs.compare.award"), (): void =>
                        openAward(ranking.vendorId),
                      )
                    : null,
              },
            }))}
          />
          <RecordTable
            label={t("fields.bestPerLine")}
            compact={
              <DetailGrid columns={1}>
                {data.lines.map((line) => (
                  <DetailField
                    key={line.rfqLineId}
                    label={line.description}
                    value={`${line.bestVendorName ?? "-"} · ${money(line.bestUnitPrice)}`}
                  />
                ))}
              </DetailGrid>
            }
            columns={[
              { id: "item", label: t("fields.item") },
              { id: "quantity", label: t("fields.quantity"), numeric: true },
              { id: "vendor", label: t("fields.vendor") },
              { id: "unit", label: t("fields.unitPrice"), numeric: true },
              { id: "amount", label: t("fields.amount"), numeric: true },
            ]}
            rows={data.lines.map((line) => ({
              id: line.rfqLineId,
              cells: {
                item: line.description,
                quantity: `${Number(line.quantity)}${line.unit ? ` ${line.unit}` : ""}`,
                vendor: line.bestVendorName ?? "-",
                unit: money(line.bestUnitPrice),
                amount: money(line.bestAmount),
              },
            }))}
          />
        </>
      ) : (
        <LoadingBlock />
      )}
      <AdminFormMore title={t("rfqs.compare.changeWeights")}>
        <NumberFieldWidget fieldName="priceWeight" field={c.priceWeight} />
        <NumberFieldWidget
          fieldName="leadTimeWeight"
          field={c.leadTimeWeight}
        />
        <NumberFieldWidget
          fieldName="performanceWeight"
          field={c.performanceWeight}
        />
        <Div className="flex items-end">
          <SubmitButtonWidget<typeof definition.GET>
            field={{ text: "rfqs.compare.recalculate" }}
          />
        </Div>
      </AdminFormMore>
    </WidgetShell>
  );
}
