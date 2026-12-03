"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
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
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";

import { JournalEntryStatus, PeriodStatus } from "../../../enum";
import { scopedTranslation as accountingTranslation } from "../../../i18n";
import journalDefinition from "../../../journal/list/definition";
import postingReviewDefinition from "../../../reports/posting-review/definition";
import { scopedTranslation as postingReviewTranslation } from "../../../reports/posting-review/i18n";
import trialBalanceDefinition from "../../../reports/trial-balance/definition";
import periodDefinition from "../get/definition";
import periodListDefinition from "../../list/definition";
import type definition from "./definition";

export function CoaPeriodCloseWidget({
  field: { children },
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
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
  const { t: postingReviewT } = postingReviewTranslation.scopedT(locale);

  const periodId = form.watch("periodId");
  const periodOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { periodId },
        queryOptions: { enabled: showActions && !!periodId },
      },
    }),
    [periodId, showActions],
  );
  const periodRead = useEndpoint(
    periodDefinition,
    periodOptions,
    logger,
    user,
  ).read;
  const matchedPeriod =
    periodRead?.response?.success === true &&
    periodRead.response.data.result?.id === periodId
      ? periodRead.response.data.result
      : undefined;
  const periodFailed = Boolean(
    showActions &&
      periodId &&
      !matchedPeriod &&
      periodRead?.response?.success === false &&
      !periodRead.isFetching &&
      !periodRead.isLoading,
  );
  const periodLoading = Boolean(
    showActions && periodId && !matchedPeriod && !periodFailed,
  );

  const companyId = matchedPeriod?.companyId;
  const periodEnd = matchedPeriod?.endDate;
  const isOpenPeriod = matchedPeriod?.status === PeriodStatus.OPEN;
  const isAlreadyClosed = matchedPeriod?.status === PeriodStatus.CLOSED;
  const openPreview = Boolean(
    showActions && matchedPeriod && isOpenPeriod && !data?.closed,
  );

  const draftQuery = useApiQuery({
    endpoint: journalDefinition.GET,
    requestData: {
      companyId,
      periodId,
      status: JournalEntryStatus.DRAFT,
      page: 1,
      pageSize: 1,
    },
    options: {
      enabled: openPreview,
      queryKey: JSON.stringify([
        "period-close-drafts",
        user.isPublic ? null : user.id,
        companyId ?? null,
        periodId ?? null,
      ]),
    },
    logger,
    user,
  });

  const trialQuery = useApiQuery({
    endpoint: trialBalanceDefinition.GET,
    requestData: {
      companyId,
      periodId,
      asOfDate: periodEnd,
    },
    options: {
      enabled: openPreview,
      queryKey: JSON.stringify([
        "period-close-trial",
        user.isPublic ? null : user.id,
        companyId ?? null,
        periodId ?? null,
        periodEnd ?? null,
      ]),
    },
    logger,
    user,
  });

  const drafts =
    openPreview && draftQuery.response?.success === true
      ? draftQuery.response.data.totalCount
      : undefined;
  const draftFailed = Boolean(
    openPreview &&
      draftQuery.response?.success === false &&
      !draftQuery.isFetching &&
      !draftQuery.isLoading,
  );
  const draftLoading = Boolean(
    openPreview && drafts === undefined && !draftFailed,
  );
  const balanced =
    openPreview && trialQuery.response?.success === true
      ? trialQuery.response.data.isBalanced
      : undefined;
  const canConfirmClose = Boolean(
    matchedPeriod && isOpenPeriod && drafts === 0,
  );

  const viewTrial = (): void => {
    navigation.push(trialBalanceDefinition.GET, {
      data: { companyId, periodId, asOfDate: periodEnd },
    });
  };

  const viewPostingReview = (): void => {
    navigation.push(postingReviewDefinition.GET, {
      data: { companyId },
    });
  };

  const viewDrafts = (): void => {
    navigation.push(journalDefinition.GET, {
      data: {
        companyId,
        periodId,
        status: JournalEntryStatus.DRAFT,
      },
    });
  };

  const viewPeriods = (): void => {
    navigation.push(periodListDefinition.GET, {
      data: companyId ? { companyId } : undefined,
    });
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={
          matchedPeriod
            ? data?.closed
              ? matchedPeriod.name
              : t("post.widget.closeNamed", { name: matchedPeriod.name })
            : t("post.title")
        }
        subtitle={matchedPeriod?.companyName}
        backButton={
          showActions &&
          navigation.canGoBack && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {accountingT("periodGet.widget.back")}
            </Button>
          )
        }
      />
      <FormAlertWidget field={{}} />
      {matchedPeriod && (
        <SectionGroup title={matchedPeriod.name}>
          <DetailGrid columns={2}>
            <DetailField
              label={accountingT("periodGet.response.startDate")}
              value={formatDocDate(matchedPeriod.startDate, locale)}
            />
            <DetailField
              label={accountingT("periodGet.response.endDate")}
              value={formatDocDate(matchedPeriod.endDate, locale)}
            />
            <DetailField
              label={accountingT("periodGet.response.status")}
              value={
                <StatusPill
                  status={accountingT(
                    matchedPeriod.status === PeriodStatus.OPEN
                      ? PeriodStatus.OPEN
                      : matchedPeriod.status === PeriodStatus.LOCKED
                        ? PeriodStatus.LOCKED
                        : PeriodStatus.CLOSED,
                  )}
                  variant={
                    matchedPeriod.status === PeriodStatus.OPEN
                      ? "success"
                      : matchedPeriod.status === PeriodStatus.LOCKED
                        ? "danger"
                        : "neutral"
                  }
                />
              }
            />
            {!data?.closed && drafts !== undefined && (
              <DetailField
                label={t("post.widget.draftCount")}
                value={
                  <StatusPill
                    status={String(drafts)}
                    variant={drafts > 0 ? "warning" : "success"}
                  />
                }
              />
            )}
            {!data?.closed && balanced !== undefined && (
              <DetailField
                label={accountingT("reports.nav.trialBalance")}
                value={
                  <StatusPill
                    status={
                      balanced
                        ? accountingT("trialBalance.widget.balanced")
                        : accountingT("trialBalance.widget.unbalanced")
                    }
                    variant={balanced ? "success" : "danger"}
                  />
                }
              />
            )}
          </DetailGrid>
        </SectionGroup>
      )}
      {data?.closed ? (
        <ResultBanner
          variant="success"
          title={t("post.success.title")}
          message={t("post.success.description")}
        >
          {showActions && companyId && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={viewTrial}
            >
              {accountingT("reports.nav.trialBalance")}
            </Button>
          )}
        </ResultBanner>
      ) : data && !showActions ? (
        <ResultBanner
          variant="warning"
          title={t("post.widget.failedLabel")}
          message={t("post.errors.conflict.description")}
        />
      ) : (
        showActions && (
          <>
            {!periodId ? (
              <EntityPickerFieldWidget
                fieldName="periodId"
                field={children.periodId}
              />
            ) : periodLoading ? (
              <LoadingBlock message={t("post.widget.checkingPeriod")} />
            ) : periodFailed ? (
              <EmptyBlock
                size="compact"
                className="rounded-md border bg-card"
                title={t("post.widget.previewFailed")}
                message={
                  periodRead?.response?.success === false
                    ? periodRead.response.message
                    : undefined
                }
                action={
                  periodRead
                    ? {
                        label: accountingT("reports.widget.retry"),
                        onClick: () => void periodRead.refetch(),
                      }
                    : undefined
                }
                secondaryAction={{
                  label: accountingT("journalList.widget.periodsButton"),
                  onClick: viewPeriods,
                  variant: "outline",
                }}
              />
            ) : matchedPeriod && !isOpenPeriod ? (
              <ResultBanner
                variant={isAlreadyClosed ? "info" : "warning"}
                title={
                  isAlreadyClosed
                    ? t("post.widget.alreadyClosedTitle")
                    : t("post.widget.notOpenTitle")
                }
                message={
                  isAlreadyClosed
                    ? t("post.widget.alreadyClosedMessage")
                    : t("post.widget.notOpenMessage")
                }
              >
                <Div className="flex flex-wrap gap-2">
                  {companyId && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={viewTrial}
                    >
                      {accountingT("reports.nav.trialBalance")}
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={viewPeriods}
                  >
                    {accountingT("journalList.widget.periodsButton")}
                  </Button>
                </Div>
              </ResultBanner>
            ) : draftLoading ? (
              <LoadingBlock message={t("post.widget.checkingDrafts")} />
            ) : draftFailed ? (
              <EmptyBlock
                size="compact"
                className="rounded-md border bg-card"
                title={t("post.widget.draftCheckFailed")}
                message={
                  draftQuery.response?.success === false
                    ? draftQuery.response.message
                    : undefined
                }
                action={{
                  label: accountingT("reports.widget.retry"),
                  onClick: () => void draftQuery.refetch(),
                }}
                secondaryAction={{
                  label: t("post.widget.reviewDrafts"),
                  onClick: viewDrafts,
                  variant: "outline",
                }}
              />
            ) : (
              <>
                {balanced === false && (
                  <ResultBanner
                    variant="warning"
                    title={accountingT("trialBalance.widget.unbalanced")}
                    message={t("post.widget.unbalancedWarning")}
                  >
                    <Div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={viewTrial}
                      >
                        {accountingT("reports.nav.trialBalance")}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={viewPostingReview}
                      >
                        {postingReviewT("title")}
                      </Button>
                    </Div>
                  </ResultBanner>
                )}
                <SectionGroup title={t("post.widget.confirmTitle")}>
                  <P className="text-sm text-muted-foreground">
                    {canConfirmClose
                      ? t("post.widget.confirmDescription")
                      : t("post.widget.draftsBlocking", {
                          count: drafts ?? 0,
                        })}
                  </P>
                  <Div className="flex flex-wrap items-center justify-end gap-2">
                    {navigation.canGoBack && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => navigation.pop()}
                      >
                        {t("post.widget.cancelButton")}
                      </Button>
                    )}
                    {canConfirmClose && (
                      <SubmitButtonWidget<typeof definition.POST>
                        field={{
                          text: "post.widget.confirmButton",
                          variant: "destructive",
                          size: "sm",
                        }}
                      />
                    )}
                    {drafts !== undefined && drafts > 0 && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={viewDrafts}
                      >
                        {t("post.widget.reviewDrafts")}
                      </Button>
                    )}
                  </Div>
                </SectionGroup>
              </>
            )}
          </>
        )
      )}
    </WidgetShell>
  );
}
