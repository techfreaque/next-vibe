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
import { formatQuantity } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import { ControlPanelNewButton } from "next-vibe/unified-ui/templates/control-panel";
import type { JSX, ReactNode } from "react";

import type definition from "./definition";
import type { ReorderRuleListResponseOutput } from "./definition";

type Rule = ReorderRuleListResponseOutput["rules"][number];

/** Opens the set-rule form: empty for a new rule, prefilled to edit or remove one. */
export function useOpenReorderRule(): (rule?: Rule, remove?: boolean) => void {
  const navigation = useWidgetNavigation();
  return (rule, remove = false): void => {
    void import("../set/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.POST, {
        data: rule
          ? {
              warehouseId: rule.warehouseId,
              productId: rule.productId,
              reorderPoint: remove ? null : rule.reorderPoint,
              reorderQuantity: remove ? null : rule.reorderQuantity,
            }
          : undefined,
        renderInModal: true,
        popNavigationOnSuccess: 1,
      }),
    );
  };
}

/** The collection view's "Add rule" button. */
export function ReorderRuleCollectionControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const open = useOpenReorderRule();
  const canWrite = interactive && data?.canWrite === true;
  return (
    <CollectionSlots
      buttons={
        canWrite ? (
          <ControlPanelNewButton
            locale={locale}
            label={t("reorderRuleList.widget.add")}
            onClick={() => open()}
          />
        ) : undefined
      }
    >
      {children}
    </CollectionSlots>
  );
}

export function ReorderRuleListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const rules = data?.rules ?? [];
  const canWrite = interactive && data?.canWrite === true;

  const open = useOpenReorderRule();

  const nameCell = (rule: Rule): JSX.Element => (
    <Div className="flex min-w-0 flex-col gap-0.5">
      <Div className="flex min-w-0 flex-wrap items-center gap-1.5">
        <Span className="font-medium [overflow-wrap:anywhere]">
          {rule.productName}
        </Span>
        {rule.belowMinimum && (
          <StatusPill
            status="below"
            variant="warning"
            label={t("reorderRuleList.widget.below")}
          />
        )}
      </Div>
      <Span className="text-xs text-muted-foreground">
        {[rule.sku, rule.warehouseName].filter(Boolean).join(" · ")}
      </Span>
    </Div>
  );
  const actionsCell = (rule: Rule): JSX.Element | null =>
    canWrite ? (
      <Div className="flex flex-wrap justify-end gap-1">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => open(rule)}
        >
          {t("reorderRuleList.widget.edit")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="text-destructive"
          onClick={() => open(rule, true)}
        >
          {t("reorderRuleList.widget.remove")}
        </Button>
      </Div>
    ) : null;

  const rows = rules.map((rule) => ({
    id: rule.id,
    cells: {
      name: nameCell(rule),
      onHand: formatQuantity(rule.onHand, locale),
      min: formatQuantity(rule.reorderPoint, locale),
      qty:
        rule.reorderQuantity === null
          ? "-"
          : formatQuantity(rule.reorderQuantity, locale),
      actions: actionsCell(rule),
    },
  }));
  const compact = (
    <Div className="divide-y rounded-sm border">
      {rules.map((rule) => (
        <Div key={rule.id} className="flex flex-col gap-2 px-3 py-2 text-sm">
          {nameCell(rule)}
          <Span className="text-muted-foreground tabular-nums">
            {[
              `${t("response.onHand")} ${formatQuantity(rule.onHand, locale)}`,
              `${t("response.reorderPoint")} ${formatQuantity(rule.reorderPoint, locale)}`,
              rule.reorderQuantity === null
                ? null
                : `${t("response.reorderQuantity")} ${formatQuantity(rule.reorderQuantity, locale)}`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </Span>
          {actionsCell(rule)}
        </Div>
      ))}
    </Div>
  );
  const title = t("reorderRuleList.title");

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={title}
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
            <Button type="button" size="sm" onClick={() => open()}>
              {t("reorderRuleList.widget.add")}
            </Button>
          )
        }
      />
      {response?.success === false ? (
        <EmptyBlock title={response.message} />
      ) : data === undefined ? (
        <LoadingBlock />
      ) : data.selectedCompanyId === null ? (
        <EmptyBlock title={t("reorderRuleList.widget.noCompany")} />
      ) : (
        <RecordTable
          label={title}
          columns={[
            { id: "name", label: t("response.productName") },
            { id: "onHand", label: t("response.onHand"), numeric: true },
            { id: "min", label: t("response.reorderPoint"), numeric: true },
            {
              id: "qty",
              label: t("response.reorderQuantity"),
              numeric: true,
            },
            { id: "actions", label: "" },
          ]}
          rows={rows}
          compact={compact}
          empty={{ title: t("reorderRuleList.widget.empty") }}
        />
      )}
    </WidgetShell>
  );
}
