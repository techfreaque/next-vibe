"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import type { JSX } from "react";

import {
  ContractAction,
  ContractKind,
  ContractStatus,
  ExpiryState,
  MilestoneAction,
  MilestoneStatus,
} from "../enum";
import { PriceDifferenceTable } from "../shared/price-table";
import {
  cellButton,
  cellPill,
  documentVariant,
  expiryVariant,
  milestoneVariant,
  percent,
  statusVariant,
} from "../shared/widget-parts";
import type definition from "./definition";

type Action = (typeof ContractAction)[keyof typeof ContractAction];
type StepAction = (typeof MilestoneAction)[keyof typeof MilestoneAction];

export function ContractDetailWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const intlLocale = toIntlLocale(useWidgetLocale());
  const { push } = useWidgetNavigation();

  if (!data) {
    return (
      <AdminForm title={t("detail.title")}>
        <Div />
      </AdminForm>
    );
  }
  const { contract, prices, milestones, documents, profitability } = data;
  const contractId = contract.id;
  const money = (amount: string | number): string =>
    formatMoney(amount, contract.currency, intlLocale);
  const companyMoney = (amount: number): string =>
    formatMoney(amount, profitability.currency, intlLocale);
  const isCustomer = contract.kind === ContractKind.CUSTOMER;
  const running =
    contract.status === ContractStatus.ACTIVE ||
    contract.status === ContractStatus.DRAFT;

  const openStatus = (action: Action): void => {
    void (async (): Promise<void> => {
      const def = await import("./status/definition");
      push(def.default.POST, {
        urlPathParams: { contractId },
        data: { action },
      });
    })();
  };
  const openTerms = (): void => {
    void (async (): Promise<void> => {
      const def = await import("./terms/definition");
      push(def.default.POST, {
        urlPathParams: { contractId },
        data: {
          title: contract.title,
          endDate: contract.endDate ?? undefined,
          noticeDays: contract.noticeDays,
          reminderDays: contract.reminderDays,
          autoRenew: contract.autoRenew,
          renewalMonths: contract.renewalMonths ?? undefined,
          totalValue:
            contract.totalValue === null
              ? undefined
              : Number(contract.totalValue),
          priceTolerancePercent: Number(contract.priceTolerancePercent),
          terms: contract.terms ?? undefined,
          prices: prices.map((price) => ({
            description: price.description,
            unit: price.unit ?? undefined,
            unitPrice: Number(price.unitPrice),
            productId: price.productId ?? undefined,
          })),
        },
      });
    })();
  };
  const openAddMilestone = (): void => {
    void (async (): Promise<void> => {
      const def = await import("./milestones/add/definition");
      push(def.default.POST, { urlPathParams: { contractId } });
    })();
  };
  const openMilestone = (milestoneId: string, action: StepAction): void => {
    void (async (): Promise<void> => {
      const def = await import("./milestones/[milestoneId]/definition");
      push(def.default.POST, {
        urlPathParams: { contractId, milestoneId },
        data: { action },
      });
    })();
  };
  const openLink = (milestoneId?: string): void => {
    void (async (): Promise<void> => {
      const def = await import("./documents/definition");
      push(def.default.POST, {
        urlPathParams: { contractId },
        data: { companyId: contract.companyId, milestoneId },
      });
    })();
  };

  const milestoneButton = (
    row: (typeof milestones)[number],
  ): JSX.Element | string => {
    if (!data.canManage) {
      return "";
    }
    if (row.status === MilestoneStatus.OPEN) {
      return cellButton(t("enums.milestoneAction.complete"), (): void =>
        openMilestone(row.id, MilestoneAction.COMPLETE),
      );
    }
    if (row.status === MilestoneStatus.DONE) {
      return isCustomer && row.amount
        ? cellButton(t("enums.milestoneAction.invoice"), (): void =>
            openMilestone(row.id, MilestoneAction.INVOICE),
          )
        : cellButton(t("detail.linkBill"), (): void => openLink(row.id));
    }
    return "";
  };

  return (
    <AdminForm
      width="wide"
      title={`${contract.contractNumber} ${contract.title}`}
      description={`${contract.partnerName} · ${t(contract.kind)}`}
      primaryAction={
        data.canSign && contract.status === ContractStatus.DRAFT ? (
          <Button
            size="sm"
            onClick={(): void => openStatus(ContractAction.ACTIVATE)}
          >
            {t("enums.action.activate")}
          </Button>
        ) : data.canSign &&
          contract.endDate &&
          (contract.status === ContractStatus.ACTIVE ||
            contract.status === ContractStatus.EXPIRED) ? (
          <Button
            size="sm"
            onClick={(): void => openStatus(ContractAction.RENEW)}
          >
            {t("enums.action.renew")}
          </Button>
        ) : undefined
      }
      secondaryActions={
        <Div className="flex flex-wrap gap-2">
          {data.canManage && contract.status !== ContractStatus.TERMINATED ? (
            <Button size="sm" variant="outline" onClick={openTerms}>
              {t("terms.titleShort")}
            </Button>
          ) : null}
          {data.canManage && running ? (
            <Button size="sm" variant="outline" onClick={openAddMilestone}>
              {t("milestoneAdd.titleShort")}
            </Button>
          ) : null}
          {data.canManage ? (
            <Button
              size="sm"
              variant="outline"
              onClick={(): void => openLink()}
            >
              {t("documents.titleShort")}
            </Button>
          ) : null}
          {data.canSign && running ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={(): void => openStatus(ContractAction.TERMINATE)}
            >
              {t("enums.action.terminate")}
            </Button>
          ) : null}
        </Div>
      }
    >
      {contract.expiry === ExpiryState.ACT_NOW ||
      contract.expiry === ExpiryState.NOTICE_PASSED ? (
        <ResultBanner
          variant="warning"
          title={t(contract.expiry)}
          message={
            contract.noticeDeadline
              ? `${t("fields.noticeDeadline")}: ${contract.noticeDeadline}. ${contract.autoRenew ? t("detail.autoRenewWarning") : t("detail.endWarning")}`
              : undefined
          }
        />
      ) : null}
      <DetailGrid columns={3}>
        <DetailField
          label={t("fields.status")}
          value={cellPill(
            contract.status,
            t(contract.status),
            statusVariant(contract.status),
          )}
        />
        <DetailField
          label={t("fields.expiry")}
          value={cellPill(
            contract.expiry,
            t(contract.expiry),
            expiryVariant(contract.expiry),
          )}
        />
        <DetailField
          label={t("fields.version")}
          value={String(contract.version)}
        />
        <DetailField label={t("fields.startDate")} value={contract.startDate} />
        <DetailField
          label={t("fields.endDate")}
          value={contract.endDate ?? t("list.openEnded")}
        />
        <DetailField
          label={t("fields.noticeDeadline")}
          value={contract.noticeDeadline ?? "-"}
        />
        <DetailField
          label={t("fields.autoRenew")}
          value={
            contract.autoRenew
              ? t("detail.renewsEvery", { months: contract.renewalMonths ?? 0 })
              : t("detail.noRenewal")
          }
        />
        <DetailField
          label={t("fields.totalValue")}
          value={contract.totalValue ? money(contract.totalValue) : "-"}
        />
        <DetailField
          label={t("fields.tolerance")}
          value={`${Number(contract.priceTolerancePercent)} %`}
        />
        <DetailField
          label={t("fields.project")}
          value={contract.projectName ?? "-"}
        />
        <DetailField label={t("fields.owner")} value={contract.owner ?? "-"} />
        <DetailField
          label={t("detail.signed")}
          value={
            contract.signedAt
              ? `${contract.signedBy ?? ""} · ${contract.signedAt.slice(0, 10)}`
              : "-"
          }
        />
      </DetailGrid>
      {contract.terminationReason ? (
        <ResultBanner
          variant="warning"
          title={`${t("enums.status.terminated")} ${contract.terminatedAt?.slice(0, 10) ?? ""}`}
          message={contract.terminationReason}
        />
      ) : null}
      {contract.terms ? (
        <ResultBanner
          variant="info"
          title={t("fields.terms")}
          message={contract.terms}
        />
      ) : null}

      <DetailGrid columns={3}>
        <DetailField
          label={t("profitability.revenue")}
          value={companyMoney(profitability.revenue)}
        />
        <DetailField
          label={t("profitability.cost")}
          value={companyMoney(profitability.totalCost)}
        />
        <DetailField
          label={t("profitability.margin")}
          value={`${companyMoney(profitability.margin)} (${percent(profitability.marginRate)})`}
        />
        <DetailField
          label={t("profitability.remaining")}
          value={
            profitability.remainingValue === null
              ? "-"
              : companyMoney(profitability.remainingValue)
          }
        />
      </DetailGrid>
      {profitability.unconvertedDocuments > 0 ||
      profitability.labourHoursWithoutCost > 0 ? (
        <ResultBanner
          variant="warning"
          title={t("profitability.incomplete")}
          message={t("profitability.incompleteDetail", {
            documents: profitability.unconvertedDocuments,
            hours: profitability.labourHoursWithoutCost,
          })}
        />
      ) : null}

      <RecordTable
        label={t("fields.prices")}
        empty={{
          title: t("detail.noPrices"),
          message: t("detail.noPricesHint"),
        }}
        compact={
          <DetailGrid columns={1}>
            {prices.map((price) => (
              <DetailField
                key={price.id}
                label={price.description}
                value={`${money(price.unitPrice)}${price.unit ? ` / ${price.unit}` : ""}`}
              />
            ))}
          </DetailGrid>
        }
        columns={[
          { id: "item", label: t("fields.item") },
          { id: "unit", label: t("fields.unit") },
          { id: "price", label: t("fields.unitPrice"), numeric: true },
        ]}
        rows={prices.map((price) => ({
          id: price.id,
          cells: {
            item: price.description,
            unit: price.unit ?? "-",
            price: money(price.unitPrice),
          },
        }))}
      />

      <RecordTable
        label={t("fields.milestones")}
        empty={{
          title: t("detail.noMilestones"),
          message: t("detail.noMilestonesHint"),
        }}
        compact={
          <DetailGrid columns={1}>
            {milestones.map((row) => (
              <DetailField
                key={row.id}
                label={row.title}
                value={`${t(row.status)} · ${row.dueDate ?? "-"}`}
              />
            ))}
          </DetailGrid>
        }
        columns={[
          { id: "title", label: t("fields.milestoneTitle") },
          { id: "due", label: t("fields.dueDate") },
          { id: "amount", label: t("fields.amount"), numeric: true },
          { id: "status", label: t("fields.status") },
          { id: "document", label: t("priceCheck.document") },
          { id: "action", label: "" },
        ]}
        rows={milestones.map((row) => ({
          id: row.id,
          cells: {
            title: row.title,
            due: row.overdue
              ? `${row.dueDate ?? ""} (${t("detail.overdue")})`
              : (row.dueDate ?? "-"),
            amount: row.amount ? money(row.amount) : "-",
            status: cellPill(
              row.status,
              t(row.status),
              milestoneVariant(row.status),
            ),
            document: row.documentNumber ?? "-",
            action: milestoneButton(row),
          },
        }))}
      />

      <RecordTable
        label={t("fields.documents")}
        empty={{
          title: t("detail.noDocuments"),
          message: t("detail.noDocumentsHint"),
        }}
        compact={
          <DetailGrid columns={1}>
            {documents.map((doc) => (
              <DetailField
                key={doc.documentId}
                label={`${t(doc.documentType)} ${doc.number ?? "-"}`}
                value={`${t(doc.state)} · ${formatMoney(doc.total, doc.currency, intlLocale)}`}
              />
            ))}
          </DetailGrid>
        }
        columns={[
          { id: "type", label: t("priceCheck.document") },
          { id: "number", label: t("fields.contractNumber") },
          { id: "date", label: t("priceCheck.date") },
          { id: "state", label: t("fields.status") },
          { id: "total", label: t("detail.total"), numeric: true },
        ]}
        rows={documents.map((doc) => ({
          id: doc.documentId,
          cells: {
            type: t(doc.documentType),
            number: doc.number ?? "-",
            date: doc.date ?? "-",
            state: cellPill(
              doc.state,
              t(doc.state),
              documentVariant(doc.state),
            ),
            total: formatMoney(doc.total, doc.currency, intlLocale),
          },
        }))}
      />

      <PriceDifferenceTable
        rows={data.priceIssues}
        t={t}
        intlLocale={intlLocale}
        showContract={false}
      />

      <RecordTable
        label={t("fields.revisions")}
        compact={
          <DetailGrid columns={1}>
            {data.revisions.map((revision) => (
              <DetailField
                key={`${revision.changedAt}:${revision.event}`}
                label={revision.changedAt.slice(0, 10)}
                value={
                  revision.note
                    ? `${revision.event}: ${revision.note}`
                    : revision.event
                }
              />
            ))}
          </DetailGrid>
        }
        columns={[
          { id: "when", label: t("priceCheck.date") },
          { id: "event", label: t("detail.event") },
          { id: "version", label: t("fields.version"), numeric: true },
          { id: "by", label: t("detail.by") },
          { id: "note", label: t("fields.note") },
        ]}
        rows={data.revisions.map((revision, index) => ({
          id: `${index}`,
          cells: {
            when: revision.changedAt.slice(0, 10),
            event: revision.event,
            version: String(revision.version),
            by: revision.changedBy ?? "-",
            note: revision.note ?? "",
          },
        }))}
      />
    </AdminForm>
  );
}
