"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import {
  ResultBanner,
  type ResultBannerVariant,
} from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { type JSX, type ReactNode, useMemo } from "react";

import getDefinition, {
  type VendorCreditGetResponseOutput,
} from "./[creditNoteId]/get/definition";
import { VendorCreditStatus } from "./enum";
import { scopedTranslation } from "./i18n";
import { vendorCreditStatus } from "./status";

/** Read the credit note an action page works on. */
export function useVendorCredit(creditNoteId: string): {
  note: VendorCreditGetResponseOutput | undefined;
  loading: boolean;
} {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const options = useMemo(
    () => ({
      read: {
        urlPathParams: { creditNoteId },
        queryOptions: { enabled: creditNoteId !== "" },
      },
    }),
    [creditNoteId],
  );
  const read = useEndpoint(getDefinition, options, logger, user).read;
  const note = read?.data;
  return {
    note: note?.id === creditNoteId ? note : undefined,
    loading: read?.isLoading,
  };
}

/**
 * Shared page for credit note actions: names the note, supplier, total,
 * remaining credit and status, explains the consequence, offers the action.
 */
export function VendorCreditActionPage({
  creditNoteId,
  title,
  consequence,
  tone,
  allowed,
  blockedMessage,
  primaryAction,
  done: submitted,
  alreadyDone,
  doneAction,
  doneTitle,
  doneMessage,
  children,
}: {
  creditNoteId: string;
  title: string;
  consequence?: string | ((note: VendorCreditGetResponseOutput) => string);
  tone?: ResultBannerVariant;
  allowed: (note: VendorCreditGetResponseOutput) => boolean;
  blockedMessage: string;
  primaryAction: ReactNode;
  done: boolean;
  alreadyDone?: (note: VendorCreditGetResponseOutput) => boolean;
  doneAction?: (
    note: VendorCreditGetResponseOutput,
  ) => { label: string; onClick: () => void } | undefined;
  doneTitle: string;
  doneMessage: string | ((note: VendorCreditGetResponseOutput) => string);
  children?: (note: VendorCreditGetResponseOutput) => ReactNode;
}): JSX.Element {
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const { note, loading } = useVendorCredit(creditNoteId);

  const openNote = (): void => {
    if (creditNoteId) {
      navigation.replace(getDefinition.GET, {
        urlPathParams: { creditNoteId },
      });
    }
  };
  const backToNote = (): void => {
    if (navigation.canGoBack) {
      navigation.pop();
    } else {
      openNote();
    }
  };
  const status = note ? vendorCreditStatus(note.status, t) : null;
  const done = submitted || Boolean(note && alreadyDone?.(note));
  const isAllowed = note ? allowed(note) : true;
  const next = done && note ? doneAction?.(note) : undefined;
  const noteButton = (
    <Button type="button" onClick={openNote}>
      {t("create.widget.openNote")}
    </Button>
  );
  const explanation =
    typeof consequence === "function" ? note && consequence(note) : consequence;

  return (
    <AdminForm
      title={title}
      backButton={
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={backToNote}
          className="-ml-1 gap-1.5 self-start"
        >
          <ChevronLeft className="h-4 w-4" />
          {t("get.widget.back")}
        </Button>
      }
      primaryAction={
        done ? (
          next ? (
            <Button type="button" onClick={next.onClick}>
              {next.label}
            </Button>
          ) : (
            noteButton
          )
        ) : isAllowed ? (
          primaryAction
        ) : (
          noteButton
        )
      }
    >
      {!note && loading ? <LoadingBlock /> : null}
      {note && status ? (
        <Div className="grid grid-cols-2 gap-3 rounded-sm border bg-card p-3 @md:grid-cols-[minmax(0,1fr)_repeat(3,auto)]">
          <Div className="col-span-2 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 @md:col-span-1">
            <Span className="font-semibold [overflow-wrap:anywhere]">
              {note.creditNoteNumber}
            </Span>
            <StatusPill
              status={note.status}
              label={status.label}
              variant={status.variant}
            />
            <Span className="text-sm text-muted-foreground">
              {note.supplierName}
            </Span>
          </Div>
          <Div className="flex flex-col @md:items-end">
            <Span className="text-xs text-muted-foreground">
              {t("response.total")}
            </Span>
            <Span className="text-lg font-semibold tabular-nums">
              {formatMoney(note.total, note.currency, locale)}
            </Span>
          </Div>
          {note.status === VendorCreditStatus.POSTED && (
            <Div className="flex flex-col @md:items-end">
              <Span className="text-xs text-muted-foreground">
                {t("response.remaining")}
              </Span>
              <Span className="text-lg font-semibold tabular-nums">
                {formatMoney(note.remaining, note.currency, locale)}
              </Span>
            </Div>
          )}
          {done && note.originalBillCost !== undefined && (
            <Div className="flex flex-col @md:items-end">
              <Span className="text-xs text-muted-foreground">
                {t("get.widget.actualCost")}
              </Span>
              <Span className="text-lg font-semibold tabular-nums">
                {formatMoney(note.originalBillCost, note.currency, locale)}
              </Span>
            </Div>
          )}
        </Div>
      ) : null}
      {note && isAllowed && !done && children ? children(note) : null}
      {done ? (
        <ResultBanner
          variant="success"
          title={doneTitle}
          message={
            typeof doneMessage === "function"
              ? note && doneMessage(note)
              : doneMessage
          }
        />
      ) : !isAllowed ? (
        <ResultBanner
          variant="warning"
          title={t("errors.conflict.title")}
          message={blockedMessage}
        />
      ) : explanation ? (
        tone ? (
          <ResultBanner variant={tone} title={title} message={explanation} />
        ) : (
          <P className="text-sm text-muted-foreground">{explanation}</P>
        )
      ) : null}
    </AdminForm>
  );
}
