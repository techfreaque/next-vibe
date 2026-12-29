"use client";

import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import type { JSX, ReactNode } from "react";

import definitions, { type DimensionsListResponse } from "./definition";

export function DimensionsManageControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.GET>();
  const form = useWidgetForm<typeof definitions.GET>();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const { push } = useWidgetNavigation();
  const companyId = form.watch("companyId") ?? data?.reportCompanyId;
  const ready = Boolean(data && companyId === data.reportCompanyId);
  const dimensions = data?.dimensions.filter((item) => item.isActive) ?? [];
  const openForm = (
    formData: Partial<typeof definitions.POST.types.RequestOutput>,
  ): void =>
    push(definitions.POST, {
      data: { companyId, ...formData },
      popNavigationOnSuccess: 1,
    });
  const report = (): void => {
    void import("../report/definition").then(({ default: endpoint }) =>
      push(endpoint.GET, { data: { companyId } }),
    );
  };
  const allocate = (): void => {
    void import("../allocate/definition").then(({ default: endpoint }) =>
      push(endpoint.POST, { data: { companyId, mode: "ALLOCATE" } }),
    );
  };
  const header = ready ? (
    <Div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
      <Span>
        {t("widget.dimensionCount")} {dimensions.length}
      </Span>
      <Span>
        {t("widget.ruleCount")}{" "}
        {data?.rules.filter((item) => item.isActive).length}
      </Span>
      {!data?.canWrite && <Span>{t("widget.readOnlyHint")}</Span>}
    </Div>
  ) : null;
  return (
    <CollectionButtons
      allowed={ready && data?.canWrite}
      main={{
        label: t("widget.newDimension"),
        onClick: () =>
          openForm({
            action: "CREATE_DIMENSION",
            dimensionType: "COST_CENTRE",
          }),
      }}
      more={[
        {
          label: t("widget.newRule"),
          onClick: () =>
            openForm({
              action: "CREATE_RULE",
              priority: 100,
              dimensionId:
                dimensions.length === 1 ? dimensions[0]?.id : undefined,
            }),
        },
        { label: t("widget.openAllocate"), onClick: allocate, everybody: true },
        { label: t("widget.openReport"), onClick: report, everybody: true },
      ]}
      header={header}
      groupLabel={(value) =>
        value === "rule"
          ? t("widget.rulesSection")
          : t("widget.dimensionsSection")
      }
      renderCell={(column, value, row) => {
        if (column === "isActive") {
          return (
            <StatusPill
              status={value === "active" ? "active" : "inactive"}
              variant={value === "active" ? "success" : "muted"}
              label={t(
                value === "active" ? "widget.active" : "widget.inactive",
              )}
            />
          );
        }
        if (row.kind === "rule" && (value === null || value === undefined)) {
          if (column === "account") {
            return t("widget.anyAccount");
          }
        }
        return undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}

export function DimensionsManageWidget(): JSX.Element {
  const data = useWidgetValue<typeof definitions.GET>();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const interactive = useWidgetIsInteractive();
  const onPick =
    usePickerCallback<DimensionsListResponse["dimensions"][number]>();
  const dimensions = data?.dimensions ?? [];
  return (
    <>
      <CollectionResult
        title={t("widget.dimensionsSection")}
        description={t("manage.description")}
        empty={t("widget.noDimensions")}
        emptyHint={t("widget.noDimensionsHint")}
        rows={dimensions
          .filter((row) => !onPick || row.isActive)
          .map((row) => ({
            id: row.id,
            title: row.name,
            facts: [
              row.code,
              t(`dimensionType.${row.dimensionType}`),
              row.description,
            ],
            onClick: interactive && onPick ? () => onPick(row) : undefined,
          }))}
      />
      {!onPick && (
        <CollectionResult
          title={t("widget.rulesSection")}
          description=""
          empty={t("widget.noRules")}
          emptyHint=""
          rows={(data?.rules ?? []).map((row) => ({
            id: row.id,
            title: row.dimensionName,
            facts: [
              row.accountCode,
              row.accountName,
              row.keywordPattern,
              String(row.priority),
            ],
          }))}
        />
      )}
    </>
  );
}
