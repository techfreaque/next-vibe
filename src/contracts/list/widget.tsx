"use client";

import { BlockResult } from "next-vibe/dataflow/dashboard/widget/results";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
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
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import { type JSX, type ReactNode, useMemo } from "react";

import { CONTRACT_FIGURES_ALIAS } from "../figures/constants";
import contractFigures from "../figures/definition";
import { scopedTranslation as figuresTranslation } from "../figures/localization";
import { isoToday } from "../shared/logic";
import { cellPill, statusVariant } from "../shared/widget-parts";
import type definition from "./definition";
import type { ContractsRequest } from "./definition";

function MonthlyContractCosts({
  companyId,
}: {
  companyId: string;
}): JSX.Element {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { t } = figuresTranslation.scopedT(locale);
  const options = useMemo(
    () => ({
      read: { initialState: { companyId, figures: ["monthlyOutgoingCosts"] } },
    }),
    [companyId],
  );
  const { read } = useEndpoint(contractFigures, options, logger, user);
  const result = read?.data?.monthlyOutgoingCosts;
  if (!result && read?.response?.success !== false) {
    return <LoadingBlock />;
  }
  return (
    <BlockResult
      locale={locale}
      period={null}
      block={{
        id: "monthlyOutgoingCosts",
        source: {
          tool: CONTRACT_FIGURES_ALIAS,
          figure: "monthlyOutgoingCosts",
        },
        display: "table",
        width: 12,
        heading: t("figures.monthlyOutgoingCosts"),
        result: result ?? null,
        problem:
          read?.response?.success === false ? read.response.message : undefined,
      }}
    />
  );
}

export function ContractsCollectionControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const locale = useWidgetLocale();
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
        companyId ? (
          <MonthlyContractCosts key={companyId} companyId={companyId} />
        ) : undefined
      }
      renderCell={(columnId, value) => {
        if (columnId !== "noticeDeadline" || typeof value !== "string") {
          return undefined;
        }
        const date = formatDocDate(value, locale);
        return (
          <>
            <Span className="@2xl/rw:hidden">
              {t("create.savedDeadline", { date })}
            </Span>
            <Span className="hidden @2xl/rw:inline">{date}</Span>
          </>
        );
      }}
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
