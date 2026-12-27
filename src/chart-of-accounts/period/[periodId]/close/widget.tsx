"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef, useState } from "react";

import { scopedTranslation as filingTranslation } from "@/tax/filings/i18n";
import { parseVatPeriod } from "@/tax/vat-return/period";

import { JournalEntryStatus, PeriodStatus } from "../../../enum";
import { scopedTranslation as accountingTranslation } from "../../../i18n";
import periodDefinition from "../get/definition";
import type definition from "./definition";
import {
  accrualEvidenceSchema,
  type CloseChecks,
  closeEvidencePageSize,
  hasCloseBlockers,
} from "./model";
import { CloseReceipt } from "./receipt";

export function CoaPeriodCloseWidget({
  field: { children },
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const result = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const showActions = interactive && !responseOnly;
  const { t: accountingT } = accountingTranslation.scopedT(locale);
  const { t: filingT } = filingTranslation.scopedT(locale);
  const number = new Intl.NumberFormat(toIntlLocale(locale));

  const periodId = form.watch("periodId");
  const revision = form.watch("revision");
  const evidence = form.watch("accrualEvidence");
  const options = useMemo(
    () => ({
      read: {
        urlPathParams: { periodId },
        queryOptions: { enabled: showActions && Boolean(periodId) },
      },
    }),
    [periodId, showActions],
  );
  const read = useEndpoint(periodDefinition, options, logger, user).read;
  const period =
    read?.response?.success && read.response.data.result.id === periodId
      ? read.response.data.result
      : undefined;
  const review = period?.closeReview;
  const lastPeriodId = useRef(periodId);
  const reviewRevision = review?.revision;
  const checks = review?.checks;
  const [vatPage, setVatPage] = useState<number | null>(null);
  const vatRead = useApiQuery({
    endpoint: periodDefinition.GET,
    urlPathParams: { periodId },
    requestData: { closeVatPage: vatPage ?? undefined },
    options: {
      enabled: showActions && Boolean(review) && vatPage !== null,
      queryKey: JSON.stringify([
        "period-close-vat",
        user.isPublic ? null : user.id,
        periodId,
        vatPage,
      ]),
    },
    logger,
    user,
  });
  const vat =
    vatRead.data && vatRead.data.result.id === periodId
      ? (vatRead.data.result.closeReview?.checks.vat ?? null)
      : undefined;

  useEffect(() => {
    const changedPeriod = lastPeriodId.current !== periodId;
    lastPeriodId.current = periodId;
    if (changedPeriod) {
      setVatPage(null);
    }
    if (
      changedPeriod ||
      (reviewRevision && form.getValues("revision") !== reviewRevision)
    ) {
      form.resetField("accrualEvidence");
    }
    if (reviewRevision && form.getValues("revision") !== reviewRevision) {
      form.setValue("revision", reviewRevision, { shouldValidate: true });
    }
  }, [form, reviewRevision, periodId]);

  const refresh = (): void => {
    void read?.refetch();
  };
  const openEvidence = async (
    type: keyof CloseChecks,
    id: string,
  ): Promise<void> => {
    if (!period) {
      return;
    }
    if (type === "bank") {
      const { default: def } =
        await import("@/finance/bank/candidates/definition");
      navigation.push(def.GET, {
        data: { companyId: period.companyId, lineId: id },
      });
    } else if (type === "bills") {
      const { default: def } =
        await import("@/payment/bill/[billId]/get/definition");
      navigation.push(def.GET, { urlPathParams: { billId: id } });
    } else {
      const { default: def } =
        await import("../../../journal/[entryId]/get/definition");
      navigation.push(def.GET, { urlPathParams: { entryId: id } });
    }
  };
  const viewBank = async (): Promise<void> => {
    if (period) {
      const { default: def } = await import("@/finance/bank/list/definition");
      navigation.push(def.GET, {
        data: {
          companyId: period.companyId,
          bookedFrom: period.startDate.toISOString().slice(0, 10),
          bookedThrough: period.endDate.toISOString().slice(0, 10),
          status: "open",
          page: 1,
        },
      });
    }
  };
  const viewBills = async (): Promise<void> => {
    if (period) {
      const { default: def } = await import("@/payment/bill/list/definition");
      navigation.push(def.GET, {
        data: {
          companyId: period.companyId,
          dateFrom: period.startDate.toISOString().slice(0, 10),
          dateTo: period.endDate.toISOString().slice(0, 10),
          needsReview: true,
        },
      });
    }
  };
  const viewDrafts = async (): Promise<void> => {
    if (period) {
      const { default: def } = await import("../../../journal/list/definition");
      navigation.push(def.GET, {
        data: {
          companyId: period.companyId,
          periodId: period.id,
          status: JournalEntryStatus.DRAFT,
        },
      });
    }
  };
  const viewTrial = async (): Promise<void> => {
    if (period) {
      const { default: def } =
        await import("../../../reports/trial-balance/definition");
      navigation.push(def.GET, {
        data: {
          companyId: period.companyId,
          periodId: period.id,
          asOfDate: period.endDate,
        },
      });
    }
  };
  const viewFilings = async (): Promise<void> => {
    if (!period) {
      return;
    }
    const from = period.startDate.toISOString().slice(0, 10);
    const through = period.endDate.toISOString().slice(0, 10);
    const year = from.slice(0, 4);
    const quarter = Math.floor(period.startDate.getUTCMonth() / 3) + 1;
    const filingPeriod = [from.slice(0, 7), `${year}-Q${quarter}`, year].find(
      (candidate) => {
        const dates = parseVatPeriod(candidate);
        return (
          dates?.start.toISOString().slice(0, 10) === from &&
          new Date(dates.end.getTime() - 1).toISOString().slice(0, 10) ===
            through
        );
      },
    );
    const { default: def } = await import("@/tax/filings/definition");
    navigation.push(def.GET, {
      data: { companyId: period.companyId, period: filingPeriod },
    });
  };
  const reviewRows = checks
    ? ([
        {
          key: "bank",
          title: t("checklist.bank"),
          evidence: checks.bank,
          open: (): void => void viewBank(),
        },
        {
          key: "bills",
          title: t("checklist.bills"),
          evidence: checks.bills,
          open: (): void => void viewBills(),
        },
        {
          key: "drafts",
          title: t("checklist.drafts"),
          evidence: checks.drafts,
          open: (): void => void viewDrafts(),
        },
        {
          key: "vat",
          title: t("checklist.vat"),
          evidence: checks.vat,
          open: (): void => setVatPage(1),
        },
      ] as const)
    : [];
  const isClosed = result?.closed || period?.status === PeriodStatus.CLOSED;
  const blocked = checks ? hasCloseBlockers(checks) : true;
  const vatPages = Math.max(
    1,
    Math.ceil((vat?.count ?? 0) / closeEvidencePageSize),
  );
  const evidenceButtons = (
    key: keyof CloseChecks,
    rows: CloseChecks["bank"]["rows"],
  ): JSX.Element => (
    <Div className="flex flex-wrap gap-2">
      {rows.map((row) => (
        <Button
          key={row.id}
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void openEvidence(key, row.id)}
        >
          {t("checklist.openRecord", {
            reference: row.reference ?? formatDocDate(row.date, locale),
          })}
        </Button>
      ))}
    </Div>
  );

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={
          period
            ? isClosed
              ? period.name
              : t("post.widget.closeNamed", { name: period.name })
            : t("post.title")
        }
        subtitle={
          period
            ? `${period.companyName ?? ""} · ${formatDocDate(period.startDate, locale)} – ${formatDocDate(period.endDate, locale)}`
            : undefined
        }
        backButton={
          showActions &&
          vatPage === null &&
          navigation.canGoBack && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />{" "}
              {accountingT("periodGet.widget.back")}
            </Button>
          )
        }
      />
      <FormAlertWidget field={{}} />
      {isClosed && (
        <ResultBanner
          variant="success"
          title={t("post.success.title")}
          message={t("post.success.description")}
        />
      )}
      {period?.closeReceipt && (
        <CloseReceipt receipt={period.closeReceipt} locale={locale} />
      )}
      {showActions && !isClosed && (
        <>
          {!periodId && (
            <EntityPickerFieldWidget
              fieldName="periodId"
              field={children.periodId}
            />
          )}
          {periodId && !period && read?.response?.success !== false && (
            <LoadingBlock message={t("post.widget.checkingPeriod")} />
          )}
          {periodId && !period && read?.response?.success === false && (
            <ResultBanner
              variant="warning"
              title={t("post.widget.previewFailed")}
              message={read.response.message}
            >
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={refresh}
              >
                {t("checklist.refresh")}
              </Button>
            </ResultBanner>
          )}
          {period && period.status !== PeriodStatus.OPEN && (
            <ResultBanner
              variant="warning"
              title={t("post.widget.notOpenTitle")}
              message={t("post.widget.notOpenMessage")}
            />
          )}
          {period?.status === PeriodStatus.OPEN && !review && (
            <ResultBanner variant="info" title={t("checklist.reviewAccess")} />
          )}
          {review && vatPage !== null && (
            <SectionGroup title={t("checklist.vat")}>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setVatPage(null)}
              >
                <ChevronLeft className="h-4 w-4" />
                {t("checklist.backToChecklist")}
              </Button>
              <P className="text-sm text-muted-foreground">
                {t("checklist.vatScope")}
              </P>
              {vatRead.response?.success === false ? (
                <ResultBanner
                  variant="warning"
                  title={t("post.widget.previewFailed")}
                  message={vatRead.response.message}
                >
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void vatRead.refetch()}
                  >
                    {t("checklist.refresh")}
                  </Button>
                </ResultBanner>
              ) : vatRead.isFetching || vat === undefined ? (
                <LoadingBlock message={t("post.widget.checkingPeriod")} />
              ) : vat ? (
                <>
                  <StatusPill
                    status={number.format(vat.count)}
                    variant={vat.count > 0 ? "warning" : "success"}
                  />
                  {evidenceButtons("vat", vat.rows)}
                  {(vatPages > 1 || vatPage > 1) && (
                    <Div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={vatPage === 1}
                        onClick={() => setVatPage(vatPage - 1)}
                      >
                        {accountingT("journalList.widget.previous")}
                      </Button>
                      <P className="text-sm text-muted-foreground">
                        {accountingT("journalList.widget.pageOf", {
                          page: vatPage,
                          pages: vatPages,
                        })}
                      </P>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={vatPage >= vatPages}
                        onClick={() => setVatPage(vatPage + 1)}
                      >
                        {accountingT("journalList.widget.next")}
                      </Button>
                    </Div>
                  )}
                </>
              ) : (
                <P className="text-sm text-muted-foreground">
                  {t("checklist.vatUnavailable")}
                </P>
              )}
            </SectionGroup>
          )}
          {review && checks && vatPage === null && (
            <>
              <SectionGroup title={t("checklist.title")}>
                <Div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={read?.isFetching}
                    onClick={refresh}
                  >
                    {t("checklist.refresh")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void viewTrial()}
                  >
                    {accountingT("reports.nav.trialBalance")}
                  </Button>
                </Div>
                {reviewRows.map(({ key, title, evidence: finding, open }) => (
                  <Div
                    key={key}
                    className="flex flex-col gap-2 border-b py-3 last:border-0"
                  >
                    <Div className="flex flex-wrap items-center justify-between gap-2">
                      <Button
                        type="button"
                        variant="link"
                        size="sm"
                        className="h-auto whitespace-normal p-0 text-left"
                        onClick={open}
                      >
                        {title}
                      </Button>
                      <StatusPill
                        status={
                          finding
                            ? number.format(finding.count)
                            : t("checklist.vatUnavailable")
                        }
                        variant={
                          !finding
                            ? "muted"
                            : finding.count > 0
                              ? "warning"
                              : "success"
                        }
                      />
                    </Div>
                    <P className="text-sm text-muted-foreground">
                      {key === "vat"
                        ? t("checklist.vatScope")
                        : t("checklist.accountant")}
                    </P>
                    {finding &&
                      finding.rows.length > 0 &&
                      evidenceButtons(key, finding.rows)}
                  </Div>
                ))}
              </SectionGroup>
              <SectionGroup title={t("checklist.accruals")}>
                <P className="text-sm text-muted-foreground">
                  {t("checklist.accrualHelp")}
                </P>
                {review.canLock && (
                  <TextareaFieldWidget
                    fieldName="accrualEvidence"
                    field={children.accrualEvidence}
                  />
                )}
              </SectionGroup>
              <SectionGroup title={t("checklist.statutory")}>
                <P className="text-sm text-muted-foreground">
                  {t("checklist.statutoryHelp")}
                </P>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="self-start"
                  onClick={() => void viewFilings()}
                >
                  {filingT("list.title")}
                </Button>
              </SectionGroup>
              <SectionGroup title={t("post.widget.confirmTitle")}>
                <P className="text-sm text-muted-foreground">
                  {review.canLock
                    ? blocked
                      ? t("checklist.blocked")
                      : t("checklist.lockHelp")
                    : t("checklist.adminOnly")}
                </P>
                {review.canLock &&
                  !blocked &&
                  revision === reviewRevision &&
                  accrualEvidenceSchema.safeParse(evidence).success &&
                  !read?.isFetching && (
                    <SubmitButtonWidget<typeof definition.POST>
                      field={{
                        text: "checklist.lockButton",
                        variant: "destructive",
                      }}
                    />
                  )}
              </SectionGroup>
            </>
          )}
        </>
      )}
    </WidgetShell>
  );
}
