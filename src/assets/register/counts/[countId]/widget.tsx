"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import type { JSX } from "react";

import {
  AssetCountResult,
  type AssetCountResultDB,
  AssetCountStatus,
} from "../../enum";
import { cellPill, decimalMoney } from "../../widget-parts";
import type definition from "./definition";

type ResultValue = (typeof AssetCountResultDB)[number];
type RecordableValue = Exclude<ResultValue, typeof AssetCountResult.PENDING>;

function resultVariant(
  result: ResultValue,
): "success" | "warning" | "danger" | "info" | "muted" {
  switch (result) {
    case AssetCountResult.FOUND:
      return "success";
    case AssetCountResult.MOVED:
    case AssetCountResult.UNREGISTERED:
      return "info";
    case AssetCountResult.DAMAGED:
      return "warning";
    case AssetCountResult.MISSING:
      return "danger";
    default:
      return "muted";
  }
}

export function AssetCountDetailWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const { push } = useWidgetNavigation();

  if (!data) {
    return (
      <AdminForm title={t("counts.detail.title")}>
        <Div />
      </AdminForm>
    );
  }
  const { count, lines } = data;
  const countId = count.id;

  const openRecord = (
    lineId: string | undefined,
    result: RecordableValue,
  ): void => {
    void (async (): Promise<void> => {
      const def = await import("./record/definition");
      push(def.default.POST, {
        urlPathParams: { countId },
        data: lineId ? { lineId, result } : { result },
      });
    })();
  };
  const openApprove = (): void => {
    void (async (): Promise<void> => {
      const def = await import("./approve/definition");
      push(def.default.POST, { urlPathParams: { countId } });
    })();
  };
  const openAsset = (assetId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../../../[assetId]/definition");
      push(def.default.GET, {
        urlPathParams: { assetId },
        data: { companyId: count.companyId },
      });
    })();
  };

  const approved = count.status === AssetCountStatus.APPROVED;

  return (
    <AdminForm
      width="wide"
      title={`${t("counts.detail.title")} ${count.countNumber}`}
      description={t("counts.detail.description")}
      primaryAction={
        data.canManage ? (
          <Button
            size="sm"
            onClick={openApprove}
            disabled={count.tallies.pending > 0}
          >
            {t("counts.detail.approve")}
          </Button>
        ) : undefined
      }
      secondaryActions={
        data.canRecord ? (
          <Button
            size="sm"
            variant="outline"
            onClick={(): void =>
              openRecord(undefined, AssetCountResult.UNREGISTERED)
            }
          >
            {t("counts.detail.addFind")}
          </Button>
        ) : undefined
      }
    >
      <DetailGrid columns={3}>
        <DetailField label={t("fields.countDate")} value={count.countDate} />
        <DetailField
          label={t("fields.status")}
          value={
            <StatusPill
              status={count.status}
              label={t(count.status)}
              variant={approved ? "success" : "info"}
            />
          }
        />
        <DetailField
          label={t("fields.location")}
          value={
            [count.scopeLocation, count.scopeDepartment]
              .filter((part) => part !== null)
              .join(" · ") || "-"
          }
        />
        <DetailField
          label={t("fields.expected")}
          value={String(count.tallies.expected)}
        />
        <DetailField
          label={t("fields.found")}
          value={String(count.tallies.found)}
        />
        <DetailField
          label={t("fields.moved")}
          value={String(count.tallies.moved)}
        />
        <DetailField
          label={t("fields.damaged")}
          value={String(count.tallies.damaged)}
        />
        <DetailField
          label={t("fields.missing")}
          value={String(count.tallies.missing)}
        />
        <DetailField
          label={t("fields.unregistered")}
          value={String(count.tallies.unregistered)}
        />
        <DetailField
          label={t("fields.missingCost")}
          value={
            data.missingCost.length === 0
              ? "-"
              : data.missingCost
                  .map((row) =>
                    decimalMoney(row.amount, row.currency, intlLocale),
                  )
                  .join(", ")
          }
        />
      </DetailGrid>
      {approved ? (
        <ResultBanner
          variant="success"
          title={t("counts.detail.approvedOn", {
            date: count.approvedAt?.slice(0, 10) ?? "",
          })}
          message={count.approvalNote ?? undefined}
        />
      ) : count.tallies.pending > 0 ? (
        <ResultBanner
          variant="info"
          title={t("counts.detail.pendingLeft", {
            count: count.tallies.pending,
          })}
        />
      ) : (
        <ResultBanner variant="success" title={t("counts.detail.allCounted")} />
      )}
      {count.tallies.missing > 0 ? (
        <ResultBanner
          variant="warning"
          title={t("counts.detail.missingHint")}
        />
      ) : null}
      <RecordTable
        label={t("fields.lines")}
        compact={
          <DetailGrid columns={1}>
            {lines.map((line) => (
              <DetailField
                key={line.id}
                label={`${line.inventoryNumber ?? "-"} ${line.description}`}
                value={`${
                  line.observedLocation &&
                  line.observedLocation !== line.expectedLocation
                    ? `${line.expectedLocation ?? "-"} → ${line.observedLocation}`
                    : (line.expectedLocation ?? "-")
                } · ${t(line.result)}`}
              />
            ))}
          </DetailGrid>
        }
        columns={[
          { id: "number", label: t("fields.inventoryNumber") },
          { id: "name", label: t("fields.name") },
          { id: "location", label: t("fields.location") },
          { id: "person", label: t("fields.responsiblePerson") },
          { id: "result", label: t("fields.result") },
          { id: "action", label: "" },
        ]}
        rows={lines.map((line) => ({
          id: line.id,
          cells: {
            number: line.inventoryNumber ?? "-",
            name: line.note
              ? `${line.description} (${line.note})`
              : line.description,
            location:
              line.observedLocation &&
              line.observedLocation !== line.expectedLocation
                ? `${line.expectedLocation ?? "-"} → ${line.observedLocation}`
                : (line.expectedLocation ?? "-"),
            person: line.expectedResponsible ?? "-",
            result: cellPill(
              line.result,
              t(line.result),
              resultVariant(line.result),
            ),
            action:
              data.canRecord && line.assetId !== null ? (
                <Div className="flex flex-wrap gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(): void =>
                      openRecord(line.id, AssetCountResult.FOUND)
                    }
                  >
                    {t("enums.countResult.found")}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(): void =>
                      openRecord(line.id, AssetCountResult.MOVED)
                    }
                  >
                    {t("counts.detail.record")}
                  </Button>
                </Div>
              ) : approved &&
                line.result === AssetCountResult.MISSING &&
                line.assetId !== null ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(): void => {
                    if (line.assetId) {
                      openAsset(line.assetId);
                    }
                  }}
                >
                  {t("counts.detail.retire")}
                </Button>
              ) : null,
          },
        }))}
      />
    </AdminForm>
  );
}
