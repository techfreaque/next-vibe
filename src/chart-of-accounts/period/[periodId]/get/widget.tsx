"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { RecordTimeline } from "next-vibe/unified-ui/templates/record/timeline";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { JournalEntryStatus, PeriodStatus } from "../../../enum";
import { scopedTranslation as postingReviewTranslation } from "../../../reports/posting-review/i18n";
import { scopedTranslation as closeTranslation } from "../close/i18n";
import { CloseReceipt } from "../close/receipt";
import { scopedTranslation as reopenTranslation } from "../reopen/i18n";
import type definition from "./definition";

export function CoaPeriodGetWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();

  const locale = useWidgetLocale();
  const { t: postingReviewT } = postingReviewTranslation.scopedT(locale);
  const { t: closeT } = closeTranslation.scopedT(locale);
  const { t: reopenT } = reopenTranslation.scopedT(locale);
  const period = data?.result;

  const handleReopen = (): void => {
    if (!period?.reopenableClosedAt) {
      return;
    }
    void (async (): Promise<void> => {
      const def = await import("../reopen/definition");
      navigation.push(def.default.POST, {
        urlPathParams: { periodId: period.id },
        popNavigationOnSuccess: 1,
      });
    })();
  };

  const handleClose = (): void => {
    if (!period?.id) {
      return;
    }
    void (async (): Promise<void> => {
      const def = await import("../close/definition");
      navigation.push(def.default.POST, {
        urlPathParams: { periodId: period.id },
      });
    })();
  };

  const handleTrialBalance = (): void => {
    if (!period?.id) {
      return;
    }
    void (async (): Promise<void> => {
      const def = await import("../../../reports/trial-balance/definition");
      navigation.push(def.default.GET, {
        data: {
          companyId: period.companyId,
          periodId: period.id,
          asOfDate: period.endDate,
        },
      });
    })();
  };

  const handlePostingReview = (): void => {
    if (!period?.companyId) {
      return;
    }
    void (async (): Promise<void> => {
      const def = await import("../../../reports/posting-review/definition");
      navigation.push(def.default.GET, {
        data: { companyId: period.companyId },
      });
    })();
  };

  const handlePeriodJournal = (): void => {
    if (!period?.id) {
      return;
    }
    void (async (): Promise<void> => {
      const def = await import("../../../journal/list/definition");
      navigation.push(def.default.GET, {
        data: {
          companyId: period.companyId,
          periodId: period.id,
        },
      });
    })();
  };

  const handlePeriodDrafts = (): void => {
    if (!period?.id) {
      return;
    }
    void (async (): Promise<void> => {
      const def = await import("../../../journal/list/definition");
      navigation.push(def.default.GET, {
        data: {
          companyId: period.companyId,
          periodId: period.id,
          status: JournalEntryStatus.DRAFT,
        },
      });
    })();
  };

  if (!period) {
    return (
      <Div className="flex flex-col gap-4">
        {navigation.canGoBack && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => navigation.pop()}
            className="self-start gap-1.5 -ml-1"
          >
            <ChevronLeft className="h-4 w-4" />
            {t("periodGet.widget.back")}
          </Button>
        )}
        <EntityPickerFieldWidget
          fieldName="periodId"
          field={field.children.periodId}
        />
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "periodGet.widget.select" as const }}
        />
      </Div>
    );
  }

  const historyDateFormatter = new Intl.DateTimeFormat(
    stableIntlLocale(locale),
    {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    },
  );
  const statusVariant =
    period.status === PeriodStatus.OPEN
      ? "success"
      : period.status === PeriodStatus.LOCKED
        ? "danger"
        : "muted";

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        title={period.name}
        subtitle={period.companyName}
        size="page"
        backButton={
          navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("periodGet.widget.back")}
            </Button>
          ) : undefined
        }
      />
      <Div className="flex flex-col items-start gap-3 rounded-md border p-4">
        <Div className="flex items-center gap-2">
          <StatusPill
            variant={statusVariant}
            status={t(
              period.status === PeriodStatus.OPEN
                ? PeriodStatus.OPEN
                : period.status === PeriodStatus.LOCKED
                  ? PeriodStatus.LOCKED
                  : PeriodStatus.CLOSED,
            )}
          />
        </Div>
        <Div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <Div className="flex flex-col gap-0.5">
            <Span className="text-xs uppercase tracking-wide font-medium">
              {t("periodGet.response.startDate")}
            </Span>
            <Span>{formatDocDate(period.startDate, locale)}</Span>
          </Div>
          <Div className="flex flex-col gap-0.5">
            <Span className="text-xs uppercase tracking-wide font-medium">
              {t("periodGet.response.endDate")}
            </Span>
            <Span>{formatDocDate(period.endDate, locale)}</Span>
          </Div>
          {period.closedAt && (
            <Div className="flex flex-col gap-0.5">
              <Span className="text-xs uppercase tracking-wide font-medium">
                {t("periodGet.response.closedAt")}
              </Span>
              <Span>{formatDocDate(period.closedAt, locale)}</Span>
            </Div>
          )}
        </Div>
      </Div>

      <Div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleTrialBalance}
        >
          {t("reports.nav.trialBalance")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handlePostingReview}
        >
          {postingReviewT("title")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handlePeriodJournal}
        >
          {t("journalList.titleShort")}
        </Button>
        {period.status === PeriodStatus.OPEN && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handlePeriodDrafts}
          >
            {t("dashboard.widget.draftEntries")}
          </Button>
        )}
        {period.closeReview && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleClose}
          >
            {closeT("checklist.title")}
          </Button>
        )}
        {period.reopenableClosedAt && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReopen}
          >
            {reopenT("title")}
          </Button>
        )}
      </Div>
      {period.closeReceipt && (
        <CloseReceipt receipt={period.closeReceipt} locale={locale} />
      )}
      <RecordTimeline
        title={reopenT("history.title")}
        events={period.reopeningHistory.map((event) => ({
          id: event.id,
          label: event.reason,
          date: reopenT("history.event", {
            reopenedAt: historyDateFormatter.format(new Date(event.reopenedAt)),
            actor: event.reopenedByUserId,
          }),
        }))}
      />
    </WidgetShell>
  );
}
