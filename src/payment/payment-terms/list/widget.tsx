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
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type definition from "./definition";
import type { PaymentTermsListResponseOutput } from "./definition";

type Term = PaymentTermsListResponseOutput["terms"][number];

export function PaymentTermsListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const interactive = useWidgetIsInteractive();
  const onPick = usePickerCallback<{ id: string; name: string }>();
  const companyId = data?.selectedCompanyId ?? undefined;
  const terms = data?.terms ?? [];
  const canWrite = interactive && data?.canWrite === true && !onPick;

  const create = (): void => {
    void import("../create/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.POST, {
        data: companyId ? { companyId } : undefined,
        renderInModal: true,
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const edit = (term: Term): void => {
    void import("../[termId]/update/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.PATCH, {
        urlPathParams: { termId: term.id },
        data: {
          name: term.name,
          note: term.note ?? undefined,
          lines: term.lines,
        },
        renderInModal: true,
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const archive = (term: Term): void => {
    void import("../[termId]/archive/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.POST, {
          urlPathParams: { termId: term.id },
          renderInModal: true,
          popNavigationOnSuccess: 1,
        }),
    );
  };
  const pick = (term: Term): void => {
    onPick?.({ id: term.id, name: term.name });
    navigation.pop();
  };

  const nameCell = (term: Term): JSX.Element => (
    <Div className="flex min-w-0 flex-wrap items-center gap-1.5">
      {onPick ? (
        <Button
          type="button"
          variant="link"
          className="h-auto justify-start p-0 text-left font-medium"
          onClick={() => pick(term)}
        >
          {term.name}
        </Button>
      ) : (
        <Span className="font-medium [overflow-wrap:anywhere]">
          {term.name}
        </Span>
      )}
      {term.isDefault && (
        <StatusPill
          status="standard"
          variant="muted"
          label={t("list.widget.standardBadge")}
        />
      )}
    </Div>
  );
  const actionsCell = (term: Term): JSX.Element | null =>
    canWrite ? (
      <Div className="flex flex-wrap justify-end gap-1">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => edit(term)}
        >
          {t("list.widget.edit")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="text-destructive"
          onClick={() => archive(term)}
        >
          {t("list.widget.archive")}
        </Button>
      </Div>
    ) : null;

  const rows = terms.map((term) => ({
    id: term.id,
    cells: {
      name: nameCell(term),
      summary: term.summary,
      actions: actionsCell(term),
    },
  }));
  const compact = (
    <Div className="divide-y rounded-sm border">
      {terms.map((term) => (
        <Div key={term.id} className="flex flex-col gap-1.5 px-3 py-2 text-sm">
          {nameCell(term)}
          <Span className="text-muted-foreground">{term.summary}</Span>
          {actionsCell(term)}
        </Div>
      ))}
    </Div>
  );
  const title = t("list.title");

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={title}
        subtitle={t("list.description")}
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
              {t("list.widget.add")}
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
            { id: "summary", label: t("response.summary") },
            { id: "actions", label: "" },
          ]}
          rows={rows}
          compact={compact}
          empty={{ title: t("list.widget.empty") }}
        />
      )}
    </WidgetShell>
  );
}
