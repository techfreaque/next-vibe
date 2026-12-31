"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import type { JSX, ReactNode } from "react";

import { isoToday } from "../shared/logic";
import { cellPill, statusVariant } from "../shared/widget-parts";
import type definition from "./definition";
import type { ContractsRequest } from "./definition";

export function ContractsCollectionControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const companyId = data?.selectedCompanyId ?? form.watch("companyId");
  const scope = (): Pick<ContractsRequest, "companyId" | "kind"> => ({
    companyId: companyId ?? form.getValues("companyId"),
    kind: form.getValues("kind"),
  });
  return (
    <CollectionButtons
      allowed={data?.canManage}
      wrapPresetTabs
      header={
        data?.view && <SenseDashboardWidget inline filters={<></>} />
      }
      main={{
        label: t("list.new"),
        onClick: () => {
          void import("../create/definition").then(({ default: endpoint }) =>
            push(endpoint.POST, {
              data: { ...scope(), startDate: isoToday() },
            }),
          );
        },
      }}
      more={[
        {
          label: t("profitability.titleShort"),
          everybody: true,
          onClick: () => {
            void import("../profitability/definition").then(
              ({ default: endpoint }) => push(endpoint.GET, { data: scope() }),
            );
          },
        },
        {
          label: t("priceCheck.titleShort"),
          everybody: true,
          onClick: () => {
            void import("../price-check/definition").then(
              ({ default: endpoint }) => push(endpoint.GET, { data: scope() }),
            );
          },
        },
      ]}
    >
      {children}
    </CollectionButtons>
  );
}

/** The contracts as a result in a chat; the app shows the shared list. */
export function ContractsWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const contracts = useWidgetValue<typeof definition.GET>()?.contracts ?? [];
  return (
    <CollectionResult
      title={t("list.title")}
      description={t("list.description")}
      empty={t("list.empty")}
      emptyHint={t("list.emptyMessage")}
      rows={contracts.map((row) => ({
        id: row.id,
        title: row.title,
        facts: [
          row.noticeDeadline
            ? t("create.savedDeadline", {
                date: formatDocDate(row.noticeDeadline, locale),
              })
            : t("list.openEnded"),
          row.contractNumber,
          row.partnerName,
          row.endDate
            ? `${t("fields.endDate")} ${formatDocDate(row.endDate, locale)}`
            : t("list.openEnded"),
        ],
        badges: cellPill(row.status, t(row.status), statusVariant(row.status)),
        meta:
          row.monthlyAmount !== null
            ? t("create.savedAmount", {
                amount: formatMoney(row.monthlyAmount, row.currency, locale),
              })
            : row.totalValue
              ? formatMoney(row.totalValue, row.currency, locale)
              : undefined,
      }))}
    />
  );
}
