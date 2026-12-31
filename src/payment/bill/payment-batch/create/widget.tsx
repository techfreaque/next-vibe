"use client";

import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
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
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useState } from "react";

import billListDefinition from "@/payment/bill/list/definition";
import { useOpenBills } from "@/payment/bill/payment-plan/shared/use-open-bills";
import { BillStatus } from "@/payment/enum";

import type definition from "./definition";

interface BillSelectionDraft {
  selected: boolean;
  creditorIban: string;
  creditorBic: string;
  remittanceInfo: string;
}

function defaultExecutionDate(): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

export function PaymentBatchCreateWidget({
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
  const executionDate = form.watch("requestedExecutionDate");
  const scopedBillIds = form.watch("selectedBillIds");
  const [drafts, setDrafts] = useState<Record<string, BillSelectionDraft>>({});

  useEffect(() => {
    if (interactive && !executionDate) {
      form.setValue("requestedExecutionDate", defaultExecutionDate());
    }
  }, [executionDate, form, interactive]);

  const billQueryOptions = useMemo(
    () => ({
      read: {
        initialState: {
          companyId: companyId ?? undefined,
          status: BillStatus.APPROVED,
          billIds: scopedBillIds,
          page: 1,
          pageSize: 100,
        },
        queryOptions: {
          enabled: interactive && Boolean(companyId) && !data?.id,
        },
      },
    }),
    [companyId, data?.id, interactive, scopedBillIds],
  );

  const billsRead = useEndpoint(
    billListDefinition,
    billQueryOptions,
    logger,
    user,
  ).read;

  const approvedBills = useMemo(
    () =>
      (billsRead?.data?.bills ?? []).filter(
        (bill) => bill.companyId === companyId,
      ),
    [billsRead?.data?.bills, companyId],
  );
  const plan = useOpenBills(
    companyId,
    interactive && !data?.id && approvedBills.length > 0,
  );
  const planByBill = new Map(plan?.rows.map((row) => [row.billId, row]));

  const syncFormItems = (
    nextDrafts: Record<string, BillSelectionDraft>,
  ): void => {
    const selectedItems = approvedBills
      .filter(
        (bill) =>
          nextDrafts[bill.id]?.selected ?? scopedBillIds?.includes(bill.id),
      )
      .map((bill) => {
        const entry = nextDrafts[bill.id];
        return {
          billId: bill.id,
          creditorIban: entry?.creditorIban.trim() || undefined,
          creditorBic: entry?.creditorBic.trim() || undefined,
          remittanceInfo: entry?.remittanceInfo.trim() || undefined,
        };
      });
    form.setValue("items", selectedItems, { shouldDirty: true });
  };

  const updateBillDraft = (
    billId: string,
    billNumber: string | null,
    patch: Partial<BillSelectionDraft>,
  ): void => {
    const current = drafts[billId] ?? {
      selected: scopedBillIds?.includes(billId) ?? false,
      creditorIban: "",
      creditorBic: "",
      remittanceInfo: billNumber ?? "",
    };
    const updated = { ...drafts, [billId]: { ...current, ...patch } };
    setDrafts(updated);
    syncFormItems(updated);
  };

  const selectedBills = approvedBills.filter(
    (bill) => drafts[bill.id]?.selected ?? scopedBillIds?.includes(bill.id),
  );
  const currencyTotals = Map.groupBy(selectedBills, (bill) => bill.currency);
  useEffect(() => {
    if (
      !interactive ||
      !scopedBillIds?.length ||
      form.getValues("items") !== undefined ||
      !approvedBills.length
    ) {
      return;
    }
    form.setValue(
      "items",
      approvedBills.map((bill) => ({ billId: bill.id })),
      { shouldDirty: false },
    );
  }, [approvedBills, form, interactive, scopedBillIds]);

  // The check counts for exactly what was checked: then the next click saves
  // the run. After any change its result goes and the check is on again.
  const request = JSON.stringify(
    form.watch([
      "companyId",
      "requestedExecutionDate",
      "items",
      "debtorName",
      "debtorIban",
      "debtorBic",
    ]),
  );
  const [check, setCheck] = useState<{
    result: typeof data;
    request: string;
  }>();
  const hasCheck = Boolean(interactive && data?.dryRunResult);
  if (hasCheck && check?.result !== data) {
    setCheck({ result: data, request });
  }
  const checkIsCurrent = hasCheck && check?.request === request;
  useEffect(() => {
    if (hasCheck) {
      form.setValue("dryRun", !checkIsCurrent);
    }
  }, [checkIsCurrent, form, hasCheck]);

  const openBatchDetail = (batchId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../[batchId]/get/definition");
      push(def.default.GET, { urlPathParams: { batchId } });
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

  if (data && (!data.dryRunResult || !interactive)) {
    return (
      <WidgetShell layout="page">
        <WidgetHeader
          size="page"
          title={t("create.title")}
          backButton={backButton}
        />
        <ResultBanner
          variant={data.dryRunResult ? "info" : "success"}
          title={
            data.dryRunResult
              ? t("create.widget.dryRunTitle")
              : t("create.success.title")
          }
          message={
            data.dryRunResult
              ? t("create.widget.dryRunMessage", {
                  count: data.itemCount,
                  total: formatMoney(data.controlSum, data.currency, locale),
                })
              : data.idempotentReplay
                ? t("create.widget.idempotentReplay")
                : t("create.success.description")
          }
        >
          <Div className="flex flex-wrap items-center gap-2">
            <Span className="text-sm font-medium">
              {`${data.batchNumber} · ${formatMoney(data.controlSum, data.currency, locale)}`}
            </Span>
            {interactive && data.id && (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  if (data.id) {
                    openBatchDetail(data.id);
                  }
                }}
              >
                {t("create.widget.viewBatch")}
              </Button>
            )}
          </Div>
        </ResultBanner>
      </WidgetShell>
    );
  }

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("create.title")}
        subtitle={t("create.description")}
        backButton={backButton}
      />

      <FormAlertWidget field={{}} />

      {data && checkIsCurrent && (
        <ResultBanner
          variant="info"
          title={t("create.widget.dryRunTitle")}
          message={t("create.widget.dryRunMessage", {
            count: data.itemCount,
            total: formatMoney(data.controlSum, data.currency, locale),
          })}
        />
      )}

      <EntityPickerFieldWidget
        fieldName="companyId"
        field={field.children.companyId}
      />

      <SectionGroup title={t("create.widget.billsSection")}>
        {!companyId ? (
          <P className="text-sm text-muted-foreground">
            {t("create.widget.selectCompanyFirst")}
          </P>
        ) : interactive && !billsRead?.response ? (
          <LoadingBlock size="sm" />
        ) : approvedBills.length === 0 ? (
          <P className="text-sm text-muted-foreground">
            {t("create.widget.noApprovedBills")}
          </P>
        ) : (
          <Div className="flex flex-col gap-3">
            {approvedBills.map((bill) => {
              const entry = drafts[bill.id] ?? {
                selected: scopedBillIds?.includes(bill.id) ?? false,
                creditorIban: "",
                creditorBic: "",
                remittanceInfo: bill.billNumber ?? "",
              };
              const checkboxId = `batch-bill-${bill.id}`;
              const planRow = planByBill.get(bill.id);
              const dueDate = planRow?.dueDate ?? bill.dueDate;
              const batchNumber = planRow?.batchNumber;
              return (
                <Div
                  key={bill.id}
                  className="flex flex-col gap-2 rounded-lg border p-3"
                >
                  <Div className="flex items-start justify-between gap-2">
                    <Div className="flex min-w-0 items-start gap-2">
                      <Checkbox
                        id={checkboxId}
                        checked={entry.selected}
                        onCheckedChange={(selected) =>
                          updateBillDraft(bill.id, bill.billNumber, {
                            selected,
                          })
                        }
                      />
                      <Label htmlFor={checkboxId} className="font-medium">
                        <Span>
                          {`${bill.supplierName} · ${bill.billNumber ?? bill.id.slice(0, 8)}`}
                        </Span>
                        <Span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs font-normal text-muted-foreground">
                          <Span>
                            {dueDate
                              ? t("create.widget.dueDate", {
                                  date: formatDocDate(dueDate, locale),
                                })
                              : t("create.widget.noDueDate")}
                          </Span>
                          {batchNumber ? (
                            <Span className="font-medium">
                              {t("create.widget.assignedRun", { batchNumber })}
                            </Span>
                          ) : null}
                        </Span>
                      </Label>
                    </Div>
                    <Span className="shrink-0 text-sm font-semibold">
                      {formatMoney(
                        bill.openAmount ?? bill.billTotal,
                        bill.currency,
                        locale,
                      )}
                    </Span>
                  </Div>
                  {entry.selected && (
                    <Div className="grid grid-cols-1 gap-2 pt-2 @sm:grid-cols-3">
                      <Div className="flex flex-col gap-1">
                        <Label className="text-xs">
                          {t("create.widget.creditorIban")}
                        </Label>
                        <Input
                          value={entry.creditorIban}
                          placeholder={t(
                            planRow?.hasIban === false
                              ? "create.widget.missingAccount"
                              : "create.widget.savedAccount",
                          )}
                          onChange={(e) =>
                            updateBillDraft(bill.id, bill.billNumber, {
                              creditorIban: e.target.value,
                            })
                          }
                        />
                      </Div>
                      <Div className="flex flex-col gap-1">
                        <Label className="text-xs">
                          {t("create.widget.creditorBic")}
                        </Label>
                        <Input
                          value={entry.creditorBic}
                          placeholder={
                            planRow?.hasIban === false
                              ? undefined
                              : t("create.widget.savedAccount")
                          }
                          onChange={(e) =>
                            updateBillDraft(bill.id, bill.billNumber, {
                              creditorBic: e.target.value,
                            })
                          }
                        />
                      </Div>
                      <Div className="flex flex-col gap-1">
                        <Label className="text-xs">
                          {t("create.widget.remittanceInfo")}
                        </Label>
                        <Input
                          value={entry.remittanceInfo}
                          onChange={(e) =>
                            updateBillDraft(bill.id, bill.billNumber, {
                              remittanceInfo: e.target.value,
                            })
                          }
                        />
                      </Div>
                    </Div>
                  )}
                </Div>
              );
            })}
          </Div>
        )}
      </SectionGroup>

      {selectedBills.length > 0 && (
        <SectionGroup title={t("create.widget.summaryTitle")}>
          <Div className="flex flex-wrap items-center justify-between gap-4 text-sm">
            <Span>
              {`${t("create.widget.selectedCount")}: ${selectedBills.length}`}
            </Span>
            {[...currencyTotals].map(([currency, group]) => (
              <Span key={currency} className="font-semibold">
                {`${t("create.widget.controlSum")}: ${formatMoney(
                  group.reduce(
                    (sum, bill) => sum + (bill.openAmount ?? bill.billTotal),
                    0,
                  ),
                  currency,
                  locale,
                )}`}
              </Span>
            ))}
          </Div>
        </SectionGroup>
      )}

      <Div className="grid grid-cols-1 gap-3 @sm:grid-cols-2">
        <TextFieldWidget
          fieldName="requestedExecutionDate"
          field={field.children.requestedExecutionDate}
        />
      </Div>

      <AdminFormMore
        title={t("create.widget.debtorSection")}
        expanded={form.formState.isSubmitted}
      >
        <TextFieldWidget
          fieldName="debtorName"
          field={field.children.debtorName}
        />
        <TextFieldWidget
          fieldName="debtorIban"
          field={field.children.debtorIban}
        />
        <TextFieldWidget
          fieldName="debtorBic"
          field={field.children.debtorBic}
        />
      </AdminFormMore>

      <Div className="flex flex-wrap gap-4">
        <BooleanFieldWidget
          fieldName="saveAsDraft"
          field={field.children.saveAsDraft}
        />
        <BooleanFieldWidget fieldName="dryRun" field={field.children.dryRun} />
      </Div>

      {interactive && (
        <Div className="flex justify-end">
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "create.widget.submitButton" as const }}
          />
        </Div>
      )}
    </WidgetShell>
  );
}
