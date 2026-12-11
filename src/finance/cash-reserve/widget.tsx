"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";
import { ReserveState } from "./enum";

export function CashReserveWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const { push } = useWidgetNavigation();
  const c = field.children;
  const companyId = form?.watch("companyId");
  const money = (amount: string): string =>
    formatMoney(amount, data?.currency ?? "EUR", intlLocale);

  const openPolicy = (): void => {
    if (!data) {
      return;
    }
    void (async (): Promise<void> => {
      const def = await import("./policy/definition");
      push(def.default.POST, {
        data: {
          companyId,
          reserveMonths: data.policy.reserveMonths,
          minimumAmount: Number(data.policy.minimumAmount),
          horizonDays: data.policy.horizonDays,
          outflowBufferPercent: data.policy.outflowBufferPercent,
          receivablesPercent: data.policy.receivablesPercent,
          averageMonths: data.policy.averageMonths,
        },
      });
    })();
  };
  const openPlan = (): void => {
    void (async (): Promise<void> => {
      const def = await import("@/payment/bill/payment-plan/definition");
      push(def.default.GET, { data: { companyId } });
    })();
  };

  const banner = data
    ? data.state === ReserveState.SHORT
      ? {
          variant: "danger" as const,
          message: t("reserve.short", {
            cash: money(data.cash),
            required: money(data.requiredReserve),
          }),
        }
      : data.state === ReserveState.TIGHT
        ? {
            variant: "warning" as const,
            message: t("reserve.tight", {
              date: data.breachDate ?? "",
              lowest: money(data.lowestBalance),
            }),
          }
        : {
            variant: "success" as const,
            message: t("reserve.ok", {
              free: money(data.freeCash),
              date: data.horizonEnd,
            }),
          }
    : null;

  return (
    <AdminForm
      width="wide"
      title={t("reserve.title")}
      description={t("reserve.description")}
      primaryAction={
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "reserve.show" }}
        />
      }
      secondaryActions={
        data ? (
          <Div className="flex flex-wrap gap-2">
            {data.canManage ? (
              <Button size="sm" variant="outline" onClick={openPolicy}>
                {t("reserve.editPolicy")}
              </Button>
            ) : null}
            <Button size="sm" variant="ghost" onClick={openPlan}>
              {t("reserve.openPlan")}
            </Button>
          </Div>
        ) : undefined
      }
      result={
        data && banner ? (
          <Div className="flex flex-col gap-4">
            <ResultBanner
              variant={banner.variant}
              title={t(data.state)}
              message={banner.message}
            />
            {data.policy.saved ? null : (
              <ResultBanner
                variant="info"
                title={t("reserve.defaultPolicyTitle")}
                message={t("reserve.defaultPolicy")}
              />
            )}
            <DetailGrid columns={3}>
              <DetailField label={t("fields.cash")} value={money(data.cash)} />
              <DetailField
                label={t("fields.requiredReserve")}
                value={money(data.requiredReserve)}
              />
              <DetailField
                label={t("fields.freeCash")}
                value={money(data.freeCash)}
              />
              <DetailField
                label={t("fields.monthlyCosts")}
                value={t("reserve.costBasis", {
                  amount: money(data.monthlyCosts),
                  months: data.policy.averageMonths,
                  reserveMonths: data.policy.reserveMonths,
                })}
              />
              <DetailField
                label={t("fields.plannedPayments")}
                value={t("reserve.withBuffer", {
                  amount: money(data.plannedPayments),
                  buffered: money(data.plannedPaymentsBuffered),
                })}
              />
              <DetailField
                label={t("fields.receivablesDue")}
                value={t("reserve.counted", {
                  amount: money(data.receivablesDue),
                  counted: money(data.receivablesCounted),
                })}
              />
              <DetailField
                label={t("fields.lowestBalance")}
                value={`${money(data.lowestBalance)} · ${data.lowestDate}`}
              />
              <DetailField
                label={t("fields.heldBills")}
                value={money(data.heldBills)}
              />
              <DetailField
                label={t("fields.horizonEnd")}
                value={data.horizonEnd}
              />
            </DetailGrid>
            {data.excludedCurrencies.length > 0 ? (
              <ResultBanner
                variant="info"
                title={t("fields.excludedCurrencies")}
                message={t("reserve.excluded", {
                  currencies: data.excludedCurrencies.join(", "),
                })}
              />
            ) : null}
            {data.days.length > 0 ? (
              <RecordTable
                label={t("fields.days")}
                compact={
                  <DetailGrid columns={1}>
                    {data.days.map((day) => (
                      <DetailField
                        key={day.date}
                        label={
                          day.belowReserve
                            ? `${day.date} · ${t("reserve.belowReserve")}`
                            : day.date
                        }
                        value={`-${money(day.outflow)} +${money(day.inflow)} = ${money(day.balance)}`}
                      />
                    ))}
                  </DetailGrid>
                }
                columns={[
                  { id: "date", label: t("fields.date") },
                  { id: "out", label: t("fields.outflow"), numeric: true },
                  { id: "in", label: t("fields.inflow"), numeric: true },
                  { id: "balance", label: t("fields.balance"), numeric: true },
                ]}
                rows={data.days.map((day) => ({
                  id: day.date,
                  cells: {
                    date: day.belowReserve
                      ? `${day.date} · ${t("reserve.belowReserve")}`
                      : day.date,
                    out: money(day.outflow),
                    in: money(day.inflow),
                    balance: money(day.balance),
                  },
                }))}
              />
            ) : null}
            <RecordTable
              label={t("fields.cashAccounts")}
              compact={
                <DetailGrid columns={1}>
                  {data.cashAccounts.map((account) => (
                    <DetailField
                      key={account.accountId}
                      label={`${account.code} ${account.name}`}
                      value={money(account.balance)}
                    />
                  ))}
                </DetailGrid>
              }
              columns={[
                { id: "account", label: t("fields.account") },
                { id: "balance", label: t("fields.balance"), numeric: true },
              ]}
              rows={data.cashAccounts.map((account) => ({
                id: account.accountId,
                cells: {
                  account: `${account.code} ${account.name}`,
                  balance: money(account.balance),
                },
              }))}
            />
          </Div>
        ) : undefined
      }
    >
      <AdminFormSection title={t("reserve.titleShort")} columns={2}>
        <EntityPickerFieldWidget fieldName="companyId" field={c.companyId} />
      </AdminFormSection>
    </AdminForm>
  );
}
