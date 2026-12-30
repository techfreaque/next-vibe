"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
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
} from "next-vibe/unified-ui/_shared/format-money";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { VendorCreditStatusDB } from "../enum";
import { vendorCreditStatus } from "../status";
import type definition from "./definition";
import type { VendorCreditListResponseOutput } from "./definition";

type Note = VendorCreditListResponseOutput["notes"][number];

export function VendorCreditListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const read = useWidgetEndpointMutations()?.read;
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const onPick = usePickerCallback<{ id: string; creditNoteNumber: string }>();
  const filter = form?.watch("status");
  const companyId = data?.selectedCompanyId ?? form?.watch("companyId");

  const open = (note: Note): void => {
    if (onPick) {
      onPick({ id: note.id, creditNoteNumber: note.creditNoteNumber });
      navigation.pop();
      return;
    }
    void import("../[creditNoteId]/get/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.GET, {
          urlPathParams: { creditNoteId: note.id },
        }),
    );
  };
  const create = (): void => {
    void import("../create/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.POST, {
        data: companyId ? { companyId } : undefined,
      }),
    );
  };
  const noteCell = (note: Note): JSX.Element => (
    <Div className="flex min-w-0 flex-col items-start gap-0.5">
      {interactive ? (
        <Button
          type="button"
          variant="link"
          className="h-auto justify-start p-0 text-left font-semibold"
          onClick={() => open(note)}
        >
          {note.creditNoteNumber}
        </Button>
      ) : (
        <Span className="font-semibold">{note.creditNoteNumber}</Span>
      )}
      <Span className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
        {note.supplierName}
      </Span>
    </Div>
  );
  const statusCell = (note: Note): JSX.Element => {
    const state = vendorCreditStatus(note.status, t);
    return (
      <StatusPill
        status={note.status}
        label={state.label}
        variant={state.variant}
      />
    );
  };
  const notes = data?.notes ?? [];
  const rows = notes.map((note) => ({
    id: note.id,
    cells: {
      note: noteCell(note),
      date: formatDocDate(note.issueDate, locale),
      total: formatMoney(note.total, note.currency, locale),
      remaining: formatMoney(note.remaining, note.currency, locale),
      status: statusCell(note),
    },
  }));
  const compact = (
    <Div className="divide-y rounded-sm border">
      {notes.map((note) => (
        <Div key={note.id} className="flex flex-col gap-2 px-3 py-2 text-sm">
          <Div className="flex items-start justify-between gap-3">
            {noteCell(note)}
            <Span className="shrink-0 font-medium tabular-nums">
              {formatMoney(note.total, note.currency, locale)}
            </Span>
          </Div>
          <Div className="flex flex-wrap items-center justify-between gap-2">
            {statusCell(note)}
            <Span className="text-muted-foreground">
              {t("response.remaining")}:{" "}
              {formatMoney(note.remaining, note.currency, locale)}
            </Span>
          </Div>
        </Div>
      ))}
    </Div>
  );
  const ready = data !== undefined && !read?.isLoadingFresh;
  const title = t("list.title");

  return (
    <WidgetShell layout={onPick ? "compact" : "page"}>
      {!onPick && (
        <WidgetHeader
          size="page"
          title={title}
          subtitle={ready ? `${data.total} ${t("response.count")}` : undefined}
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
                {t("get.widget.back")}
              </Button>
            )
          }
          actions={
            interactive &&
            data?.canWrite && (
              <Button type="button" size="sm" onClick={create}>
                {t("list.widget.create")}
              </Button>
            )
          }
        />
      )}
      {!onPick && interactive && (
        <Div className="flex flex-wrap items-center gap-1">
          {[undefined, ...VendorCreditStatusDB].map((value) => (
            <Button
              type="button"
              key={value ?? "all"}
              aria-pressed={value === filter}
              variant={value === filter ? "secondary" : "ghost"}
              size="sm"
              onClick={() =>
                form?.setValue("status", value, { shouldDirty: true })
              }
            >
              {value
                ? vendorCreditStatus(value, t).label
                : t("fields.status.placeholder")}
            </Button>
          ))}
        </Div>
      )}
      {!onPick && data?.dashboardView && (
        <SenseDashboardWidget inline filters={<></>} />
      )}
      {response?.success === false ? (
        <EmptyBlock title={response.message} />
      ) : !ready ? (
        <LoadingBlock />
      ) : rows.length === 0 ? (
        <EmptyBlock
          title={t(filter ? "list.widget.noMatch" : "list.widget.empty")}
          message={filter ? undefined : t("create.description")}
        />
      ) : (
        <RecordTable
          label={title}
          columns={[
            { id: "note", label: t("response.creditNoteNumber") },
            { id: "date", label: t("response.issueDate") },
            { id: "total", label: t("response.total"), numeric: true },
            { id: "remaining", label: t("response.remaining"), numeric: true },
            { id: "status", label: t("response.status") },
          ]}
          rows={rows}
          compact={compact}
        />
      )}
    </WidgetShell>
  );
}
