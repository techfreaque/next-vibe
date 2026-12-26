"use client";

import { Alert } from "next-vibe/ui/components/alert";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { CheckCircle2 } from "next-vibe/ui/components/icons/CheckCircle2";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Section } from "next-vibe/ui/components/section";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { H2 } from "next-vibe/ui/components/typography";
import { getElementById } from "next-vibe/ui/lib/dom";
import type { JSX, ReactNode } from "react";
import { useContext, useEffect, useId, useRef, useState } from "react";

import type { UiActionRequest } from "../../../../core/definition/ui-action-result";
import type { CountryLanguage } from "../../../../core/i18n/core/config";
import { cn } from "../../../_shared/cn";
import { scopedTranslation } from "../../../templates/action/i18n";
import {
  ActionPreviewContext,
  useActionPage,
} from "../../../templates/action/preview-context";
import type { ActionState } from "../../../templates/action/use-reviewed-action";
import { useRecordPage } from "../../../templates/record/page-context";

export function ActionFieldSource({
  locale,
  source,
}: {
  locale: CountryLanguage;
  source: "entered" | "fromRecord";
}): JSX.Element | null {
  if (source === "entered") {
    return null;
  }
  return (
    <Span className="self-start rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
      {scopedTranslation.scopedT(locale).t(source)}
    </Span>
  );
}

function ActionPanelHeader({
  title,
  receipt,
}: {
  title: string;
  receipt?: boolean;
}): JSX.Element {
  return (
    <H2 className="m-0 flex min-h-11 items-center gap-2 px-4 py-2.5 text-sm font-semibold [overflow-wrap:anywhere]">
      {receipt && (
        <CheckCircle2
          className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
          aria-hidden="true"
        />
      )}
      {title}
    </H2>
  );
}

export function ActionPanel<T>({
  action,
  locale,
  state,
  editFields,
  livePreview,
  reviewLabel,
  reviewTitle,
  editValid,
  disabledReason,
  onReview,
  onConfirm,
  confirmDisabled,
  onRecover,
  onEdit,
  confirmLabel,
  destructive,
  reviewDetails,
  resultContent,
  errorLabel,
}: {
  action: UiActionRequest["action"];
  locale: CountryLanguage;
  state: ActionState<T>;
  editFields?: ReactNode;
  livePreview?: ReactNode;
  reviewLabel?: string;
  reviewTitle?: string;
  editValid?: boolean;
  disabledReason?: string;
  onReview: () => void;
  onConfirm: () => void;
  confirmDisabled?: boolean;
  onRecover: () => void;
  onEdit?: () => void;
  confirmLabel?: string;
  destructive?: boolean;
  reviewDetails?: ReactNode;
  resultContent?: ReactNode;
  errorLabel: (reason: string) => string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const preview = useContext(ActionPreviewContext);
  const actionPage = useActionPage();
  const recordPage = useRecordPage();
  const inTools = actionPage || recordPage;
  const metadataTitle =
    preview?.action.method === action.method &&
    preview.action.path.join("/") === action.path.join("/")
      ? preview.title
      : undefined;
  const stageId = useId();
  const focusOnTransition = useRef(false);
  const [submittedReview, setSubmittedReview] = useState<{
    label?: string;
    details?: ReactNode;
  }>();
  const confirming = state.kind === "confirming";
  const checking = state.kind === "checking";
  const editingError = state.kind === "editing" ? state.error : undefined;
  const stageProps = {
    id: stageId,
    tabIndex: -1,
    "data-action-surface": inTools || undefined,
  };
  const frame =
    "flex min-w-0 flex-col gap-3 rounded-xl border bg-card outline-offset-2";
  const footer =
    "flex min-w-0 flex-col gap-2 @md:flex-row @md:flex-wrap @md:items-center";

  useEffect(() => {
    if (!focusOnTransition.current || checking || confirming) {
      return;
    }
    focusOnTransition.current = false;
    const stage = getElementById(stageId);
    const firstInput =
      state.kind === "editing"
        ? stage?.querySelector<HTMLElement>(
            editingError
              ? '[aria-invalid="true"]:not([disabled])'
              : 'input:not([type="hidden"]):enabled, textarea:enabled, select:enabled, [role="combobox"]:not([aria-disabled="true"]):not([disabled])',
          )
        : undefined;
    (firstInput ?? stage)?.focus();
  }, [checking, confirming, editingError, stageId, state.kind]);

  const advance = (run: () => void): void => {
    focusOnTransition.current = true;
    run();
  };

  if (state.kind === "result") {
    const operationTitle = metadataTitle ?? reviewTitle;
    const receiptTitle = operationTitle
      ? t("resultWithTitle", { title: operationTitle })
      : t("result");
    if (inTools) {
      return (
        <Section
          {...stageProps}
          ariaLabel={receiptTitle}
          className={cn(
            frame,
            "gap-0 border-emerald-600/30 dark:border-emerald-400/25",
          )}
        >
          <ActionPanelHeader title={receiptTitle} receipt />
          <Div className="flex min-w-0 flex-col gap-3 p-4">{resultContent}</Div>
          <Div className="flex min-w-0 flex-wrap justify-between gap-x-3 gap-y-1 border-t bg-muted/20 px-4 py-3 text-xs">
            <Span className="text-muted-foreground">{t("reference")}</Span>
            <Span className="font-mono [overflow-wrap:anywhere]">
              {state.result.receipt.id}
            </Span>
          </Div>
        </Section>
      );
    }
    return (
      <Section {...stageProps} ariaLabel={receiptTitle}>
        <SectionGroup title={receiptTitle}>
          <Div className="flex min-w-0 flex-col gap-3">
            {resultContent}
            <Div className="flex flex-wrap gap-x-2 text-xs text-muted-foreground">
              <Span>{t("reference")}</Span>
              <Span className="break-all">{state.result.receipt.id}</Span>
            </Div>
          </Div>
        </SectionGroup>
      </Section>
    );
  }
  if (state.kind === "checking" && state.recovering) {
    return inTools ? (
      <Section {...stageProps} className={cn(frame, "p-4")}>
        <LoadingBlock announce message={t("checking")} />
      </Section>
    ) : (
      <LoadingBlock announce message={t("checking")} />
    );
  }
  if (state.kind === "uncertain") {
    return (
      <Section
        {...stageProps}
        ariaLabel={t("checkStatus")}
        className={cn(
          "flex flex-col items-start gap-3",
          inTools && "rounded-xl border bg-card p-4",
        )}
      >
        <Alert variant="destructive">{t("uncertain")}</Alert>
        <Button type="button" onClick={() => advance(onRecover)}>
          {t("checkStatus")}
        </Button>
      </Section>
    );
  }
  if (state.kind === "review" || confirming) {
    const title = metadataTitle ?? reviewTitle ?? t("review");
    const currentReview = confirming ? submittedReview : undefined;
    const effectLabel = currentReview?.label ?? confirmLabel;
    const reviewedFacts = currentReview?.details ?? reviewDetails;
    const editButton = onEdit && (
      <Button
        type="button"
        variant={inTools ? "ghost" : "outline"}
        className={cn(inTools && "min-h-11")}
        onClick={() => advance(onEdit)}
        disabled={confirming}
      >
        {t("edit")}
      </Button>
    );
    const reviewContent = (
      <Div className={cn("flex min-w-0 flex-col gap-3", inTools && "gap-0")}>
        {inTools ? (
          <Div className="flex min-w-0 flex-col gap-3 px-4 pb-4 pt-3">
            {reviewedFacts}
          </Div>
        ) : (
          reviewedFacts
        )}
        {confirming && (
          <Span className="sr-only" aria-live="polite">
            {t("confirming")}
          </Span>
        )}
        <Div
          className={cn(
            footer,
            inTools ? "border-t bg-muted/15 px-4 py-3" : "@md:justify-end",
          )}
        >
          {!inTools && editButton}
          <Button
            type="button"
            variant={destructive ? "destructive" : "default"}
            className="h-auto min-h-11 gap-2 whitespace-normal break-words py-2 text-center"
            aria-busy={confirming || undefined}
            disabled={confirming || confirmDisabled || !effectLabel}
            onClick={() => {
              setSubmittedReview({
                label: confirmLabel,
                details: reviewDetails,
              });
              advance(onConfirm);
            }}
          >
            {confirming ? (
              <>
                <Loader2
                  className="size-4 shrink-0 animate-spin"
                  aria-hidden="true"
                />
                <Span>{t("confirming")}</Span>
                <Span className="sr-only">{effectLabel}</Span>
              </>
            ) : (
              effectLabel
            )}
          </Button>
          {inTools && editButton}
        </Div>
      </Div>
    );
    return (
      <Section
        {...stageProps}
        ariaLabel={title}
        className={cn(
          inTools && frame,
          inTools &&
            (destructive
              ? "gap-0 border-destructive/40"
              : "gap-0 border-primary/30"),
        )}
      >
        {inTools ? (
          <>
            <ActionPanelHeader title={title} />
            {reviewContent}
          </>
        ) : (
          <SectionGroup title={title}>{reviewContent}</SectionGroup>
        )}
      </Section>
    );
  }
  return (
    <Section
      {...stageProps}
      ariaLabel={reviewLabel ?? t("review")}
      className={cn(
        "flex min-w-0 flex-col gap-3",
        inTools && frame,
        inTools && "gap-0",
      )}
    >
      {(editFields || editingError) && (
        <Div className={cn("flex min-w-0 flex-col gap-3", inTools && "p-4")}>
          {editFields && (
            <Section
              inert={checking || undefined}
              className="flex min-w-0 flex-col gap-3"
            >
              {editFields}
            </Section>
          )}
          {editingError && (
            <Alert variant="destructive">
              {(state.kind === "editing" && state.message) ||
                errorLabel(editingError)}
            </Alert>
          )}
        </Div>
      )}
      {checking && (
        <Span className="sr-only" aria-live="polite">
          {t("checking")}
        </Span>
      )}
      {livePreview && (
        <Div
          className={cn(
            "min-w-0 text-sm",
            inTools
              ? "border-t bg-primary/5 px-4 py-3"
              : "rounded-lg border border-primary/20 bg-primary/5 px-3 py-2.5",
          )}
        >
          {livePreview}
        </Div>
      )}
      <Div
        className={cn(
          "flex min-w-0 flex-col gap-2 @md:flex-row @md:items-center",
          inTools && "border-t bg-muted/15 px-4 py-3",
        )}
      >
        <Button
          type="button"
          className="min-h-11 gap-2 @md:self-start"
          aria-busy={checking || undefined}
          disabled={checking || editValid === false}
          onClick={() => advance(onReview)}
        >
          {checking && (
            <Loader2
              className="size-4 shrink-0 animate-spin"
              aria-hidden="true"
            />
          )}
          {checking ? t("checking") : (reviewLabel ?? t("review"))}
        </Button>
        {!checking && editValid === false && disabledReason && (
          <Span
            aria-live="polite"
            className="text-xs leading-relaxed text-muted-foreground"
          >
            {disabledReason}
          </Span>
        )}
      </Div>
    </Section>
  );
}
