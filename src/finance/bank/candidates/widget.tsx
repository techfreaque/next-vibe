"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import { BankPageHeader } from "../page-header";
import { formatStatementMoney } from "../statement-display";
import type definition from "./definition";

export function BankCandidatesWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const form = useWidgetForm<typeof definition.GET>();
  const companyId = form.watch("companyId");
  const lineId = form.watch("lineId");
  const read = useWidgetEndpointMutations()?.read;
  const loadingLine = Boolean(lineId && (read?.isLoading || read?.isFetching));

  const openBankLines = (): void => {
    void import("../list/definition").then(({ default: routes }) =>
      push(routes.GET, { data: { companyId } }),
    );
  };

  if (!data) {
    return (
      <WidgetShell layout="page">
        <BankPageHeader
          title={t("candidates.title")}
          subtitle={t("candidates.description")}
        />
        {loadingLine && <LoadingBlock message={t("ui.review")} />}
        {interactive && !loadingLine && (
          <EmptyBlock
            size="compact"
            className="rounded-lg border border-dashed"
            title={t("ui.pickLineTitle")}
            message={t("ui.pickLineHint")}
            action={{
              label: t("ui.listAction"),
              onClick: openBankLines,
              variant: "outline",
            }}
          />
        )}
        <FormAlertWidget field={{}} />
      </WidgetShell>
    );
  }

  const { statementLine } = data;
  const selectCandidate = (journalLineId: string): void => {
    void (async (): Promise<void> => {
      const { default: match } = await import("../match/definition");
      push(match.POST, {
        renderInModal: false,
        popNavigationOnSuccess: 1,
        data: {
          companyId: data.selectedCompanyId,
          lineId: statementLine.id,
          journalLineId,
        },
      });
    })();
  };
  const openSplit = (): void => {
    void import("../split/definition").then(({ default: routes }) =>
      push(routes.POST, {
        renderInModal: false,
        popNavigationOnSuccess: 1,
        data: {
          companyId: data.selectedCompanyId,
          lineId: statementLine.id,
        },
      }),
    );
  };
  const followup = (action: "release" | "draft"): void => {
    void import("../followup/definition").then(({ default: routes }) =>
      push(routes.POST, {
        data: {
          companyId: data.selectedCompanyId,
          lineId: statementLine.id,
          action,
          expectedJournalLineId: data.matchedJournalLineId ?? undefined,
          expectedMatchedAt: data.matchedAt ?? undefined,
        },
      }),
    );
  };
  const openBill = (billId: string): void => {
    void import("@/payment/bill/[billId]/get/definition").then(
      ({ default: routes }) => push(routes.GET, { urlPathParams: { billId } }),
    );
  };
  const amount = formatStatementMoney(
    statementLine.amount,
    statementLine.currency,
    locale,
  );
  const statementDate = formatDocDate(statementLine.bookedDate, locale);
  const rows = data.matches.map((row) => {
    const date = formatDocDate(row.journalDate, locale);
    const exact = row.kind === undefined || row.kind === "exact";
    const sameDay = exact && date === statementDate;
    const adjustment = [
      row.fee
        ? `${t("statement.columns.feeAmount")} ${formatStatementMoney(row.fee, statementLine.currency, locale)}`
        : "",
      row.fx
        ? `${t("adjustment.fxDifference")} ${formatStatementMoney(row.fx, statementLine.currency, locale)}`
        : "",
    ]
      .filter(Boolean)
      .join(" · ");
    const match = exact ? t("ui.exactMatch") : adjustment;
    const dateCell = sameDay ? (
      <Div className="flex flex-col gap-1">
        <Span>{date}</Span>
        <Span className="text-xs font-medium text-success">
          {t("ui.sameDay")}
        </Span>
      </Div>
    ) : (
      date
    );
    const canOpen = interactive && data.canMatch;
    const onOpen = canOpen ? (): void => selectCandidate(row.id) : undefined;
    const matchButton = onOpen ? (
      <Button type="button" size="sm" variant="outline" onClick={onOpen}>
        {t("ui.matchRow")}
      </Button>
    ) : undefined;
    return {
      id: row.id,
      cells: {
        entryNumber: row.entryNumber,
        description: row.description,
        date: dateCell,
        match,
        action: matchButton,
      },
      onOpen,
      date,
      sameDay,
    };
  });
  return (
    <WidgetShell layout="page">
      <BankPageHeader
        title={t("candidates.title")}
        subtitle={t("candidates.description")}
      />
      <SectionGroup title={t("fields.line")}>
        <DetailGrid columns={3}>
          {statementLine.description &&
            statementLine.description !== statementLine.counterparty && (
              <DetailField
                label={t("fields.description")}
                value={statementLine.description}
              />
            )}
          <DetailField
            label={t("fields.bookedDate")}
            value={formatDocDate(statementLine.bookedDate, locale)}
          />
          <DetailField label={t("fields.amount")} value={amount} />
          {statementLine.nativeAmount && statementLine.nativeCurrency && (
            <DetailField
              label={t("statement.columns.nativeAmount")}
              value={formatStatementMoney(
                statementLine.nativeAmount,
                statementLine.nativeCurrency,
                locale,
              )}
            />
          )}
          {statementLine.feeAmount && statementLine.feeCurrency && (
            <DetailField
              label={t("statement.columns.feeAmount")}
              value={formatStatementMoney(
                statementLine.feeAmount,
                statementLine.feeCurrency,
                locale,
              )}
            />
          )}
          {statementLine.counterparty && (
            <DetailField
              label={t("statement.columns.counterparty")}
              value={statementLine.counterparty}
            />
          )}
        </DetailGrid>
      </SectionGroup>
      {interactive && data.canMatch && (
        <Div className="flex flex-wrap gap-2">
          {!data.matchedJournalLineId && !data.matchedAt && (
            <Button type="button" variant="outline" onClick={openSplit}>
              {t("split.openAction")}
            </Button>
          )}
          {(data.matchedJournalLineId || data.matchedAt) && (
            <Button
              type="button"
              variant="outline"
              onClick={() => followup("release")}
            >
              {t("adjustment.release")}
            </Button>
          )}
          {statementLine.supplierBillId ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (statementLine.supplierBillId) {
                  openBill(statementLine.supplierBillId);
                }
              }}
            >
              {t("adjustment.openDraft")}
            </Button>
          ) : (
            !data.matchedJournalLineId &&
            Number(statementLine.amount) < 0 && (
              <Button
                type="button"
                variant="outline"
                onClick={() => followup("draft")}
              >
                {t("adjustment.draft")}
              </Button>
            )
          )}
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {data.matchedJournalLineId || data.matchedAt ? (
        <>
          <ResultBanner variant="success" title={t("ui.alreadyMatched")} />
          {data.splits && data.splits.length > 0 && (
            <SectionGroup title={t("split.allocations")}>
              <RecordTable
                label={t("split.allocations")}
                columns={[
                  { id: "targetType", label: t("autoMatch.targetType") },
                  { id: "description", label: t("fields.description") },
                  { id: "amount", label: t("fields.amount"), numeric: true },
                ]}
                rows={data.splits.map((s) => ({
                  id: s.id,
                  cells: {
                    targetType: t(`split.types.${s.targetType}`),
                    description: s.description ?? s.targetId,
                    amount: formatStatementMoney(
                      s.amount,
                      statementLine.currency,
                      locale,
                    ),
                  },
                }))}
                compact={
                  <Div className="flex flex-col gap-2">
                    {data.splits.map((s) => (
                      <ListItem
                        key={s.id}
                        title={t(`split.types.${s.targetType}`)}
                        subtitle={s.description ?? s.targetId}
                        meta={formatStatementMoney(
                          s.amount,
                          statementLine.currency,
                          locale,
                        )}
                      />
                    ))}
                  </Div>
                }
              />
            </SectionGroup>
          )}
        </>
      ) : rows.length === 0 && (data.documentCandidates?.length ?? 0) === 0 ? (
        <EmptyBlock
          size="compact"
          className="rounded-lg border border-dashed"
          title={t("ui.noCandidates")}
          message={t("ui.noCandidatesHint")}
          action={
            interactive && data.canMatch
              ? {
                  label: t("split.openAction"),
                  onClick: openSplit,
                  variant: "outline",
                }
              : undefined
          }
          secondaryAction={
            interactive &&
            data.canMatch &&
            !statementLine.supplierBillId &&
            Number(statementLine.amount) < 0
              ? {
                  label: t("adjustment.draft"),
                  onClick: () => followup("draft"),
                  variant: "outline",
                }
              : undefined
          }
        />
      ) : (
        <>
          {rows.length > 0 && (
            <RecordTable
              label={t("candidates.title")}
              columns={[
                { id: "entryNumber", label: t("fields.entryNumber") },
                { id: "description", label: t("fields.description") },
                { id: "date", label: t("fields.journalDate") },
                { id: "match", label: t("adjustment.kind") },
                { id: "action", label: "" },
              ]}
              rows={rows.map(({ id, cells }) => ({ id, cells }))}
              compact={
                <Div className="flex flex-col gap-2">
                  {rows.map((row) => (
                    <ListItem
                      key={row.id}
                      title={row.cells.entryNumber}
                      subtitle={row.cells.description}
                      meta={`${row.date} · ${row.cells.match}${row.sameDay ? ` · ${t("ui.sameDay")}` : ""}`}
                      onClick={row.onOpen}
                    />
                  ))}
                </Div>
              }
            />
          )}
          {data.documentCandidates && data.documentCandidates.length > 0 && (
            <SectionGroup title={t("split.documentCandidates")}>
              <RecordTable
                label={t("split.documentCandidates")}
                columns={[
                  { id: "type", label: t("autoMatch.targetType") },
                  { id: "number", label: t("autoMatch.targetLabel") },
                  {
                    id: "counterparty",
                    label: t("statement.columns.counterparty"),
                  },
                  {
                    id: "openAmount",
                    label: t("fields.amount"),
                    numeric: true,
                  },
                  { id: "action", label: "" },
                ]}
                rows={data.documentCandidates.map((doc) => ({
                  id: `${doc.documentType}-${doc.id}`,
                  cells: {
                    type: t(`split.types.${doc.documentType}`),
                    number: doc.documentNumber,
                    counterparty: doc.counterpartyName,
                    openAmount: formatStatementMoney(
                      doc.openAmount,
                      doc.currency,
                      locale,
                    ),
                    action:
                      interactive && data.canMatch ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={openSplit}
                        >
                          {t("split.openAction")}
                        </Button>
                      ) : undefined,
                  },
                }))}
                compact={
                  <Div className="flex flex-col gap-2">
                    {data.documentCandidates.map((doc) => (
                      <ListItem
                        key={`${doc.documentType}-${doc.id}`}
                        title={doc.documentNumber}
                        subtitle={`${t(`split.types.${doc.documentType}`)} · ${doc.counterpartyName}`}
                        meta={formatStatementMoney(
                          doc.openAmount,
                          doc.currency,
                          locale,
                        )}
                        onClick={
                          interactive && data.canMatch ? openSplit : undefined
                        }
                      />
                    ))}
                  </Div>
                }
              />
            </SectionGroup>
          )}
        </>
      )}
    </WidgetShell>
  );
}
