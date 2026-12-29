"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ListItem } from "next-vibe/ui/components/list-item";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { StatusPill } from "next-vibe/ui/components/status-pill";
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

import instalments from "../definition";
import type definition from "./definition";
import {
  itemStatusVariant,
  openPart,
  planStatusVariant,
} from "./shared/display";

export function InstalmentPlanWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  if (!data) {
    return (
      <AdminRecordDetail
        title={t("instalments.plansSection")}
        state={{ kind: "loading", label: t("instalments.plansSection") }}
      />
    );
  }
  const { companyId, plan, canManage } = data;
  const openRecordPayment = (
    planId: string,
    instalmentIndex?: number,
    suggestedAmount?: string,
  ): void => {
    if (!companyId) {
      return;
    }
    const todayIso = new Date().toISOString().slice(0, 10);
    navigation.push(instalments.POST, {
      data: {
        companyId,
        action: "record_payment",
        planId,
        instalmentIndex: instalmentIndex ?? null,
        paymentAmount: suggestedAmount ?? "",
        paidAt: todayIso,
        instalmentCount: 3,
        cadence: "MONTHLY",
        intervalDays: 30,
      },
      popNavigationOnSuccess: 1,
    });
  };

  const openRenegotiate = (planId: string): void => {
    if (!companyId) {
      return;
    }
    const todayIso = new Date().toISOString().slice(0, 10);
    navigation.push(instalments.POST, {
      data: {
        companyId,
        action: "renegotiate_plan",
        planId,
        instalmentCount: 3,
        firstDueDate: todayIso,
        cadence: "MONTHLY",
        intervalDays: 30,
        instalmentIndex: null,
      },
      popNavigationOnSuccess: 1,
    });
  };

  /** Ends a plan: shown once more with room for a note before it is saved. */
  const openEndPlan = (
    planId: string,
    action: "mark_defaulted" | "cancel_plan",
  ): void => {
    if (!companyId) {
      return;
    }
    navigation.push(instalments.POST, {
      data: {
        companyId,
        action,
        planId,
        instalmentCount: 3,
        cadence: "MONTHLY",
        intervalDays: 30,
        instalmentIndex: null,
      },
      popNavigationOnSuccess: 1,
    });
  };

  const canAct =
    interactive &&
    canManage &&
    (plan.status === "ACTIVE" || plan.status === "DEFAULTED");
  const isActive = plan.status === "ACTIVE";
  return (
    <AdminRecordDetail
      wideBody
      title={plan.planNumber}
      subtitle={plan.invoiceNumber}
      status={{
        status: plan.status,
        variant: planStatusVariant(plan.status),
        label: t(`instalmentPlanStatus.${plan.status}`),
      }}
      primaryAction={
        canAct && isActive
          ? {
              key: "payment",
              label: t("instalments.recordPaymentAction"),
              onClick: () => openRecordPayment(plan.id),
            }
          : undefined
      }
      secondaryActions={
        canAct
          ? [
              {
                key: "renegotiate",
                label: t("instalments.renegotiateAction"),
                onClick: () => openRenegotiate(plan.id),
              },
              ...(isActive
                ? [
                    {
                      key: "default",
                      label: t("instalments.markDefaultedAction"),
                      onClick: () => openEndPlan(plan.id, "mark_defaulted"),
                    },
                  ]
                : []),
              {
                key: "cancel",
                label: t("instalments.cancelAction"),
                onClick: () => openEndPlan(plan.id, "cancel_plan"),
              },
            ]
          : undefined
      }
      facts={[
        {
          key: "agreed",
          label: t("fields.totalAgreedAmount"),
          value: formatMoney(plan.totalAgreedAmount, plan.currency, locale),
        },
        {
          key: "paid",
          label: t("fields.paidAmount"),
          value: formatMoney(plan.totalPaidAmount, plan.currency, locale),
        },
        {
          key: "remaining",
          label: t("fields.amount"),
          value: formatMoney(plan.totalRemainingAmount, plan.currency, locale),
        },
        { key: "note", label: t("fields.note"), value: plan.note },
      ]}
    >
      <RecordTable
        label={`${plan.planNumber} ${t("instalments.scheduleSection")}`}
        columns={[
          { id: "index", label: t("fields.instalmentIndex") },
          { id: "dueDate", label: t("fields.dueDate") },
          { id: "amount", label: t("fields.amount") },
          { id: "paidAmount", label: t("fields.paidAmount") },
          { id: "status", label: t("fields.status") },
          ...(interactive && canManage && plan.status === "ACTIVE"
            ? [{ id: "actions", label: t("fields.action") }]
            : []),
        ]}
        rows={plan.instalments.map((inst) => {
          const statusPill = (
            <StatusPill
              status={inst.status}
              variant={itemStatusVariant(inst.status)}
              label={t(`instalmentItemStatus.${inst.status}`)}
            />
          );
          const payButton =
            inst.status === "PENDING" || inst.status === "OVERDUE" ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  openRecordPayment(plan.id, inst.index, openPart(inst))
                }
              >
                {t("instalments.recordPaymentAction")}
              </Button>
            ) : (
              t("common.notAvailable")
            );
          return {
            id: `${plan.id}:${inst.index}`,
            cells: {
              index: t("instalments.instalmentNumber", {
                index: inst.index,
              }),
              dueDate: formatDocDate(inst.dueDate, locale),
              amount: formatMoney(inst.amount, plan.currency, locale),
              paidAmount: formatMoney(inst.paidAmount, plan.currency, locale),
              status: statusPill,
              ...(interactive && canManage && plan.status === "ACTIVE"
                ? { actions: payButton }
                : {}),
            },
          };
        })}
        compact={
          <Div className="flex flex-col gap-1.5">
            {plan.instalments.map((inst) => (
              <ListItem
                key={`${plan.id}:${inst.index}`}
                title={`${t("instalments.instalmentNumber", { index: inst.index })} · ${formatDocDate(inst.dueDate, locale)}`}
                subtitle={`${formatMoney(inst.paidAmount, plan.currency, locale)} / ${formatMoney(inst.amount, plan.currency, locale)}`}
                meta={t(`instalmentItemStatus.${inst.status}`)}
                actions={
                  interactive &&
                  canManage &&
                  plan.status === "ACTIVE" &&
                  (inst.status === "PENDING" || inst.status === "OVERDUE") ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        openRecordPayment(plan.id, inst.index, openPart(inst))
                      }
                    >
                      {t("instalments.recordPaymentAction")}
                    </Button>
                  ) : undefined
                }
              />
            ))}
          </Div>
        }
      />
    </AdminRecordDetail>
  );
}
