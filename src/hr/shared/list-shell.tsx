"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Input } from "next-vibe/ui/components/input";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetEndpointMutations,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetResponse,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  type ControlPanelPage,
  ControlPanelPager,
} from "next-vibe/unified-ui/templates/control-panel";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX, ReactNode } from "react";

import { scopedTranslation } from "../i18n";
import { HrBackButton } from "./widget-parts";

export interface HrListRow {
  id: string;
  title: string;
  subtitle?: string | null;
  cells: Readonly<Record<string, ReactNode>>;
  onOpen?: () => void;
  muted?: boolean;
  actions?: ReactNode;
}

/**
 * Page frame every HR list uses: header with "New", search, optional filter
 * chips, a table on wide screens and stacked rows on narrow ones.
 */
export function HrListShell({
  title,
  subtitle,
  createLabel,
  onCreate,
  search,
  onSearch,
  filters,
  loaded,
  columns,
  rows,
  emptyTitle,
  emptyHint,
  hint,
  paging,
  onPage,
  pickerMode = false,
}: {
  title: string;
  subtitle?: string;
  createLabel?: string;
  onCreate?: () => void;
  search?: string;
  onSearch?: (value: string) => void;
  filters?: ReactNode;
  loaded: boolean;
  columns: readonly { id: string; label: string; numeric?: boolean }[];
  rows: readonly HrListRow[];
  emptyTitle: string;
  emptyHint?: string;
  hint?: string;
  paging?: ControlPanelPage;
  onPage?: (page: number) => void;
  pickerMode?: boolean;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const interactive = useWidgetIsInteractive();
  const response = useWidgetResponse();
  const read = useWidgetEndpointMutations()?.read;

  const compact = (
    <Div className="divide-y rounded-sm border">
      {rows.map((row) => (
        <Div
          key={row.id}
          className={`flex flex-col gap-1 px-3 py-2 text-sm ${row.muted ? "opacity-70" : ""}`}
        >
          {interactive && row.onOpen ? (
            <Button
              type="button"
              variant={pickerMode ? "ghost" : "link"}
              className={
                pickerMode
                  ? "min-h-11 w-full justify-start text-left font-medium"
                  : "h-auto justify-start p-0 text-left font-semibold"
              }
              onClick={row.onOpen}
            >
              {row.title}
            </Button>
          ) : (
            <Span className="font-semibold">{row.title}</Span>
          )}
          {row.subtitle ? (
            <Span className="text-muted-foreground">{row.subtitle}</Span>
          ) : null}
          {interactive ? row.actions : null}
        </Div>
      ))}
    </Div>
  );

  return (
    <WidgetShell layout="page">
      {pickerMode ? null : (
        <WidgetHeader
          size="page"
          title={title}
          subtitle={subtitle}
          backButton={interactive ? <HrBackButton /> : undefined}
          actions={
            interactive && onCreate && createLabel ? (
              <Button type="button" size="sm" onClick={onCreate}>
                {createLabel}
              </Button>
            ) : undefined
          }
        />
      )}
      <FormAlertWidget field={{}} />
      {interactive && (onSearch || filters) ? (
        <Div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between">
          <Div className="flex flex-wrap gap-1">{filters}</Div>
          {onSearch ? (
            <Div className="w-full @2xl:max-w-xs">
              <Input
                type="text"
                aria-label={t("fields.search.label")}
                placeholder={t("fields.search.placeholder")}
                value={search ?? ""}
                onChangeText={onSearch}
              />
            </Div>
          ) : null}
        </Div>
      ) : null}
      {hint ? (
        <Span className="text-sm text-muted-foreground">{hint}</Span>
      ) : null}
      {response?.success === false ? (
        <EmptyBlock
          title={response.message}
          action={
            interactive && read
              ? { label: t("widget.retry"), onClick: () => void read.refetch() }
              : undefined
          }
        />
      ) : !loaded ? (
        <LoadingBlock message={t("widget.loading")} />
      ) : rows.length === 0 ? (
        <EmptyBlock
          size="page"
          title={emptyTitle}
          message={emptyHint}
          action={
            interactive && onCreate && createLabel
              ? { label: createLabel, onClick: onCreate }
              : undefined
          }
        />
      ) : pickerMode ? (
        compact
      ) : (
        <RecordTable
          label={title}
          columns={columns}
          rows={rows.map((row) => ({
            id: row.id,
            cells: row.cells,
            onOpen: interactive ? row.onOpen : undefined,
          }))}
          compact={compact}
        />
      )}
      {interactive &&
        paging &&
        onPage &&
        rows.length > 0 &&
        (!pickerMode || paging.total > paging.pageSizeApplied) && (
          <ControlPanelPager
            locale={locale}
            paging={paging}
            rowCount={rows.length}
            onPage={onPage}
            disabled={read?.isLoading}
          />
        )}
    </WidgetShell>
  );
}

/** Filter chips bound to one form field. */
export function HrFilterChips<TValue extends string>({
  values,
  current,
  label,
  onSelect,
}: {
  values: readonly TValue[];
  current: TValue | undefined;
  label: (value: TValue) => string;
  onSelect: (value: TValue) => void;
}): JSX.Element {
  return (
    <>
      {values.map((value) => (
        <Button
          key={value}
          type="button"
          size="sm"
          aria-pressed={current === value}
          variant={current === value ? "secondary" : "ghost"}
          onClick={() => onSelect(value)}
        >
          {label(value)}
        </Button>
      ))}
    </>
  );
}
