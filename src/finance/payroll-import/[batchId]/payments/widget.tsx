"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { DecimalInput } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-input";
import { type JSX, useId, useState } from "react";

import {
  bankLineLabel,
  BankLinePicker,
} from "@/finance/bank/shared/line-picker";

import { PAYROLL_LEG_KEYS, payrollLegLabelKey } from "../../enum";
import {
  formatCentsDecimal,
  parseMajorToCents,
  PAYROLL_PERSON_PREFIX,
  payrollPaymentAmounts,
  payrollPersonLabel,
  payrollTotalDue,
} from "../../parser";
import { refreshPayroll } from "../../shared/refresh";
import statement, { type PayrollBatchRecord } from "../definition";
import { remainingPayrollPayment } from "./balance";
import definition from "./definition";

export function PayrollPaymentActionWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const { push } = useWidgetNavigation();
  const result = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const batchId = result?.savedBatchId ?? form.watch("batchId");
  return (
    <ResultBanner
      variant={result ? "success" : "info"}
      title={t(result ? "payments.saved" : "payments.help")}
    >
      {!batchId && (
        <EntityPickerFieldWidget
          fieldName="batchId"
          field={field.children.batchId}
        />
      )}
      {batchId && (
        <Button
          type="button"
          onClick={() => push(statement.GET, { urlPathParams: { batchId } })}
        >
          {t("statement.viewStatement")}
        </Button>
      )}
    </ResultBanner>
  );
}

interface Recipient {
  id: string;
  name: string;
  due: number;
  cost?: number;
  reference?: string;
  hint?: string;
}

export function PayrollPayments({
  batch,
  canManage,
}: {
  batch: PayrollBatchRecord;
  canManage: boolean;
}): JSX.Element {
  const t = useWidgetTranslation<typeof statement.GET>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const mutation = useApiMutation(definition.POST, logger, user);
  const inputId = useId();
  const [editor, setEditor] = useState<{ recipient: string; value?: number }>();
  const [selectedBank, setSelectedBank] = useState<{
    id: string;
    cents: number;
    recipient: string;
    label: string;
  }>();
  const [bankSearch, setBankSearch] = useState(false);
  const [notice, setNotice] = useState<{
    recipient: string;
    kind: "saved" | "undone" | "error";
    message?: string;
  }>();
  const amounts = payrollPaymentAmounts(batch);
  const total = payrollTotalDue(batch);
  const money = (cents: number): string =>
    formatMoney(formatCentsDecimal(cents), batch.currency, locale);
  const linked = new Set(batch.payments.map((payment) => payment.bankLineId));
  const people = batch.people.map((person) => ({
    id: PAYROLL_PERSON_PREFIX + person.employeeRef,
    name: payrollPersonLabel(person.employeeRef),
    reference: person.employeeRef,
    due: person.netPayableCents,
    cost: person.employerCostCents,
  }));
  const organisations = PAYROLL_LEG_KEYS.flatMap((key) => {
    const due = Object.entries(amounts).find(
      ([recipient]) => recipient === key,
    )?.[1];
    return key !== "NET_WAGES_PAYABLE" && due
      ? [
          {
            id: key,
            name: t(
              key === "OTHER_DEDUCTIONS_PAYABLE"
                ? "list.response.totalOtherDeductions"
                : payrollLegLabelKey(key),
            ),
            due,
            hint:
              key === "OTHER_DEDUCTIONS_PAYABLE"
                ? t("payments.deductionHelp")
                : undefined,
          },
        ]
      : [];
  });
  const collective = {
    id: "NET_WAGES_PAYABLE",
    name: t("payments.collective"),
    due: amounts.NET_WAGES_PAYABLE,
  };
  const collectivePaid = batch.payments.some(
    (payment) => payment.recipient === collective.id,
  );
  const save = async (
    recipient: string,
    data: (typeof definition.POST)["types"]["RequestInput"],
  ): Promise<void> => {
    setNotice(undefined);
    const result = await mutation.mutateAsync({
      requestData: data,
      urlPathParams: { batchId: batch.id },
      retryIdempotentTransport: true,
    });
    if (!result.success) {
      setNotice({ recipient, kind: "error", message: result.message });
      return;
    }
    await refreshPayroll(logger);
    setEditor(undefined);
    setBankSearch(false);
    setSelectedBank(undefined);
    setNotice({ recipient, kind: data.undo ? "undone" : "saved" });
  };
  const record = (
    recipient: string,
    amountCents: number,
    bankLineId?: string,
  ): void => {
    void save(recipient, {
      paymentId: crypto.randomUUID(),
      recipient,
      amountCents,
      bankLineId,
    });
  };

  function renderRecipient(recipient: Recipient): JSX.Element {
    const { id, name, due, cost, hint, reference } = recipient;
    const records = batch.payments.filter(
      (payment) => payment.recipient === id,
    );
    const paid = records.reduce((sum, payment) => sum + payment.amountCents, 0);
    const available = remainingPayrollPayment(
      id,
      due,
      amounts.NET_WAGES_PAYABLE,
      batch.payments,
    );
    const open =
      id === collective.id && people.length > 0 ? available : due - paid;
    const editing = editor?.recipient === id;
    const entered = editing ? parseMajorToCents(editor.value ?? "") : null;
    const amountError =
      editing &&
      editor.value !== undefined &&
      (entered === null || entered <= 0 || entered > available);
    const canRecord =
      canManage &&
      batch.isBalanced &&
      batch.status !== "REVERSED" &&
      available > 0;
    return (
      <Div
        key={id}
        className="flex min-w-0 flex-col gap-2 py-3 first:pt-0 last:pb-0"
      >
        <Div className="flex min-w-0 flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <Div className="min-w-0">
            <P className="break-words text-sm font-semibold">{name}</P>
            {cost !== undefined && (
              <P className="text-sm text-muted-foreground">
                {`${t("statement.employerCost")} · ${money(cost)}`}
              </P>
            )}
          </Div>
          <Div className="flex flex-wrap gap-x-3 gap-y-0.5 text-sm tabular-nums">
            {cost !== undefined && (paid === 0 || paid < due) && (
              <Span>{`${t("payments.payout")} · ${money(due)}`}</Span>
            )}
            {!canManage && cost === undefined && <Span>{money(due)}</Span>}
            {canManage && batch.isBalanced && (
              <>
                {paid > 0 && (
                  <Span className="text-muted-foreground">
                    {`${t("payments.paid")} · ${money(paid)}`}
                  </Span>
                )}
                {open > 0 && (
                  <Span className="font-medium">{`${t("payments.open")} · ${money(open)}`}</Span>
                )}
              </>
            )}
          </Div>
        </Div>
        {hint && <P className="text-sm text-muted-foreground">{hint}</P>}
        {editing && reference && reference !== name && (
          <P className="text-sm text-muted-foreground">{reference}</P>
        )}
        {editing &&
          records.map((payment) => (
            <Div
              key={payment.id}
              className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground"
            >
              <Span>
                {money(payment.amountCents)}
                {payment.bankLineId && ` · ${t("payments.bankLinked")}`}
                {payment.bankBookedDate &&
                  ` · ${formatDocDate(payment.bankBookedDate, locale)}`}
                {payment.bankCounterparty && ` · ${payment.bankCounterparty}`}
              </Span>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={mutation.isPending}
                onClick={() =>
                  void save(id, { paymentId: payment.id, undo: true })
                }
              >
                {t("payments.undo")}
              </Button>
            </Div>
          ))}
        {(canRecord ||
          (canManage &&
            (records.length > 0 || (reference && reference !== name)))) && (
          <Div className="flex flex-wrap items-center gap-2">
            {canRecord && open === available && (
              <Button
                type="button"
                size="sm"
                disabled={mutation.isPending}
                onClick={() => record(id, available)}
              >
                {t("payments.mark")}
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              variant="ghost"
              aria-expanded={editing}
              disabled={mutation.isPending}
              onClick={() => {
                setEditor(editing ? undefined : { recipient: id });
                setBankSearch(false);
                setSelectedBank(undefined);
              }}
            >
              {t(canRecord ? "payments.options" : "payments.more")}
            </Button>
          </Div>
        )}
        {canRecord && editing && (
          <Div className="flex flex-col gap-2">
            <Label htmlFor={inputId}>{t("payments.partial")}</Label>
            <Div className="flex flex-wrap items-center gap-2">
              <DecimalInput
                id={inputId}
                locale={locale}
                currency={batch.currency}
                presentation="money"
                value={editor.value}
                onChange={(value) => setEditor({ recipient: id, value })}
                onClear={() => setEditor({ recipient: id })}
                aria-invalid={amountError}
                className="w-36"
              />
              <Button
                type="button"
                size="sm"
                disabled={
                  mutation.isPending ||
                  entered === null ||
                  entered <= 0 ||
                  amountError
                }
                onClick={() => {
                  if (entered !== null) {
                    record(id, entered);
                  }
                }}
              >
                {t("payments.record")}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                aria-expanded={bankSearch}
                onClick={() => setBankSearch(!bankSearch)}
              >
                {t("payments.linkBank")}
              </Button>
            </Div>
            {amountError && (
              <P className="text-sm text-destructive">
                {t("statement.paidRange", { amount: money(available) })}
              </P>
            )}
            {bankSearch && (
              <BankLinePicker
                companyId={batch.companyId}
                status="all"
                searchScope={{
                  bookedFrom: `${batch.payrollPeriod}-01`,
                  accepts: (line) => {
                    const cents = parseMajorToCents(-Number(line.amount));
                    return (
                      line.currency === batch.currency &&
                      !linked.has(line.id) &&
                      cents !== null &&
                      cents > 0 &&
                      cents <= available
                    );
                  },
                }}
                onSelect={(bankLineId, line) => {
                  const cents = parseMajorToCents(-Number(line.amount));
                  if (cents && !mutation.isPending) {
                    setNotice(undefined);
                    setSelectedBank({
                      id: bankLineId,
                      cents,
                      recipient: id,
                      label: bankLineLabel(line, locale),
                    });
                  }
                }}
              />
            )}
            {bankSearch && selectedBank?.recipient === id && (
              <Div className="flex flex-wrap items-center gap-2">
                <Span className="text-sm">{selectedBank.label}</Span>
                <Button
                  type="button"
                  size="sm"
                  disabled={mutation.isPending}
                  onClick={() =>
                    record(id, selectedBank.cents, selectedBank.id)
                  }
                >
                  {t("payments.recordLinked")}
                </Button>
              </Div>
            )}
          </Div>
        )}
        {notice?.recipient === id && (
          <P
            className={
              notice.kind === "error"
                ? "text-sm text-destructive"
                : "text-sm text-muted-foreground"
            }
          >
            {notice.message ??
              t(
                notice.kind === "undone" ? "payments.undone" : "payments.saved",
              )}
          </P>
        )}
      </Div>
    );
  }
  return (
    <Div className="flex flex-col gap-3">
      {batch.isBalanced && (
        <Div className="flex flex-wrap items-baseline gap-x-5 gap-y-1 px-1 tabular-nums">
          <P className="text-lg font-semibold">
            {`${t("payments.open")} · ${money(total - batch.paidCents)}`}
          </P>
          <P className="text-sm text-muted-foreground">
            {`${t("payments.paid")} · ${money(batch.paidCents)}`}
          </P>
        </Div>
      )}
      <Div className="grid items-start gap-3 @3xl:grid-cols-2">
        {people.length > 0 && (
          <SectionGroup title={t("statement.people")}>
            {collectivePaid && (
              <P className="text-sm text-muted-foreground">
                {t("payments.collectiveNote")}
              </P>
            )}
            <Div className="divide-y">{people.map(renderRecipient)}</Div>
          </SectionGroup>
        )}
        {(organisations.length > 0 ||
          (people.length === 0 && collective.due > 0)) && (
          <SectionGroup title={t("payments.otherRecipients")}>
            <Div className="divide-y">
              {people.length === 0 &&
                collective.due > 0 &&
                renderRecipient({
                  ...collective,
                  name: t(payrollLegLabelKey("NET_WAGES_PAYABLE")),
                })}
              {organisations.map(renderRecipient)}
            </Div>
          </SectionGroup>
        )}
      </Div>
      {canManage && people.length > 0 && collective.due > 0 && (
        <SectionGroup
          title={t("payments.collective")}
          collapsible
          defaultOpen={collectivePaid}
        >
          {renderRecipient(collective)}
        </SectionGroup>
      )}
    </Div>
  );
}
