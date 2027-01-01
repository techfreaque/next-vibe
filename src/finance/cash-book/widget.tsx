"use client";

import {
  stableIntlLocale,
  toIntlLocale,
} from "next-vibe/core/i18n/core/language-utils";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ListItem } from "next-vibe/ui/components/list-item";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  documentDateFormatter,
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect, useRef, useState } from "react";

import journalDetail from "@/chart-of-accounts/journal/[entryId]/get/definition";
import { formatJournalUnits } from "@/chart-of-accounts/shared/journal-validation";
import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { useCompanyProfile } from "@/tax/compliance/use-profile";

import definition, {
  type CashDeskView,
  type CashVoucherView,
} from "./definition";
import { CashAction } from "./enum";
import { scopedTranslation } from "./i18n";
import { cashUnits } from "./model";

function formatCash(amount: string, currency: string, locale: string): string {
  return `${formatJournalUnits(cashUnits(amount), new Intl.NumberFormat(stableIntlLocale(locale), { maximumFractionDigits: 4, minimumFractionDigits: 2 }))} ${currency}`;
}

export function Opening({ desk }: { desk: CashDeskView }): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const numberLocale = toIntlLocale(locale);
  return (
    <SectionGroup title={t("openingSection")} collapsible>
      <DetailGrid>
        <DetailField
          label={t("openedOn")}
          value={formatDocDate(desk.openedOn, locale)}
        />
        <DetailField
          label={t("openingAmount")}
          value={formatCash(desk.openingAmount, desk.currency, numberLocale)}
        />
        <DetailField label={t("cashAccount")} value={desk.account} />
        <DetailField label={t("countEvidence")} value={desk.evidence} />
        {desk.accountant && desk.acceptedOn && (
          <>
            <DetailField label={t("accountant")} value={desk.accountant} />
            <DetailField
              label={t("acceptedOn")}
              value={formatDocDate(desk.acceptedOn, locale)}
            />
            <DetailField
              label={t("acceptance")}
              value={desk.acceptanceReference}
            />
          </>
        )}
      </DetailGrid>
    </SectionGroup>
  );
}

export function Voucher({
  voucher,
  desk,
}: {
  voucher: CashVoucherView;
  desk: CashDeskView;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const numberLocale = toIntlLocale(locale);
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const { push } = useWidgetNavigation();
  const user = useWidgetUser();
  const platform = useWidgetPlatform();
  const canOpenJournal =
    interactive &&
    permissionsRegistry.validateEndpointAccess(
      journalDetail.GET,
      user,
      platform,
    ).allowed;
  const journal = canOpenJournal ? (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={() =>
        push(journalDetail.GET, {
          urlPathParams: { entryId: voucher.journalEntryId },
        })
      }
    >
      {voucher.journalNumber}
    </Button>
  ) : (
    voucher.journalNumber
  );
  return (
    <SectionGroup title={voucher.number} subtitle={t(voucher.direction)}>
      <DetailGrid>
        <DetailField label={t("company")} value={voucher.companyName} />
        <DetailField
          label={t("date")}
          value={formatDocDate(voucher.bookedOn, locale)}
        />
        <DetailField
          label={t("amount")}
          value={formatCash(voucher.amount, desk.currency, numberLocale)}
        />
        <DetailField
          label={t("balanceAfter")}
          value={formatCash(voucher.balanceAfter, desk.currency, numberLocale)}
        />
        <DetailField label={t("cashAccount")} value={desk.account} />
        <DetailField
          label={t("counterAccount")}
          value={voucher.counterAccount}
        />
        <DetailField label={t("counterparty")} value={voucher.counterparty} />
        <DetailField label={t("reason")} value={voucher.reason} />
        <DetailField label={t("evidence")} value={voucher.evidence} />
        <DetailField label={t("journal")} value={journal} />
        {voucher.documentNumber && (
          <DetailField label={t("document")} value={voucher.documentNumber} />
        )}
        {voucher.fiscalReceipt && (
          <DetailField
            label={t("fiscalReceipt")}
            value={voucher.fiscalReceipt}
          />
        )}
        {voucher.statutoryAmountEur && voucher.relationshipTotalEur && (
          <>
            <DetailField
              label={t("relationship")}
              value={voucher.relationship}
            />
            <DetailField
              label={t("relationshipTotal")}
              value={formatCash(
                voucher.relationshipTotalEur,
                "EUR",
                numberLocale,
              )}
            />
            <DetailField
              label={t("statutoryAmount")}
              value={formatCash(
                voucher.statutoryAmountEur,
                "EUR",
                numberLocale,
              )}
            />
            <DetailField
              label={t("statutoryRule")}
              value={voucher.statutoryRule}
            />
          </>
        )}
        {voucher.statutoryRateDate && (
          <DetailField
            label={t("statutoryRateDate")}
            value={formatDocDate(voucher.statutoryRateDate, locale)}
          />
        )}
        {voucher.statutoryQuotePerEuro && (
          <DetailField
            label={t("statutoryQuote")}
            value={voucher.statutoryQuotePerEuro}
          />
        )}
        <DetailField
          label={t("recordedAt")}
          value={documentDateFormatter(locale, { includeTime: true }).format(
            new Date(voucher.recordedAt),
          )}
        />
        {voucher.postedBy && (
          <DetailField label={t("postedBy")} value={voucher.postedBy} />
        )}
      </DetailGrid>
    </SectionGroup>
  );
}

export function CashBookWidget({
  field: { children },
}: {
  field: typeof definition.GET.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.GET>();
  const submit = useWidgetOnSubmit();
  const { push } = useWidgetNavigation();
  const user = useWidgetUser();
  const platform = useWidgetPlatform();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const workspaceCompany = useToolCompanyId();
  const scope = form?.watch("companyId");
  const page = form?.watch("page") ?? 1;
  const selectedDesk = form?.watch("deskId");
  const companyId = workspaceCompany ?? scope;
  const tillDuty = useCompanyProfile(companyId)?.profile.tillDuty;
  const result = useWidgetValue<typeof definition.GET>();
  const data =
    result && (!interactive || result.scopeCompanyId === companyId)
      ? result
      : undefined;
  const desk = data?.desks.find(({ id }) => id === data.selectedDeskId);
  const [detail, setDetail] = useState<string>();
  const priorCompany = useRef(companyId);
  const numberLocale = toIntlLocale(locale);

  useEffect(() => {
    if (!interactive || !form) {
      return;
    }
    const changed = priorCompany.current !== companyId;
    priorCompany.current = companyId;
    if (changed) {
      form.setValue("deskId", undefined);
      form.setValue("page", 1);
      setDetail(undefined);
    }
    if (workspaceCompany && workspaceCompany !== scope) {
      form.setValue("companyId", workspaceCompany);
    }
    if (changed || (workspaceCompany && workspaceCompany !== scope)) {
      submit?.();
    }
  }, [companyId, form, interactive, scope, submit, workspaceCompany]);

  const recordable =
    interactive &&
    data &&
    permissionsRegistry.validateEndpointAccess(definition.POST, user, platform)
      .allowed;
  const openAction = (
    action: (typeof CashAction)[keyof typeof CashAction],
  ): void => {
    push(definition.POST, {
      data: {
        companyId,
        action,
        code: action === CashAction.OPEN ? undefined : desk?.code,
        currency: action === CashAction.OPEN ? undefined : desk?.currency,
      },
    });
  };
  const pageTo = (nextPage: number, deskId = selectedDesk): void => {
    setDetail(undefined);
    form?.setValue("deskId", deskId);
    form?.setValue("page", nextPage);
    submit?.();
  };
  const entries = desk
    ? (data?.vouchers ?? []).map((voucher) => ({
        voucher,
        date: formatDocDate(voucher.bookedOn, locale),
        amount: `${voucher.direction === CashAction.OUT ? "−" : "+"}${formatCash(voucher.amount, desk.currency, numberLocale)}`,
        balance: formatCash(voucher.balanceAfter, desk.currency, numberLocale),
      }))
    : [];
  const toggleVoucher = (id: string): void => {
    setDetail((previous) => (previous === id ? undefined : id));
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("title")}
        subtitle={t("description")}
        actions={
          recordable ? (
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => openAction(CashAction.OPEN)}
              >
                {t("actions.open")}
              </Button>
              {desk && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => openAction(CashAction.IN)}
                >
                  {t("actions.in")}
                </Button>
              )}
              {desk && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => openAction(CashAction.OUT)}
                >
                  {t("actions.out")}
                </Button>
              )}
            </Div>
          ) : undefined
        }
      />
      <FormAlertWidget field={{}} />
      {interactive && !workspaceCompany && (
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={children.companyId}
        />
      )}
      {tillDuty && (
        <ResultBanner
          variant="info"
          title={t("tillDutyTitle")}
          message={t("tillDuty", {
            date: formatDocDate(tillDuty.from, locale),
            turnover: formatMoney(tillDuty.turnoverEur, "EUR", locale),
            cash: formatMoney(tillDuty.cashSalesEur, "EUR", locale),
          })}
        />
      )}
      {data && !desk && (
        <EmptyBlock
          title={t("emptyDesks")}
          message={t("emptyDesksHint")}
          action={
            recordable
              ? {
                  label: t("actions.open"),
                  onClick: () => openAction(CashAction.OPEN),
                }
              : undefined
          }
        />
      )}
      {interactive && desk && data && data.desks.length > 1 && (
        <Select value={desk.id} onValueChange={(id) => pageTo(1, id)}>
          <SelectTrigger aria-label={t("desks")}>
            <SelectValue placeholder={t("desks")} />
          </SelectTrigger>
          <SelectContent>
            {data.desks.map((item) => (
              <SelectItem
                key={item.id}
                value={item.id}
              >{`${item.code} · ${item.currency}`}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      {data?.view && (
        <SenseDashboardWidget
          inline
          visibleBlock={(block) =>
            desk !== undefined || block.id !== "cashDeskBalance"
          }
        />
      )}
      {desk && (
        <>
          <Opening desk={desk} />
          <RecordTable
            label={t("vouchers")}
            columns={[
              { id: "number", label: t("number") },
              { id: "date", label: t("date") },
              { id: "reason", label: t("reason") },
              { id: "amount", label: t("amount"), numeric: true },
              { id: "balance", label: t("balanceAfter"), numeric: true },
            ]}
            rows={entries.map(({ voucher, ...row }) => ({
              id: voucher.id,
              cells: {
                number: interactive ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-label={`${t("review")} ${voucher.number}`}
                    aria-expanded={detail === voucher.id}
                    onClick={() => toggleVoucher(voucher.id)}
                  >
                    {voucher.number}
                  </Button>
                ) : (
                  voucher.number
                ),
                ...row,
                reason: voucher.reason,
              },
              expanded:
                detail === voucher.id ? (
                  <Voucher voucher={voucher} desk={desk} />
                ) : undefined,
            }))}
            compact={
              <Div className="flex flex-col gap-2">
                {entries.map(({ voucher, date, amount }) => (
                  <Div key={voucher.id} className="flex flex-col gap-2">
                    <ListItem
                      title={voucher.number}
                      subtitle={`${date} · ${voucher.reason}`}
                      meta={amount}
                      selected={detail === voucher.id}
                      onClick={
                        interactive
                          ? () => toggleVoucher(voucher.id)
                          : undefined
                      }
                    />
                    {detail === voucher.id && (
                      <Voucher voucher={voucher} desk={desk} />
                    )}
                  </Div>
                ))}
              </Div>
            }
            empty={{ title: t("emptyVouchers") }}
          />
          {data && interactive && data.total > data.pageSize && (
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={page <= 1}
                onClick={() => pageTo(page - 1)}
              >
                {t("previous")}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={page * data.pageSize >= data.total}
                onClick={() => pageTo(page + 1)}
              >
                {t("next")}
              </Button>
            </Div>
          )}
        </>
      )}
    </WidgetShell>
  );
}
