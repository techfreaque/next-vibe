"use client";

import { Div } from "next-vibe/ui/components/div";
import { Progress, ProgressIndicator } from "next-vibe/ui/components/progress";
import { P } from "next-vibe/ui/components/typography";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import limits from "../definition";
import type definition from "./definition";
import { alertPillVariant, progressBarColor } from "./shared/display";

export function CreditLimitRecordWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  if (!data) {
    return (
      <AdminRecordDetail
        title={t("limits.tableSection")}
        state={{ kind: "loading", label: t("limits.tableSection") }}
      />
    );
  }
  const { item, companyId, canManage } = data;
  const money = (amount: string): string =>
    formatMoney(amount, item.currency, locale);
  const utilization = Math.min(100, item.utilizationPercent);
  const openUpsertLimit = (preset?: {
    customerEmail: string;
    customerName: string | null;
    currency: string;
    creditLimit: string;
    warningThresholdPercent: number;
    creditHold: boolean;
    holdReason: string | null;
  }): void => {
    if (!companyId) {
      return;
    }
    navigation.push(limits.POST, {
      data: {
        companyId,
        action: "upsert_limit",
        customerEmail: preset?.customerEmail ?? "",
        customerName: preset?.customerName ?? "",
        currency: preset?.currency ?? "EUR",
        creditLimit: preset?.creditLimit ?? "5000.00",
        warningThresholdPercent: preset?.warningThresholdPercent ?? 80,
        creditHold: preset?.creditHold ?? false,
        holdReason: preset?.holdReason ?? "",
      },
      popNavigationOnSuccess: 1,
    });
  };

  const openPlaceHold = (customerEmail: string): void => {
    if (!companyId) {
      return;
    }
    navigation.push(limits.POST, {
      data: {
        companyId,
        action: "set_credit_hold",
        customerEmail,
        creditHold: true,
        holdReason: "",
      },
      popNavigationOnSuccess: 1,
    });
  };

  const releaseHoldNow = (customerEmail: string): void => {
    if (!companyId) {
      return;
    }
    navigation.push(limits.POST, {
      data: {
        companyId,
        action: "release_credit_hold",
        customerEmail,
        currency: item.currency,
        creditLimit: item.creditLimit,
        warningThresholdPercent: item.warningThresholdPercent,
        creditHold: false,
      },
      popNavigationOnSuccess: 1,
    });
  };

  return (
    <AdminRecordDetail
      wideBody
      title={item.customerName || item.customerEmail}
      subtitle={item.customerName ? item.customerEmail : undefined}
      status={{
        status: item.alertStatus,
        label: t(`alertStatus.${item.alertStatus}`),
        variant: alertPillVariant(item.alertStatus),
      }}
      primaryAction={
        interactive && canManage
          ? {
              key: "edit",
              label: t("limits.editAction"),
              onClick: () => openUpsertLimit(item),
            }
          : undefined
      }
      secondaryActions={
        interactive && canManage
          ? [
              item.creditHold
                ? {
                    key: "release",
                    label: t("limits.releaseHoldAction"),
                    onClick: () => releaseHoldNow(item.customerEmail),
                  }
                : {
                    key: "hold",
                    label: t("limits.placeHoldAction"),
                    onClick: () => openPlaceHold(item.customerEmail),
                  },
            ]
          : undefined
      }
      facts={[
        {
          key: "limit",
          label: t("fields.creditLimit"),
          value: money(item.creditLimit),
        },
        {
          key: "exposure",
          label: t("fields.openExposure"),
          value: money(item.openExposure),
        },
        {
          key: "overdue",
          label: t("fields.overdueExposure"),
          value: money(item.overdueExposure),
        },
        {
          key: "available",
          label: t("fields.availableCredit"),
          value: money(item.availableCredit),
        },
        {
          key: "hold",
          label: t("fields.holdReason"),
          value: item.holdReason ?? t("common.notAvailable"),
        },
      ]}
    >
      <Div className="flex flex-col gap-2">
        <P>
          {t("limits.utilizationLabel", {
            percent: item.utilizationPercent.toFixed(1),
          })}
        </P>
        <Progress value={utilization} max={100}>
          <ProgressIndicator
            value={utilization}
            className={progressBarColor(item.alertStatus)}
          />
        </Progress>
        {item.otherCurrencyOpenCount > 0 && (
          <P className="text-sm text-warning">
            {t("common.otherCurrenciesNote", {
              count: item.otherCurrencyOpenCount,
            })}
          </P>
        )}
      </Div>
    </AdminRecordDetail>
  );
}
