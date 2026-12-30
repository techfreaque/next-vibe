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
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { type JSX, type ReactNode, useState } from "react";

import { OpportunityStatus } from "../../enum";
import { opportunityTone } from "../shared/status";
import type definition from "./definition";
import type { CrmPipelineResponseOutput } from "./definition";

type Opportunity = CrmPipelineResponseOutput["opportunities"][number];

function useCreateInquiry(companyId: string | null | undefined): () => void {
  const navigation = useWidgetNavigation();
  return () => {
    void import("../create/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.POST, {
        data: companyId ? { companyId } : undefined,
      }),
    );
  };
}

export function CrmPipelineControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const create = useCreateInquiry(data?.selectedCompanyId);
  return (
    <CollectionButtons
      allowed={data?.canWrite}
      main={{ label: t("inquiry.newInquiry"), onClick: create }}
    >
      {children}
    </CollectionButtons>
  );
}

export function CrmPipelineWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const onPick = usePickerCallback<{ id: string; title: string }>();
  const [mode, setMode] = useState<"kanban" | "list">("list");
  const companyId = data?.selectedCompanyId ?? form?.watch("companyId");
  const mine = form?.watch("mine") === true;
  const status = form?.watch("status");

  const open = (opportunity: Opportunity): void => {
    if (onPick) {
      onPick({ id: opportunity.id, title: opportunity.title });
      navigation.pop();
      return;
    }
    void import("../[opportunityId]/get/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.GET, {
          urlPathParams: { opportunityId: opportunity.id },
        }),
    );
  };
  const create = useCreateInquiry(companyId);
  const money = (amount: number | null, currency: string): string =>
    amount === null ? "" : formatMoney(amount, currency, locale);
  const totals = (rows: CrmPipelineResponseOutput["revenueTotals"]): string =>
    rows
      .map((row) => formatMoney(row.amount, row.currency, locale))
      .join(" · ");
  const activity = (opportunity: Opportunity): JSX.Element => (
    <Span
      className={cn(
        "text-xs tabular-nums",
        opportunity.nextActivityOverdue
          ? "font-medium text-destructive"
          : "text-muted-foreground",
      )}
    >
      {opportunity.nextActivityDate
        ? formatDocDate(opportunity.nextActivityDate, locale)
        : t("opportunityList.widget.noActivity")}
    </Span>
  );
  const titleButton = (opportunity: Opportunity): JSX.Element =>
    interactive ? (
      <Button
        type="button"
        variant="link"
        className="h-auto justify-start p-0 text-left font-semibold whitespace-normal"
        onClick={() => open(opportunity)}
      >
        {opportunity.title}
      </Button>
    ) : (
      <Span className="font-semibold">{opportunity.title}</Span>
    );
  const statusPill = (opportunity: Opportunity): JSX.Element | null =>
    opportunity.status === OpportunityStatus.OPEN ? null : (
      <StatusPill
        status={opportunity.status}
        variant={opportunityTone(opportunity.status)}
        label={t(opportunity.status)}
      />
    );
  const card = (opportunity: Opportunity): JSX.Element => (
    <Div
      key={opportunity.id}
      className="flex min-w-0 flex-col gap-1 rounded-md border bg-card p-2 text-sm"
    >
      {titleButton(opportunity)}
      {opportunity.customer && (
        <Span className="text-muted-foreground [overflow-wrap:anywhere]">
          {opportunity.customer}
        </Span>
      )}
      <Div className="flex flex-wrap items-center justify-between gap-1">
        <Span className="tabular-nums">
          {money(opportunity.expectedRevenue, opportunity.currency)}
        </Span>
        <Span className="text-xs tabular-nums text-muted-foreground">
          {opportunity.probability} %
        </Span>
      </Div>
      <Div className="flex flex-wrap items-center justify-between gap-1">
        {activity(opportunity)}
        {statusPill(opportunity)}
      </Div>
    </Div>
  );

  const opportunities = data?.opportunities ?? [];
  const stages = data?.stages ?? [];
  const kanban = (
    <Div className="flex min-w-0 flex-row gap-3 overflow-x-auto pb-2">
      {stages.map((stage) => {
        const cards = opportunities.filter((row) => row.stageId === stage.id);
        const sum = cards.reduce(
          (acc, row) => acc + (row.expectedRevenue ?? 0),
          0,
        );
        const currency = cards[0]?.currency;
        return (
          <Div
            key={stage.id}
            className={cn(
              "flex shrink-0 flex-col gap-2",
              stage.isFolded ? "w-40" : "w-64",
            )}
          >
            <Div className="flex flex-row items-baseline justify-between gap-2 border-b pb-1">
              <Span className="truncate text-sm font-semibold">
                {stage.name}
              </Span>
              <Span className="text-xs tabular-nums text-muted-foreground">
                {data?.stageCounts[stage.name] ?? cards.length}
              </Span>
            </Div>
            {currency && (
              <Span className="text-xs tabular-nums text-muted-foreground">
                {formatMoney(sum, currency, locale)}
              </Span>
            )}
            {!stage.isFolded && cards.map(card)}
          </Div>
        );
      })}
    </Div>
  );
  const titleCell = (opportunity: Opportunity): JSX.Element => (
    <Div className="flex min-w-0 flex-col items-start gap-0.5">
      {titleButton(opportunity)}
      <Span className="text-sm text-muted-foreground">
        {opportunity.customer ?? ""}
      </Span>
    </Div>
  );
  const stageCell = (opportunity: Opportunity): JSX.Element => (
    <Div className="flex flex-wrap items-center gap-1">
      <Span>{opportunity.stageName}</Span>
      {statusPill(opportunity)}
    </Div>
  );
  const rows = opportunities.map((opportunity) => ({
    id: opportunity.id,
    cells: {
      title: titleCell(opportunity),
      stage: stageCell(opportunity),
      revenue: money(opportunity.expectedRevenue, opportunity.currency),
      probability: `${opportunity.probability} %`,
      close: opportunity.expectedCloseDate
        ? formatDocDate(opportunity.expectedCloseDate, locale)
        : "",
      owner: opportunity.ownerName ?? "",
      activity: activity(opportunity),
    },
  }));
  const compact = (
    <Div className="flex flex-col gap-2">{opportunities.map(card)}</Div>
  );
  const title = t("opportunityList.title");

  return (
    <WidgetShell layout={onPick ? "compact" : "page"}>
      {!onPick && (
        <WidgetHeader
          size="page"
          title={title}
          subtitle={
            data && data.revenueTotals.length > 0
              ? `${t("opportunityList.widget.expected")} ${totals(data.revenueTotals)} · ${t("opportunityList.widget.weighted")} ${totals(data.weightedTotals)}`
              : undefined
          }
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
            interactive &&
            data?.canWrite && (
              <Button type="button" size="sm" onClick={create}>
                {t("inquiry.newInquiry")}
              </Button>
            )
          }
        />
      )}
      {interactive && !onPick && (
        <Div className="flex flex-wrap items-center gap-1">
          <Button
            type="button"
            size="sm"
            variant={mine ? "secondary" : "ghost"}
            aria-pressed={mine}
            onClick={() =>
              form?.setValue("mine", mine ? undefined : true, {
                shouldDirty: true,
              })
            }
          >
            {t("opportunityList.widget.presetMine")}
          </Button>
          {[OpportunityStatus.WON, OpportunityStatus.LOST].map((value) => (
            <Button
              key={value}
              type="button"
              size="sm"
              variant={status === value ? "secondary" : "ghost"}
              aria-pressed={status === value}
              onClick={() =>
                form?.setValue("status", status === value ? undefined : value, {
                  shouldDirty: true,
                })
              }
            >
              {t(value)}
            </Button>
          ))}
          <Div className="ms-auto flex gap-1">
            <Button
              type="button"
              size="sm"
              variant={mode === "kanban" ? "secondary" : "ghost"}
              aria-pressed={mode === "kanban"}
              onClick={() => setMode("kanban")}
            >
              {t("opportunityList.widget.kanban")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={mode === "list" ? "secondary" : "ghost"}
              aria-pressed={mode === "list"}
              onClick={() => setMode("list")}
            >
              {t("opportunityList.widget.list")}
            </Button>
          </Div>
        </Div>
      )}
      {response?.success === false ? (
        <EmptyBlock title={response.message} />
      ) : data === undefined ? (
        <LoadingBlock />
      ) : data.selectedCompanyId === null ? (
        <EmptyBlock title={t("opportunityList.widget.noCompany")} />
      ) : opportunities.length === 0 ? (
        <EmptyBlock
          title={t("opportunityList.widget.empty")}
          message={t("opportunityList.widget.emptyHint")}
          action={
            interactive && data.canWrite
              ? { label: t("inquiry.newInquiry"), onClick: create }
              : undefined
          }
        />
      ) : mode === "kanban" && !onPick ? (
        kanban
      ) : (
        <RecordTable
          label={title}
          columns={[
            { id: "title", label: t("response.title") },
            { id: "stage", label: t("response.stageName") },
            {
              id: "revenue",
              label: t("response.expectedRevenue"),
              numeric: true,
            },
            {
              id: "probability",
              label: t("response.probability"),
              numeric: true,
            },
            { id: "close", label: t("response.expectedCloseDate") },
            { id: "owner", label: t("response.ownerName") },
            { id: "activity", label: t("response.nextActivityDate") },
          ]}
          rows={rows}
          compact={compact}
        />
      )}
    </WidgetShell>
  );
}
