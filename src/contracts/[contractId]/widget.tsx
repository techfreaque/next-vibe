"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  RecordFieldGroup,
  RecordFieldGroups,
  RecordFormView,
  RecordSheet,
  RecordSheetTitle,
} from "next-vibe/unified-ui/templates/record/form-view";
import { useRecordPage } from "next-vibe/unified-ui/templates/record/page-context";
import { RecordStatusbar } from "next-vibe/unified-ui/templates/record/statusbar";
import type { JSX } from "react";

import {
  ContractAction,
  ContractDocumentType,
  ContractKind,
  ContractStatus,
  ExpiryState,
  MilestoneAction,
  MilestoneStatus,
} from "../enum";
import { PriceDifferenceTable } from "../shared/price-table";
import { cellButton, percent } from "../shared/widget-parts";
import type definition from "./definition";
import {
  AgreedPrices,
  ContractDocuments,
  ContractHistory,
  ContractMilestones,
  ContractSection,
} from "./sections";

type Response = (typeof definition.GET)["types"]["ResponseOutput"];
type Action = (typeof ContractAction)[keyof typeof ContractAction];
type StepAction = (typeof MilestoneAction)[keyof typeof MilestoneAction];

/** One contract: where it stands, what was agreed, what was billed. */
export function ContractDetailWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push, canGoBack, pop } = useWidgetNavigation();
  const isInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const interactive = isInteractive && !responseOnly;
  const recordPage = useRecordPage();

  if (!data) {
    return <Div />;
  }
  const { contract, prices, milestones, documents, profitability } = data;
  const contractId = contract.id;
  const money = (amount: string | number): string =>
    formatMoney(amount, contract.currency, locale);
  const companyMoney = (amount: number): string =>
    formatMoney(amount, profitability.currency, locale);
  const day = (date: string | null): string | null =>
    date && formatDocDate(date, locale);
  const isCustomer = contract.kind === ContractKind.CUSTOMER;
  const running =
    contract.status === ContractStatus.ACTIVE ||
    contract.status === ContractStatus.DRAFT;
  const canManage = interactive && data.canManage;
  const canSign = interactive && data.canSign;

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
          monthlyAmount:
            contract.monthlyAmount === null
              ? null
              : Number(contract.monthlyAmount),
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

  const openDocument = (
    documentType: Response["documents"][number]["documentType"],
    documentId: string,
  ): void => {
    if (documentType === ContractDocumentType.INVOICE) {
      void import("@/payment/invoice/[invoiceId]/get/definition").then((def) =>
        push(def.default.GET, { urlPathParams: { invoiceId: documentId } }),
      );
      return;
    }
    void import("@/payment/bill/[billId]/get/definition").then((def) =>
      push(def.default.GET, { urlPathParams: { billId: documentId } }),
    );
  };
  const openPartner = (): void => {
    void import("@/contacts/partner/[partnerId]/get/definition").then((def) =>
      push(def.default.GET, {
        urlPathParams: { partnerId: contract.partnerId },
      }),
    );
  };
  const openProject = (projectId: string): void => {
    void import("@/projects/project/[projectId]/get/definition").then((def) =>
      push(def.default.GET, { urlPathParams: { projectId } }),
    );
  };
  const link = (label: string, onClick: () => void): JSX.Element | string =>
    interactive ? (
      <Button
        type="button"
        variant="link"
        size="unset"
        className="h-auto min-w-0 justify-start text-start whitespace-normal"
        onClick={onClick}
      >
        {label}
      </Button>
    ) : (
      label
    );

  const milestoneAction = (
    row: Response["milestones"][number],
  ): JSX.Element | null => {
    if (!canManage) {
      return null;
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
    if (row.status === MilestoneStatus.CANCELLED) {
      return cellButton(t("enums.milestoneAction.reopen"), (): void =>
        openMilestone(row.id, MilestoneAction.REOPEN),
      );
    }
    return null;
  };
  /** A billed milestone opens its document. */
  const milestoneOpen = (
    row: Response["milestones"][number],
  ): (() => void) | undefined => {
    const billed = documents.find((doc) => doc.documentId === row.documentId);
    return interactive && billed
      ? (): void => openDocument(billed.documentType, billed.documentId)
      : undefined;
  };

  const heading = contract.title;
  const canRenew =
    canSign &&
    contract.endDate !== null &&
    (contract.status === ContractStatus.ACTIVE ||
      contract.status === ContractStatus.EXPIRED);
  const buttons = interactive ? (
    <>
      {canSign && contract.status === ContractStatus.DRAFT ? (
        <Button
          type="button"
          size="sm"
          onClick={(): void => openStatus(ContractAction.ACTIVATE)}
        >
          {t("enums.action.activate")}
        </Button>
      ) : null}
      {canRenew ? (
        <Button
          type="button"
          size="sm"
          onClick={(): void => openStatus(ContractAction.RENEW)}
        >
          {t("enums.action.renew")}
        </Button>
      ) : null}
      {canManage && contract.status !== ContractStatus.TERMINATED ? (
        <Button type="button" size="sm" variant="outline" onClick={openTerms}>
          {t("terms.titleShort")}
        </Button>
      ) : null}
      {canSign && running ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={(): void => openStatus(ContractAction.TERMINATE)}
        >
          {t("enums.action.terminate")}
        </Button>
      ) : null}
    </>
  ) : null;
  const statusbar = (
    <RecordStatusbar
      locale={locale}
      options={[
        ContractStatus.DRAFT,
        ContractStatus.ACTIVE,
        contract.status === ContractStatus.TERMINATED
          ? ContractStatus.TERMINATED
          : ContractStatus.EXPIRED,
      ].map((value) => ({ value, label: t(value) }))}
      value={contract.status}
    />
  );
  const decide =
    contract.expiry === ExpiryState.ACT_NOW ||
    contract.expiry === ExpiryState.NOTICE_PASSED;

  const sheet = (
    <RecordSheet>
      <RecordSheetTitle
        title={contract.title}
        subtitle={`${t(contract.kind)} · ${contract.contractNumber}`}
      />
      {contract.noticeDeadline && !decide && running ? (
        <P className="font-medium">
          {t("create.savedDeadline", {
            date: formatDocDate(contract.noticeDeadline, locale),
          })}
        </P>
      ) : null}
      {decide ? (
        <ResultBanner
          variant="warning"
          title={t(contract.expiry)}
          message={[
            contract.noticeDeadline
              ? `${t("fields.noticeDeadline")}: ${formatDocDate(contract.noticeDeadline, locale)}.`
              : null,
            contract.autoRenew
              ? t("detail.autoRenewWarning")
              : t("detail.endWarning"),
          ]
            .filter(Boolean)
            .join(" ")}
        />
      ) : null}
      {contract.terminationReason ? (
        <ResultBanner
          variant="warning"
          title={[t("enums.status.terminated"), day(contract.terminatedAt)]
            .filter(Boolean)
            .join(" · ")}
          message={contract.terminationReason}
        />
      ) : null}
      <RecordFieldGroups>
        <RecordFieldGroup
          title={t("create.who")}
          fields={[
            {
              id: "partner",
              label: isCustomer ? t("detail.customer") : t("detail.supplier"),
              value: link(contract.partnerName, openPartner),
            },
            {
              id: "project",
              label: t("fields.project"),
              value: contract.projectId
                ? link(contract.projectName ?? t("fields.project"), () =>
                    openProject(contract.projectId ?? ""),
                  )
                : null,
            },
            { id: "owner", label: t("fields.owner"), value: contract.owner },
            {
              id: "signed",
              label: t("detail.signed"),
              value: [day(contract.signedAt), contract.signedBy]
                .filter(Boolean)
                .join(" · "),
            },
          ]}
        />
        <RecordFieldGroup
          title={t("create.term")}
          fields={[
            {
              id: "startDate",
              label: t("fields.startDate"),
              value: day(contract.startDate),
            },
            {
              id: "endDate",
              label: t("fields.endDate"),
              value: day(contract.endDate) ?? t("list.openEnded"),
            },
            {
              id: "noticeDeadline",
              label: t("fields.noticeDeadline"),
              value: day(contract.noticeDeadline),
            },
            {
              id: "autoRenew",
              label: t("fields.autoRenew"),
              value: contract.autoRenew
                ? t("detail.renewsEvery", {
                    months: contract.renewalMonths ?? 0,
                  })
                : t("detail.noRenewal"),
            },
          ]}
        />
        <RecordFieldGroup
          title={t("create.money")}
          fields={[
            {
              id: "monthlyAmount",
              label: t("fields.monthlyAmount"),
              value:
                contract.monthlyAmount === null
                  ? null
                  : money(contract.monthlyAmount),
            },
            {
              id: "totalValue",
              label: t("fields.totalValue"),
              value: contract.totalValue ? money(contract.totalValue) : null,
            },
            {
              id: "remaining",
              label: t("profitability.remaining"),
              value:
                profitability.remainingValue === null
                  ? null
                  : companyMoney(profitability.remainingValue),
            },
            {
              id: "tolerance",
              label: t("fields.tolerance"),
              value: Number(contract.priceTolerancePercent),
            },
          ]}
        />
        <RecordFieldGroup
          title={t("detail.result")}
          fields={[
            {
              id: "revenue",
              label: t("profitability.revenue"),
              value: companyMoney(profitability.revenue),
            },
            {
              id: "cost",
              label: t("profitability.cost"),
              value: companyMoney(profitability.totalCost),
            },
            {
              id: "margin",
              label: t("profitability.margin"),
              value:
                profitability.marginRate === null
                  ? companyMoney(profitability.margin)
                  : `${companyMoney(profitability.margin)} (${percent(profitability.marginRate, locale)})`,
            },
          ]}
        />
      </RecordFieldGroups>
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
      {contract.terms ? (
        <ContractSection title={t("fields.terms")}>
          <P className="text-sm whitespace-pre-wrap">{contract.terms}</P>
        </ContractSection>
      ) : null}
      <ContractSection
        title={t("fields.milestones")}
        empty={milestones.length === 0 && t("detail.noMilestonesHint")}
        action={
          canManage && running
            ? cellButton(t("milestoneAdd.titleShort"), openAddMilestone)
            : undefined
        }
      >
        <ContractMilestones
          milestones={milestones}
          currency={contract.currency}
          action={milestoneAction}
          onOpen={milestoneOpen}
        />
      </ContractSection>
      <ContractSection
        title={t("fields.documents")}
        empty={documents.length === 0 && t("detail.noDocumentsHint")}
        action={
          canManage
            ? cellButton(t("documents.titleShort"), (): void => openLink())
            : undefined
        }
      >
        <ContractDocuments
          documents={documents}
          onOpen={(row): void => openDocument(row.documentType, row.documentId)}
        />
      </ContractSection>
      <ContractSection
        title={t("fields.prices")}
        empty={prices.length === 0 && t("detail.noPricesHint")}
      >
        <AgreedPrices prices={prices} currency={contract.currency} />
      </ContractSection>
      {prices.length > 0 ? (
        <ContractSection
          title={t("priceCheck.differences")}
          empty={data.priceIssues.length === 0 && t("priceCheck.emptyMessage")}
        >
          <PriceDifferenceTable
            rows={data.priceIssues}
            t={t}
            locale={locale}
            showContract={false}
            onOpen={
              interactive
                ? (row): void => openDocument(row.documentType, row.documentId)
                : undefined
            }
          />
        </ContractSection>
      ) : null}
      <ContractSection title={t("fields.revisions")}>
        <ContractHistory revisions={data.revisions} />
      </ContractSection>
    </RecordSheet>
  );

  if (recordPage) {
    return (
      <RecordFormView
        locale={locale}
        title={heading}
        buttons={buttons}
        statusbar={statusbar}
      >
        {sheet}
      </RecordFormView>
    );
  }
  return (
    <WidgetShell layout="page" className="mx-auto w-full max-w-5xl gap-3">
      {isInteractive && canGoBack ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="self-start"
          onClick={() => pop()}
        >
          {t("list.title")}
        </Button>
      ) : null}
      <Div className="flex flex-col gap-2 @2xl:flex-row @2xl:items-center">
        {buttons ? (
          <Div className="flex flex-wrap gap-1.5">{buttons}</Div>
        ) : null}
        {statusbar}
      </Div>
      {sheet}
    </WidgetShell>
  );
}
