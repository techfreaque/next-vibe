"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import { RecordCompactRow } from "next-vibe/unified-ui/templates/record/compact-row";
import type { JSX, ReactNode } from "react";

import {
  type MutualOffsetStatus,
  mutualOffsetStatusLabelKey,
  mutualOffsetStatusVariant,
} from "../enum";
import { formatCentsDecimal, suggestAllocations } from "../shared/model";
import type definition from "./definition";

type EligibleCandidate =
  (typeof definition.GET.types.ResponseOutput)["eligibleCounterparties"][number];

/** A new offset, filled with the largest possible amount for a business. */
function useCreateOffset(): (candidate?: EligibleCandidate) => void {
  const data = useWidgetValue<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  return (candidate) => {
    void Promise.all([
      import("../create/definition"),
      import("../[offsetId]/definition"),
    ]).then(([{ default: create }, { default: record }]) =>
      push(create.POST, {
        data: {
          companyId: data?.selectedCompanyId ?? undefined,
          offsetDate: new Date().toISOString().slice(0, 10),
          ...(candidate && {
            counterpartyName: candidate.counterpartyName,
            counterpartyTaxId: candidate.counterpartyTaxId ?? undefined,
            currency: candidate.currency,
            ...suggestAllocations(candidate),
          }),
        },
        replaceOnSuccess: {
          endpoint: record.GET,
          getUrlPathParams: ({ id }) => ({ offsetId: id }),
        },
      }),
    );
  };
}

function OffsetStatus({ status }: { status: MutualOffsetStatus }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  return (
    <StatusPill
      status={status}
      label={t(mutualOffsetStatusLabelKey(status))}
      variant={mutualOffsetStatusVariant(status)}
    />
  );
}

/** Businesses that owe the company money while it owes them money too. */
function EligibleBusinesses(): JSX.Element | null {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const create = useCreateOffset();
  if (!data?.eligibleCounterparties.length) {
    return null;
  }
  return (
    <SectionGroup
      className="my-3"
      title={t("list.widget.eligibleHeading")}
      subtitle={t("list.widget.eligibleSubtitle")}
    >
      <Div className="flex flex-col divide-y">
        {data.eligibleCounterparties.map((candidate) => {
          const money = (cents: number): string =>
            formatMoney(formatCentsDecimal(cents), candidate.currency, locale);
          return (
            <RecordCompactRow
              key={candidate.key}
              title={candidate.counterpartyName}
              amount={money(candidate.maxOffsettableCents)}
              details={
                <>
                  <Span>
                    {`${t("list.widget.openReceivables")}: ${money(candidate.totalReceivableOpenCents)}`}
                  </Span>
                  <Span>
                    {`${t("list.widget.openPayables")}: ${money(candidate.totalPayableOpenCents)}`}
                  </Span>
                </>
              }
              action={
                interactive && data.canManage ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => create(candidate)}
                  >
                    {t("list.widget.createFromCounterparty")}
                  </Button>
                ) : undefined
              }
            />
          );
        })}
      </Div>
    </SectionGroup>
  );
}

export function MutualOffsetListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const create = useCreateOffset();
  const rows = new Map(data?.offsets.map((row) => [row.id, row]));
  return (
    <CollectionButtons
      allowed={data?.canManage === true}
      main={{
        label: t("list.widget.createOffset"),
        onClick: () => create(),
      }}
      header={<EligibleBusinesses />}
      renderCell={(...[column, , { id }]) => {
        const row = typeof id === "string" ? rows.get(id) : undefined;
        return row && column === "status" ? (
          <OffsetStatus status={row.status} />
        ) : undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}

function pill(status: MutualOffsetStatus): JSX.Element {
  return <OffsetStatus status={status} />;
}

/** The offsets as an answer in a chat; the app shows the shared list. */
export function MutualOffsetListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const offsets = useWidgetValue<typeof definition.GET>()?.offsets ?? [];
  return (
    <CollectionResult
      title={t("list.titleShort")}
      description={t("list.description")}
      empty={t("list.widget.emptyTitle")}
      emptyHint={t("list.widget.emptyMessage")}
      rows={offsets.map((row) => ({
        id: row.id,
        title: row.counterpartyName,
        facts: [
          row.offsetNumber,
          formatDocDate(row.offsetDate, locale),
          formatMoney(row.total, row.currency, locale),
        ],
        badges: pill(row.status),
      }))}
    />
  );
}
