"use client";

import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { RecordCompactRow } from "next-vibe/unified-ui/templates/record/compact-row";
import type { JSX, ReactNode } from "react";

import {
  cellPill,
  documentVariant,
  milestoneVariant,
} from "../shared/widget-parts";
import type definition from "./definition";

type Contract = (typeof definition.GET)["types"]["ResponseOutput"];

/** A titled part of the contract with its own action, one line when empty. */
export function ContractSection({
  title,
  action,
  empty,
  children,
}: {
  title: string;
  action?: ReactNode;
  /** Shown instead of the content. */
  empty?: string | false;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div className="flex min-w-0 flex-col gap-2">
      <Div className="flex min-w-0 flex-row items-end justify-between gap-3 border-b pb-1.5">
        <P className="text-base font-semibold">{title}</P>
        {action}
      </Div>
      {empty ? (
        <P className="py-1 text-sm text-muted-foreground">{empty}</P>
      ) : (
        children
      )}
    </Div>
  );
}

export function AgreedPrices({
  prices,
  currency,
}: {
  prices: Contract["prices"];
  currency: string;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const amount = (price: Contract["prices"][number]): string =>
    `${formatMoney(price.unitPrice, currency, locale)}${price.unit ? ` / ${price.unit}` : ""}`;
  return (
    <RecordTable
      label={t("fields.prices")}
      compact={prices.map((price) => (
        <RecordCompactRow
          key={price.id}
          title={price.description}
          amount={amount(price)}
        />
      ))}
      columns={[
        { id: "item", label: t("fields.item") },
        { id: "price", label: t("fields.unitPrice"), numeric: true },
      ]}
      rows={prices.map((price) => ({
        id: price.id,
        cells: { item: price.description, price: amount(price) },
      }))}
    />
  );
}

export function ContractMilestones({
  milestones,
  currency,
  action,
  onOpen,
}: {
  milestones: Contract["milestones"];
  currency: string;
  action: (row: Contract["milestones"][number]) => ReactNode;
  onOpen: (row: Contract["milestones"][number]) => (() => void) | undefined;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const due = (row: Contract["milestones"][number]): string =>
    row.dueDate
      ? `${formatDocDate(row.dueDate, locale)}${row.overdue ? ` (${t("detail.overdue")})` : ""}`
      : "";
  const amount = (row: Contract["milestones"][number]): string =>
    row.amount ? formatMoney(row.amount, currency, locale) : "";
  const status = (row: Contract["milestones"][number]): JSX.Element =>
    cellPill(row.status, t(row.status), milestoneVariant(row.status));
  return (
    <RecordTable
      label={t("fields.milestones")}
      compact={milestones.map((row) => (
        <RecordCompactRow
          key={row.id}
          title={row.title}
          amount={amount(row)}
          onOpen={onOpen(row)}
          details={
            <>
              {status(row)}
              {row.dueDate ? <Span>{due(row)}</Span> : null}
              {row.documentNumber ? <Span>{row.documentNumber}</Span> : null}
            </>
          }
          action={action(row)}
        />
      ))}
      columns={[
        { id: "title", label: t("fields.milestoneTitle") },
        { id: "due", label: t("fields.dueDate") },
        { id: "status", label: t("fields.status") },
        { id: "document", label: t("priceCheck.document") },
        { id: "amount", label: t("fields.amount"), numeric: true },
        { id: "action", label: "", numeric: true },
      ]}
      rows={milestones.map((row) => ({
        id: row.id,
        onOpen: onOpen(row),
        cells: {
          title: row.title,
          due: due(row),
          status: status(row),
          document: row.documentNumber ?? "",
          amount: amount(row),
          action: action(row),
        },
      }))}
    />
  );
}

export function ContractDocuments({
  documents,
  onOpen,
}: {
  documents: Contract["documents"];
  onOpen: (row: Contract["documents"][number]) => void;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const name = (row: Contract["documents"][number]): string =>
    [t(row.documentType), row.number].filter(Boolean).join(" ");
  const state = (row: Contract["documents"][number]): JSX.Element =>
    cellPill(row.state, t(row.state), documentVariant(row.state));
  const date = (row: Contract["documents"][number]): string =>
    row.date ? formatDocDate(row.date, locale) : "";
  const total = (row: Contract["documents"][number]): string =>
    formatMoney(row.total, row.currency, locale);
  return (
    <RecordTable
      label={t("fields.documents")}
      compact={documents.map((row) => (
        <RecordCompactRow
          key={row.documentId}
          title={name(row)}
          amount={total(row)}
          onOpen={(): void => onOpen(row)}
          details={
            <>
              {state(row)}
              <Span>{date(row)}</Span>
            </>
          }
        />
      ))}
      columns={[
        { id: "document", label: t("priceCheck.document") },
        { id: "date", label: t("priceCheck.date") },
        { id: "state", label: t("fields.status") },
        { id: "total", label: t("detail.total"), numeric: true },
      ]}
      rows={documents.map((row) => ({
        id: row.documentId,
        onOpen: (): void => onOpen(row),
        cells: {
          document: name(row),
          date: date(row),
          state: state(row),
          total: total(row),
        },
      }))}
    />
  );
}

/** What happened to the contract, newest first as the server sends it. */
export function ContractHistory({
  revisions,
}: {
  revisions: Contract["revisions"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  return (
    <Div className="flex min-w-0 flex-col">
      {revisions.map((revision) => (
        <Div
          key={`${revision.changedAt}:${revision.event}`}
          className="flex min-w-0 flex-col gap-0.5 border-b py-2 text-sm last:border-b-0"
        >
          <Span className="font-medium">{revision.event}</Span>
          <Span className="text-muted-foreground">
            {[
              formatDocDate(revision.changedAt, locale),
              revision.changedBy,
              `${t("fields.version")} ${revision.version}`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </Span>
          {revision.note ? <Span>{revision.note}</Span> : null}
        </Div>
      ))}
    </Div>
  );
}
