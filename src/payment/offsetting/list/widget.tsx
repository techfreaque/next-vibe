"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Markdown } from "next-vibe/ui/components/markdown";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useState } from "react";

import { DocumentTextExportButton } from "@/finance/document-text-export";

import {
  MUTUAL_OFFSET_STATUSES,
  type MutualOffsetPostAction,
  type MutualOffsetStatus,
  mutualOffsetStatusLabelKey,
  mutualOffsetStatusVariant,
} from "../enum";
import { formatCentsDecimal } from "../model";
import type definition from "./definition";

type EligibleCandidate = NonNullable<
  typeof definition.GET.types.ResponseOutput
>["eligibleCounterparties"][number];

function suggestBalancedAllocations(candidate: EligibleCandidate): {
  receivableAllocations: Array<{ invoiceId: string; allocatedCents: number }>;
  payableAllocations: Array<{ billId: string; allocatedCents: number }>;
} {
  let remainingAr = candidate.maxOffsettableCents;
  const receivableAllocations: Array<{
    invoiceId: string;
    allocatedCents: number;
  }> = [];
  for (const inv of candidate.receivables) {
    if (remainingAr <= 0) {
      break;
    }
    const take = Math.min(inv.openCents, remainingAr);
    if (take > 0) {
      receivableAllocations.push({
        invoiceId: inv.invoiceId,
        allocatedCents: take,
      });
      remainingAr -= take;
    }
  }

  let remainingAp = candidate.maxOffsettableCents;
  const payableAllocations: Array<{ billId: string; allocatedCents: number }> =
    [];
  for (const bill of candidate.payables) {
    if (remainingAp <= 0) {
      break;
    }
    const take = Math.min(bill.openCents, remainingAp);
    if (take > 0) {
      payableAllocations.push({
        billId: bill.billId,
        allocatedCents: take,
      });
      remainingAp -= take;
    }
  }

  return { receivableAllocations, payableAllocations };
}

export function MutualOffsetListWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const submit = useWidgetOnSubmit();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const currentStatus = form.watch("status");
  const [expandedNoticeId, setExpandedNoticeId] = useState<string | null>(null);

  const openCreateBlank = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../create/definition");
      push(def.default.POST, {
        data: data?.selectedCompanyId
          ? {
              companyId: data.selectedCompanyId,
              offsetDate: new Date().toISOString().slice(0, 10),
            }
          : undefined,
      });
    })();
  };

  const openCreateFromCandidate = (candidate: EligibleCandidate): void => {
    void (async (): Promise<void> => {
      const def = await import("../create/definition");
      const suggested = suggestBalancedAllocations(candidate);
      push(def.default.POST, {
        data: {
          companyId: data?.selectedCompanyId ?? undefined,
          counterpartyName: candidate.counterpartyName,
          counterpartyTaxId: candidate.counterpartyTaxId ?? undefined,
          currency: candidate.currency,
          offsetDate: new Date().toISOString().slice(0, 10),
          receivableAllocations: suggested.receivableAllocations,
          payableAllocations: suggested.payableAllocations,
        },
      });
    })();
  };

  const openPostAction = (
    offsetId: string,
    action: MutualOffsetPostAction,
  ): void => {
    void (async (): Promise<void> => {
      const def = await import("../[offsetId]/post/definition");
      push(def.default.POST, {
        urlPathParams: { offsetId },
        data: { action },
      });
    })();
  };

  const setStatusFilter = (status: MutualOffsetStatus | undefined): void => {
    form.setValue("status", status, { shouldDirty: true });
    form.setValue("page", 1, { shouldDirty: true });
  };

  const setPage = (page: number): void => {
    form.setValue("page", page, { shouldDirty: true });
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("list.title")}
        subtitle={t("list.description")}
        actions={
          interactive && data?.canManage ? (
            <Button type="button" size="sm" onClick={openCreateBlank}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t("list.widget.createOffset")}
            </Button>
          ) : undefined
        }
      />

      {interactive && (
        <Div className="flex flex-col gap-3">
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={field.children.companyId}
          />
          <CurrencySelectFieldWidget
            fieldName="currency"
            field={{
              ...field.children.currency,
              className: "w-full max-w-64",
              description: undefined,
            }}
            onValueChange={() => {
              form.setValue("page", 1, { shouldDirty: true });
              submit?.();
            }}
          />
          <Div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant={currentStatus === undefined ? "default" : "outline"}
              onClick={() => setStatusFilter(undefined)}
            >
              {t("list.widget.allStatuses")}
            </Button>
            {MUTUAL_OFFSET_STATUSES.map((status) => (
              <Button
                key={status}
                type="button"
                size="sm"
                variant={currentStatus === status ? "default" : "outline"}
                onClick={() => setStatusFilter(status)}
              >
                {t(mutualOffsetStatusLabelKey(status))}
              </Button>
            ))}
          </Div>
        </Div>
      )}

      <FormAlertWidget field={{}} />

      {!data ? (
        <LoadingBlock />
      ) : (
        <Div className="flex flex-col gap-6">
          <SectionGroup
            title={t("list.widget.eligibleHeading")}
            subtitle={
              data.eligibleCounterparties.length > 0
                ? t("list.widget.eligibleSubtitle")
                : undefined
            }
          >
            {data.eligibleCounterparties.length === 0 ? (
              <P className="text-sm text-muted-foreground">
                {t("list.widget.noEligibleMessage")}
              </P>
            ) : (
              <Div className="flex flex-col gap-2">
                {data.eligibleCounterparties.map((candidate) => (
                  <ListItem
                    key={candidate.key}
                    title={candidate.counterpartyName}
                    subtitle={candidate.counterpartyTaxId ?? undefined}
                    meta={
                      <>
                        <Span>
                          {`${t("list.widget.openReceivables")}: ${formatMoney(formatCentsDecimal(candidate.totalReceivableOpenCents), candidate.currency, locale)}`}
                        </Span>
                        <Span>
                          {`${t("list.widget.openPayables")}: ${formatMoney(formatCentsDecimal(candidate.totalPayableOpenCents), candidate.currency, locale)}`}
                        </Span>
                        <Span className="font-medium text-foreground">
                          {`${t("list.widget.maxOffsettable")}: ${formatMoney(formatCentsDecimal(candidate.maxOffsettableCents), candidate.currency, locale)}`}
                        </Span>
                        <Span>
                          {t("list.widget.documentsSummary", {
                            arCount: candidate.receivables.length,
                            apCount: candidate.payables.length,
                          })}
                        </Span>
                      </>
                    }
                    actions={
                      interactive && data.canManage ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => openCreateFromCandidate(candidate)}
                        >
                          {t("list.widget.createFromCounterparty")}
                        </Button>
                      ) : undefined
                    }
                  />
                ))}
              </Div>
            )}
          </SectionGroup>

          <SectionGroup title={t("list.widget.offsetsHeading")}>
            {data.offsets.length === 0 ? (
              <EmptyBlock
                title={t("list.widget.emptyTitle")}
                message={t("list.widget.emptyMessage")}
              />
            ) : (
              <Div className="flex flex-col gap-3">
                {data.offsets.map((offset) => {
                  const isNoticeOpen = expandedNoticeId === offset.id;
                  return (
                    <Div key={offset.id} className="flex flex-col gap-2">
                      <ListItem
                        title={offset.counterpartyName}
                        subtitle={[
                          offset.offsetNumber,
                          offset.writtenNoticeReference,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                        badges={
                          <StatusPill
                            status={offset.status}
                            label={t(mutualOffsetStatusLabelKey(offset.status))}
                            variant={mutualOffsetStatusVariant(offset.status)}
                          />
                        }
                        meta={
                          <>
                            <Span className="font-medium text-foreground">
                              {formatMoney(
                                offset.totalOffsetFormatted,
                                offset.currency,
                                locale,
                              )}
                            </Span>
                            <Span>
                              {t("list.widget.offsetDateLabel", {
                                date: formatDocDate(offset.offsetDate, locale),
                              })}
                            </Span>
                            <Span>
                              {t("list.widget.allocationsCount", {
                                count: offset.allocations.length,
                              })}
                            </Span>
                          </>
                        }
                        actions={
                          interactive ? (
                            <Div className="flex flex-wrap items-center gap-1.5">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  setExpandedNoticeId(
                                    isNoticeOpen ? null : offset.id,
                                  )
                                }
                              >
                                {isNoticeOpen
                                  ? t("list.widget.hideNotice")
                                  : t("list.widget.viewNotice")}
                              </Button>
                              {data.canManage && offset.status === "DRAFT" && (
                                <Button
                                  type="button"
                                  size="sm"
                                  onClick={() =>
                                    openPostAction(offset.id, "POST")
                                  }
                                >
                                  {t("list.widget.postAction")}
                                </Button>
                              )}
                              {data.canManage && offset.status === "POSTED" && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    openPostAction(offset.id, "REVERSE")
                                  }
                                >
                                  {t("list.widget.reverseAction")}
                                </Button>
                              )}
                            </Div>
                          ) : undefined
                        }
                      />

                      {isNoticeOpen && (
                        <Div className="flex flex-col gap-2 rounded-lg border p-3">
                          <Div className="flex flex-wrap items-center justify-between gap-2">
                            <P className="text-sm font-medium">
                              {t("list.widget.noticeTitle")}
                            </P>
                            <DocumentTextExportButton
                              filename={`${offset.offsetNumber.toLowerCase()}-netting-notice.md`}
                              content={offset.noticeMarkdown}
                              mimeType="text/markdown;charset=utf-8"
                              downloadLabel={t("list.widget.downloadNotice")}
                              copyLabel={t("list.widget.downloadNotice")}
                              copiedLabel={t("list.widget.downloadNotice")}
                              copyErrorLabel={t("list.widget.downloadNotice")}
                              variant="outline"
                            />
                          </Div>
                          <P className="text-xs text-muted-foreground">
                            {offset.noticeDisclaimer}
                          </P>
                          <Div className="max-h-96 overflow-auto rounded-md border p-4 text-sm">
                            <Markdown content={offset.noticeMarkdown} />
                          </Div>
                        </Div>
                      )}
                    </Div>
                  );
                })}

                {interactive && data.pageCount > 1 && (
                  <Div className="flex items-center justify-between border-t pt-3">
                    <Span className="text-xs text-muted-foreground">
                      {t("list.widget.pageInfo", {
                        page: data.currentPage,
                        total: data.pageCount,
                      })}
                    </Span>
                    <Div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={data.currentPage <= 1}
                        onClick={() => setPage(data.currentPage - 1)}
                      >
                        {t("list.widget.previous")}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={data.currentPage >= data.pageCount}
                        onClick={() => setPage(data.currentPage + 1)}
                      >
                        {t("list.widget.next")}
                      </Button>
                    </Div>
                  </Div>
                )}
              </Div>
            )}
          </SectionGroup>
        </Div>
      )}
    </WidgetShell>
  );
}
