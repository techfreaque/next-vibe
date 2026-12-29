"use client";

import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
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
import type { JSX } from "react";

import charges from "../definition";
import type definition from "./definition";
import { draftStatusVariant } from "./shared/status";

export function LateChargeRecordWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  if (!data) {
    return (
      <AdminRecordDetail
        title={t("lateCharges.draftsSection")}
        state={{ kind: "loading", label: t("lateCharges.draftsSection") }}
      />
    );
  }
  const { draft, companyId, canManage } = data;
  const money = (amount: string): string =>
    formatMoney(amount, draft.currency, locale);
  const act = (action: "approve_draft" | "waive_draft"): void => {
    navigation.push(charges.POST, {
      data: {
        companyId,
        action,
        draftId: draft.id,
        regime: draft.regime,
        annualInterestRatePercent: draft.annualInterestRatePercent,
      },
      popNavigationOnSuccess: 1,
    });
  };
  return (
    <AdminRecordDetail
      wideBody
      title={draft.invoiceNumber}
      subtitle={formatDocDate(draft.asOfDate, locale)}
      status={{
        status: draft.status,
        label: t(`lateChargeStatus.${draft.status}`),
        variant: draftStatusVariant(draft.status),
      }}
      primaryAction={
        interactive && canManage && draft.status === "DRAFT"
          ? {
              key: "approve",
              label: t("lateCharges.approveAction"),
              onClick: () => act("approve_draft"),
            }
          : undefined
      }
      secondaryActions={
        interactive && canManage && draft.status !== "WAIVED"
          ? [
              {
                key: "waive",
                label: t("lateCharges.waiveAction"),
                onClick: () => act("waive_draft"),
              },
            ]
          : undefined
      }
      facts={[
        {
          key: "date",
          label: t("fields.asOfDate"),
          value: t("lateCharges.daysOverdueLabel", { days: draft.daysOverdue }),
        },
        {
          key: "regime",
          label: t("fields.regime"),
          value: t(`lateChargeRegime.${draft.regime}`),
        },
        {
          key: "principal",
          label: t("fields.principalAmount"),
          value: money(draft.principalAmount),
        },
        {
          key: "interest",
          label: t("fields.interestAmount"),
          value: `${money(draft.interestAmount)} (${draft.annualInterestRatePercent}%/${draft.dayCountBasis})`,
        },
        {
          key: "recovery",
          label: t("fields.flatRecoveryAmount"),
          value: money(draft.flatRecoveryAmount),
        },
        {
          key: "penalty",
          label: t("fields.contractualPenaltyAmount"),
          value: money(draft.contractualPenaltyAmount),
        },
        {
          key: "total",
          label: t("fields.totalChargeAmount"),
          value: money(draft.totalChargeAmount),
        },
        { key: "note", label: t("fields.note"), value: draft.note },
      ]}
    >
      <ResultBanner
        variant="warning"
        title={t("lateCharges.disclaimerTitle")}
        message={data.disclaimer}
      />
    </AdminRecordDetail>
  );
}
