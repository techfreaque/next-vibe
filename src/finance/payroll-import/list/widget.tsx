"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import {
  formatDocDate,
  formatDocMonth,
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
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import type { JSX, ReactNode } from "react";

import {
  type PayrollBatchStatus,
  payrollBatchStatusLabelKey,
  payrollBatchStatusVariant,
  payrollLegLabelKey,
} from "../enum";
import type definition from "./definition";

function PayrollStatus({
  status,
}: {
  status: PayrollBatchStatus;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  return (
    <StatusPill
      status={status}
      label={t(payrollBatchStatusLabelKey(status))}
      variant={payrollBatchStatusVariant(status)}
    />
  );
}

function pill(status: PayrollBatchStatus): JSX.Element {
  return <PayrollStatus status={status} />;
}

export function PayrollListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const locale = useWidgetLocale();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const openImport = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../import/definition");
      push(def.default.POST, {
        data: data?.selectedCompanyId
          ? {
              companyId: data.selectedCompanyId,
              currency: data.selectedCompanyCurrency ?? undefined,
              payDate: new Date().toISOString().slice(0, 10),
              payrollPeriod: new Date().toISOString().slice(0, 7),
            }
          : undefined,
      });
    })();
  };

  const openMapping = (): void => {
    void (async (): Promise<void> => {
      const def = await import("./definition");
      const legs = data?.mappingLegs ?? [];
      const pick = (leg: string): string | undefined => {
        const entry = legs.find((item) => item.legKey === leg);
        return entry?.accountId ?? entry?.suggestedAccountId ?? undefined;
      };
      const gross = pick("GROSS_WAGE_EXPENSE");
      const employerSocial = pick("EMPLOYER_SOCIAL_EXPENSE");
      const employerHealth = pick("EMPLOYER_HEALTH_EXPENSE");
      const net = pick("NET_WAGES_PAYABLE");
      const tax = pick("INCOME_TAX_PAYABLE");
      const social = pick("SOCIAL_FUND_PAYABLE");
      const health = pick("HEALTH_FUND_PAYABLE");
      push(def.default.POST, {
        data: data?.selectedCompanyId
          ? {
              companyId: data.selectedCompanyId,
              grossWageExpenseAccountId: gross,
              employerSocialExpenseAccountId: employerSocial,
              employerHealthExpenseAccountId: employerHealth,
              netWagesPayableAccountId: net,
              incomeTaxPayableAccountId: tax,
              socialFundPayableAccountId: social,
              healthFundPayableAccountId: health,
              otherDeductionsPayableAccountId: pick("OTHER_DEDUCTIONS_PAYABLE"),
            }
          : undefined,
      });
    })();
  };

  const header = data && (
    <Div className="flex flex-col gap-3">
      {data.selectedCompanyId && !data.mappingConfigured && (
        <ResultBanner
          variant="info"
          title={t("list.widget.mappingEmptyTitle")}
          message={t("list.widget.mappingEmptyMessage")}
        >
          {interactive && data.canManage && (
            <Button
              type="button"
              size="sm"
              className="self-start"
              onClick={openMapping}
            >
              {t("list.widget.chooseAccounts")}
            </Button>
          )}
        </ResultBanner>
      )}

      {data.selectedCompanyId &&
        (data.profileStatus === "NOT_CONFIGURED" ? (
          <ResultBanner
            variant="warning"
            title={t("list.widget.profileNotConfiguredTitle")}
            message={t("list.widget.profileNotConfiguredMessage")}
          />
        ) : (
          <ResultBanner
            variant="warning"
            title={t("list.widget.profileDraftTitle")}
            message={t("list.widget.profileDraftMessage")}
          />
        ))}

      <P className="text-xs text-muted-foreground">{data.disclaimer}</P>
    </Div>
  );
  const mapping = data &&
    data.mappingLegs.some(
      (leg) => leg.accountCode ?? leg.suggestedAccountCode,
    ) && (
      <SectionGroup
        title={t("list.widget.mappingHeading")}
        subtitle={t("list.widget.mappingSubtitle")}
      >
        <Div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {data.mappingLegs.map((leg) => (
            <Div
              key={leg.legKey}
              className="flex items-center justify-between gap-3 rounded-md border px-2.5 py-1.5 text-xs"
            >
              <Span className="font-medium">
                {t(payrollLegLabelKey(leg.legKey))}
              </Span>
              <Span className="text-muted-foreground">
                {leg.accountCode
                  ? `${leg.accountCode} ${leg.accountName ?? ""}`
                  : leg.suggestedAccountCode
                    ? t("list.widget.suggestedLabel", {
                        code: leg.suggestedAccountCode,
                      })
                    : t("list.widget.notMapped")}
              </Span>
            </Div>
          ))}
        </Div>
      </SectionGroup>
    );
  const rows = new Map(data?.batches.map((row) => [row.id, row]));
  return (
    <CollectionButtons
      allowed={
        interactive &&
        data?.canManage === true &&
        Boolean(data.selectedCompanyId)
      }
      main={{ label: t("list.widget.importPayroll"), onClick: openImport }}
      more={[
        { label: t("list.widget.configureAccounts"), onClick: openMapping },
      ]}
      header={header}
      footer={mapping}
      renderCell={(...[column, , { id }]) => {
        const row = typeof id === "string" ? rows.get(id) : undefined;
        if (row && column === "status") {
          return pill(row.status);
        }
        if (row && column === "payrollPeriod") {
          return formatDocMonth(row.payrollPeriod, locale);
        }
        return undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}

export function PayrollImportListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  return (
    <CollectionResult
      title={t("list.titleShort")}
      description={t("list.description")}
      empty={t("list.widget.emptyTitle")}
      emptyHint={t("list.widget.emptyMessage")}
      rows={(data?.batches ?? []).map((row) => ({
        id: row.id,
        title: row.batchNumber,
        facts: [
          formatDocMonth(row.payrollPeriod, locale),
          formatDocDate(row.payDate, locale),
          formatMoney(row.totalNetPayable, row.currency, locale),
        ],
        badges: pill(row.status),
      }))}
    />
  );
}
