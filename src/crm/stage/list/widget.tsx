"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ArrowDown } from "next-vibe/ui/components/icons/ArrowDown";
import { ArrowUp } from "next-vibe/ui/components/icons/ArrowUp";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetEndpointMutations,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { type JSX, useState } from "react";

import type definition from "./definition";
import type { CrmStageListResponseOutput } from "./definition";

type Stage = CrmStageListResponseOutput["stages"][number];

export function CrmStageListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const read = useWidgetEndpointMutations()?.read;
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const interactive = useWidgetIsInteractive();
  const [moving, setMoving] = useState(false);
  const companyId = data?.selectedCompanyId ?? undefined;
  const stages = data?.stages ?? [];
  const canWrite = interactive && data?.canWrite === true;

  const create = (): void => {
    void import("../create/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.POST, {
        data: companyId ? { companyId } : undefined,
        renderInModal: true,
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const edit = (stage: Stage): void => {
    void import("../[stageId]/update/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.PATCH, {
          urlPathParams: { stageId: stage.id },
          data: {
            name: stage.name,
            probability: stage.probability,
            isWonStage: stage.isWonStage,
            isFolded: stage.isFolded,
          },
          renderInModal: true,
          popNavigationOnSuccess: 1,
        }),
    );
  };
  const archive = (stage: Stage): void => {
    void import("../[stageId]/archive/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.POST, {
          urlPathParams: { stageId: stage.id },
          renderInModal: true,
          popNavigationOnSuccess: 1,
        }),
    );
  };
  const move = (index: number, offset: -1 | 1): void => {
    const target = index + offset;
    if (!companyId || target < 0 || target >= stages.length) {
      return;
    }
    const ids = stages.map((stage) => stage.id);
    [ids[index], ids[target]] = [ids[target] ?? "", ids[index] ?? ""];
    setMoving(true);
    void import("../reorder/definition")
      .then(({ default: endpoint }) =>
        apiClient.mutate(
          endpoint.POST,
          logger,
          user,
          { companyId, stageIds: ids },
          undefined,
          locale,
        ),
      )
      .then(async () => {
        await read?.refetch?.();
        setMoving(false);
        return undefined;
      });
  };

  const nameCell = (stage: Stage): JSX.Element => (
    <Div className="flex min-w-0 flex-wrap items-center gap-1.5">
      <Span className="font-medium [overflow-wrap:anywhere]">{stage.name}</Span>
      {stage.isWonStage && (
        <StatusPill
          status="won"
          variant="success"
          label={t("stageList.widget.wonBadge")}
        />
      )}
      {stage.isFolded && (
        <StatusPill
          status="folded"
          variant="muted"
          label={t("stageList.widget.foldedBadge")}
        />
      )}
    </Div>
  );
  const actionsCell = (stage: Stage, index: number): JSX.Element | null =>
    canWrite ? (
      <Div className="flex flex-wrap justify-end gap-1">
        <Button
          type="button"
          size="icon"
          variant="ghost"
          disabled={moving || index === 0}
          aria-label={t("stageList.widget.moveUp")}
          onClick={() => move(index, -1)}
        >
          <ArrowUp className="size-4" />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          disabled={moving || index === stages.length - 1}
          aria-label={t("stageList.widget.moveDown")}
          onClick={() => move(index, 1)}
        >
          <ArrowDown className="size-4" />
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => edit(stage)}
        >
          {t("stageList.widget.edit")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="text-destructive"
          disabled={stage.openCount > 0}
          onClick={() => archive(stage)}
        >
          {t("stageList.widget.archive")}
        </Button>
      </Div>
    ) : null;

  const rows = stages.map((stage, index) => ({
    id: stage.id,
    cells: {
      name: nameCell(stage),
      probability: `${stage.probability} %`,
      open: String(stage.openCount),
      actions: actionsCell(stage, index),
    },
  }));
  const compact = (
    <Div className="divide-y rounded-sm border">
      {stages.map((stage, index) => (
        <Div key={stage.id} className="flex flex-col gap-2 px-3 py-2 text-sm">
          <Div className="flex items-start justify-between gap-3">
            {nameCell(stage)}
            <Span className="shrink-0 tabular-nums">{stage.probability} %</Span>
          </Div>
          <Span className="text-muted-foreground">
            {t("stageList.widget.openCount", { count: stage.openCount })}
          </Span>
          {actionsCell(stage, index)}
        </Div>
      ))}
    </Div>
  );
  const title = t("stageList.title");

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
            <Button type="button" size="sm" onClick={create}>
              {t("stageList.widget.add")}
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
            {
              id: "probability",
              label: t("response.probability"),
              numeric: true,
            },
            { id: "open", label: t("response.openCount"), numeric: true },
            { id: "actions", label: "" },
          ]}
          rows={rows}
          compact={compact}
          empty={{ title: t("stageList.widget.empty") }}
        />
      )}
    </WidgetShell>
  );
}
