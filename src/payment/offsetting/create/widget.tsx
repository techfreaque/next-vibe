"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useState } from "react";

import listDefinition from "../list/definition";
import { formatCentsDecimal } from "../model";
import type definition from "./definition";

type EligibleCandidate = NonNullable<
  typeof listDefinition.GET.types.ResponseOutput
>["eligibleCounterparties"][number];

function parseDecimalToCents(raw: string): number {
  const normalized = raw.trim().replace(",", ".");
  if (!normalized) {
    return 0;
  }
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return 0;
  }
  return Math.round(parsed * 100);
}

function buildAutoBalanceDraft(candidate: EligibleCandidate): {
  arAmounts: Record<string, string>;
  apAmounts: Record<string, string>;
  receivableAllocations: Array<{ invoiceId: string; allocatedCents: number }>;
  payableAllocations: Array<{ billId: string; allocatedCents: number }>;
} {
  let remainingAr = candidate.maxOffsettableCents;
  const arAmounts: Record<string, string> = {};
  const receivableAllocations: Array<{
    invoiceId: string;
    allocatedCents: number;
  }> = [];
  for (const inv of candidate.receivables) {
    const take = Math.min(inv.openCents, Math.max(0, remainingAr));
    arAmounts[inv.invoiceId] = take > 0 ? formatCentsDecimal(take) : "";
    if (take > 0) {
      receivableAllocations.push({
        invoiceId: inv.invoiceId,
        allocatedCents: take,
      });
    }
    remainingAr -= take;
  }

  let remainingAp = candidate.maxOffsettableCents;
  const apAmounts: Record<string, string> = {};
  const payableAllocations: Array<{ billId: string; allocatedCents: number }> =
    [];
  for (const bill of candidate.payables) {
    const take = Math.min(bill.openCents, Math.max(0, remainingAp));
    apAmounts[bill.billId] = take > 0 ? formatCentsDecimal(take) : "";
    if (take > 0) {
      payableAllocations.push({
        billId: bill.billId,
        allocatedCents: take,
      });
    }
    remainingAp -= take;
  }

  return { arAmounts, apAmounts, receivableAllocations, payableAllocations };
}

export function MutualOffsetCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const { canGoBack, pop, push } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;

  const companyId = form.watch("companyId");
  const offsetDate = form.watch("offsetDate");
  const currency = form.watch("currency") || "EUR";
  const [selectedCandidateKey, setSelectedCandidateKey] = useState<string>("");
  const [editedDraft, setEditedDraft] = useState<{
    candidateKey: string;
    arAmounts: Record<string, string>;
    apAmounts: Record<string, string>;
  } | null>(null);

  useEffect(() => {
    if (interactive && !offsetDate) {
      form.setValue("offsetDate", new Date().toISOString().slice(0, 10));
    }
  }, [form, interactive, offsetDate]);

  const listQueryOptions = useMemo(
    () => ({
      read: {
        initialState: {
          companyId: companyId ?? undefined,
          page: 1,
          pageSize: 10,
        },
        queryOptions: {
          enabled: interactive && Boolean(companyId) && !data?.id,
        },
      },
    }),
    [companyId, data?.id, interactive],
  );

  const listRead = useEndpoint(
    listDefinition,
    listQueryOptions,
    logger,
    user,
  ).read;
  const candidates = useMemo(
    () => listRead?.data?.eligibleCounterparties ?? [],
    [listRead?.data?.eligibleCounterparties],
  );

  const activeCandidate = useMemo(
    () =>
      candidates.find((c) => c.key === selectedCandidateKey) ??
      candidates.find(
        (c) =>
          c.counterpartyName === form.getValues("counterpartyName") &&
          c.currency === (form.getValues("currency") || "EUR"),
      ) ??
      candidates[0],
    [candidates, form, selectedCandidateKey],
  );

  const defaultDraft = useMemo(
    () => (activeCandidate ? buildAutoBalanceDraft(activeCandidate) : null),
    [activeCandidate],
  );

  const arAmounts = useMemo(
    () =>
      activeCandidate && editedDraft?.candidateKey === activeCandidate.key
        ? editedDraft.arAmounts
        : (defaultDraft?.arAmounts ?? {}),
    [activeCandidate, defaultDraft, editedDraft],
  );

  const apAmounts = useMemo(
    () =>
      activeCandidate && editedDraft?.candidateKey === activeCandidate.key
        ? editedDraft.apAmounts
        : (defaultDraft?.apAmounts ?? {}),
    [activeCandidate, defaultDraft, editedDraft],
  );

  const syncAllocationsToForm = (
    candidate: EligibleCandidate,
    nextAr: Record<string, string>,
    nextAp: Record<string, string>,
  ): void => {
    const receivableAllocations = candidate.receivables
      .map((inv) => ({
        invoiceId: inv.invoiceId,
        allocatedCents: parseDecimalToCents(nextAr[inv.invoiceId] ?? ""),
      }))
      .filter((item) => item.allocatedCents > 0);
    const payableAllocations = candidate.payables
      .map((bill) => ({
        billId: bill.billId,
        allocatedCents: parseDecimalToCents(nextAp[bill.billId] ?? ""),
      }))
      .filter((item) => item.allocatedCents > 0);

    form.setValue("receivableAllocations", receivableAllocations, {
      shouldDirty: true,
    });
    form.setValue("payableAllocations", payableAllocations, {
      shouldDirty: true,
    });
  };

  const applyCandidateAutoBalance = (candidate: EligibleCandidate): void => {
    const draft = buildAutoBalanceDraft(candidate);
    setSelectedCandidateKey(candidate.key);
    setEditedDraft({
      candidateKey: candidate.key,
      arAmounts: draft.arAmounts,
      apAmounts: draft.apAmounts,
    });
    form.setValue("counterpartyName", candidate.counterpartyName, {
      shouldDirty: true,
    });
    form.setValue(
      "counterpartyTaxId",
      candidate.counterpartyTaxId ?? undefined,
      { shouldDirty: true },
    );
    form.setValue("currency", candidate.currency, { shouldDirty: true });
    form.setValue("receivableAllocations", draft.receivableAllocations, {
      shouldDirty: true,
    });
    form.setValue("payableAllocations", draft.payableAllocations, {
      shouldDirty: true,
    });
  };

  useEffect(() => {
    if (
      !interactive ||
      !activeCandidate ||
      !defaultDraft ||
      editedDraft?.candidateKey === activeCandidate.key
    ) {
      return;
    }
    form.setValue("counterpartyName", activeCandidate.counterpartyName, {
      shouldDirty: true,
    });
    form.setValue(
      "counterpartyTaxId",
      activeCandidate.counterpartyTaxId ?? undefined,
      { shouldDirty: true },
    );
    form.setValue("currency", activeCandidate.currency, { shouldDirty: true });
    form.setValue("receivableAllocations", defaultDraft.receivableAllocations, {
      shouldDirty: true,
    });
    form.setValue("payableAllocations", defaultDraft.payableAllocations, {
      shouldDirty: true,
    });
  }, [
    activeCandidate,
    defaultDraft,
    editedDraft?.candidateKey,
    form,
    interactive,
  ]);

  const arTotalCents = activeCandidate
    ? activeCandidate.receivables.reduce(
        (sum, inv) => sum + parseDecimalToCents(arAmounts[inv.invoiceId] ?? ""),
        0,
      )
    : 0;
  const apTotalCents = activeCandidate
    ? activeCandidate.payables.reduce(
        (sum, bill) => sum + parseDecimalToCents(apAmounts[bill.billId] ?? ""),
        0,
      )
    : 0;
  const diffCents = arTotalCents - apTotalCents;
  const isBalanced = arTotalCents > 0 && diffCents === 0;

  const openPostNow = (offsetId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[offsetId]/post/definition");
      push(def.default.POST, {
        urlPathParams: { offsetId },
        data: { action: "POST" },
      });
    })();
  };

  const openList = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../list/definition");
      push(def.default.GET, {
        data: companyId ? { companyId } : undefined,
      });
    })();
  };

  const backButton = canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => pop()}
      className="self-start gap-1.5 -ml-1"
    >
      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      {t("create.widget.back")}
    </Button>
  ) : undefined;

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("create.title")}
        subtitle={t("create.description")}
        backButton={backButton}
      />

      <FormAlertWidget field={{}} />

      {data?.id ? (
        <ResultBanner
          variant="success"
          title={t("create.success.title")}
          message={`${data.offsetNumber} · ${data.counterpartyNameResponse} · ${formatMoney(data.totalOffsetFormatted, data.currencyResponse, locale)}`}
        >
          {interactive && (
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => openPostNow(data.id)}
              >
                {t("create.widget.postNow")}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={openList}
              >
                {t("create.widget.backToList")}
              </Button>
            </Div>
          )}
        </ResultBanner>
      ) : (
        <Div className="flex flex-col gap-5">
          <Div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={field.children.companyId}
            />
            <TextFieldWidget
              fieldName="offsetDate"
              field={field.children.offsetDate}
            />
          </Div>

          {candidates.length > 0 ? (
            <SectionGroup
              title={t("create.widget.selectCandidate")}
              subtitle={t("create.widget.selectCandidateHint")}
            >
              <Div className="flex flex-wrap gap-2">
                {candidates.map((candidate) => (
                  <Button
                    key={candidate.key}
                    type="button"
                    size="sm"
                    variant={
                      activeCandidate?.key === candidate.key
                        ? "default"
                        : "outline"
                    }
                    onClick={() => applyCandidateAutoBalance(candidate)}
                  >
                    {`${candidate.counterpartyName} (${formatMoney(formatCentsDecimal(candidate.maxOffsettableCents), candidate.currency, locale)})`}
                  </Button>
                ))}
              </Div>
            </SectionGroup>
          ) : (
            <P className="text-sm text-muted-foreground">
              {t("create.widget.noOpenDocs")}
            </P>
          )}

          <Div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <TextFieldWidget
              fieldName="counterpartyName"
              field={field.children.counterpartyName}
            />
            <TextFieldWidget
              fieldName="counterpartyTaxId"
              field={field.children.counterpartyTaxId}
            />
            <TextFieldWidget
              fieldName="currency"
              field={field.children.currency}
            />
          </Div>

          {activeCandidate && (
            <Div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <SectionGroup title={t("create.widget.receivablesSection")}>
                <Div className="flex flex-col gap-2">
                  {activeCandidate.receivables.map((inv) => (
                    <Div
                      key={inv.invoiceId}
                      className="flex items-center justify-between gap-3 rounded-md border p-2.5"
                    >
                      <Div className="flex flex-col">
                        <Span className="text-sm font-medium">
                          {inv.documentNumber}
                        </Span>
                        <Span className="text-xs text-muted-foreground">
                          {t("create.widget.openLabel", {
                            amount: formatMoney(
                              formatCentsDecimal(inv.openCents),
                              activeCandidate.currency,
                              locale,
                            ),
                          })}
                        </Span>
                      </Div>
                      <Div className="flex items-center gap-2">
                        <Label className="sr-only">
                          {t("create.widget.allocateLabel")}
                        </Label>
                        <Input
                          type="text"
                          className="w-28 text-right"
                          value={arAmounts[inv.invoiceId] ?? ""}
                          onChange={(event) => {
                            const nextAr = {
                              ...arAmounts,
                              [inv.invoiceId]: event.target.value,
                            };
                            setEditedDraft({
                              candidateKey: activeCandidate.key,
                              arAmounts: nextAr,
                              apAmounts,
                            });
                            syncAllocationsToForm(
                              activeCandidate,
                              nextAr,
                              apAmounts,
                            );
                          }}
                        />
                      </Div>
                    </Div>
                  ))}
                </Div>
              </SectionGroup>

              <SectionGroup title={t("create.widget.payablesSection")}>
                <Div className="flex flex-col gap-2">
                  {activeCandidate.payables.map((bill) => (
                    <Div
                      key={bill.billId}
                      className="flex items-center justify-between gap-3 rounded-md border p-2.5"
                    >
                      <Div className="flex flex-col">
                        <Span className="text-sm font-medium">
                          {bill.documentNumber}
                        </Span>
                        <Span className="text-xs text-muted-foreground">
                          {t("create.widget.openLabel", {
                            amount: formatMoney(
                              formatCentsDecimal(bill.openCents),
                              activeCandidate.currency,
                              locale,
                            ),
                          })}
                        </Span>
                      </Div>
                      <Div className="flex items-center gap-2">
                        <Label className="sr-only">
                          {t("create.widget.allocateLabel")}
                        </Label>
                        <Input
                          type="text"
                          className="w-28 text-right"
                          value={apAmounts[bill.billId] ?? ""}
                          onChange={(event) => {
                            const nextAp = {
                              ...apAmounts,
                              [bill.billId]: event.target.value,
                            };
                            setEditedDraft({
                              candidateKey: activeCandidate.key,
                              arAmounts,
                              apAmounts: nextAp,
                            });
                            syncAllocationsToForm(
                              activeCandidate,
                              arAmounts,
                              nextAp,
                            );
                          }}
                        />
                      </Div>
                    </Div>
                  ))}
                </Div>
              </SectionGroup>
            </Div>
          )}

          {activeCandidate && (
            <Div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/40 p-3">
              <Div className="flex flex-wrap items-center gap-4 text-sm">
                <Span>
                  {`${t("create.widget.arTotalLabel")}: ${formatMoney(formatCentsDecimal(arTotalCents), currency, locale)}`}
                </Span>
                <Span>
                  {`${t("create.widget.apTotalLabel")}: ${formatMoney(formatCentsDecimal(apTotalCents), currency, locale)}`}
                </Span>
                <Span>
                  {`${t("create.widget.differenceLabel")}: ${formatMoney(formatCentsDecimal(diffCents), currency, locale)}`}
                </Span>
                <StatusPill
                  status={isBalanced ? "BALANCED" : "UNBALANCED"}
                  label={
                    isBalanced
                      ? t("create.widget.balancedBadge")
                      : t("create.widget.unbalancedBadge")
                  }
                  variant={isBalanced ? "success" : "warning"}
                />
              </Div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => applyCandidateAutoBalance(activeCandidate)}
              >
                {t("create.widget.autoBalance")}
              </Button>
            </Div>
          )}

          <Div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <TextFieldWidget
              fieldName="writtenNoticeReference"
              field={field.children.writtenNoticeReference}
            />
            <TextFieldWidget
              fieldName="idempotencyKey"
              field={field.children.idempotencyKey}
            />
          </Div>

          <TextareaFieldWidget fieldName="notes" field={field.children.notes} />

          {interactive && (
            <Div className="flex justify-end">
              <SubmitButtonWidget<typeof definition.POST>
                field={{ text: "create.widget.submitDraft" }}
              />
            </Div>
          )}
        </Div>
      )}
    </WidgetShell>
  );
}
