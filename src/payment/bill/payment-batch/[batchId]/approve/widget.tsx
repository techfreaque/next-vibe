"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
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
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useSubmitThen } from "next-vibe/unified-ui/hooks/use-submit-then";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo } from "react";

import { paymentBatchStatusLabelKey } from "../../enum";
import { groupedIban } from "../../grouped-iban";
import { PaymentProblems, PaymentWarnings } from "../../problem-list";
import batchGetDefinition from "../get/definition";
import { useCreateRunAgain } from "../shared/use-create-again";
import type definition from "./definition";

export function PaymentBatchApproveWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const { push, pop, canGoBack, replace } = useWidgetNavigation();
  const createAgain = useCreateRunAgain();
  const { submitThen, isRunning } = useSubmitThen();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;

  const batchId = form.watch("batchId");
  const action = form.watch("action") ?? "approve";

  const detailOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { batchId: batchId ?? "" },
        queryOptions: {
          enabled: interactive && Boolean(batchId),
        },
      },
    }),
    [batchId, interactive],
  );
  const loaded = useEndpoint(batchGetDefinition, detailOptions, logger, user)
    .read?.data;
  const batch = loaded?.id === batchId ? loaded : undefined;

  useEffect(() => {
    if (!batch) {
      return;
    }
    if (!form.getValues("action")) {
      form.setValue(
        "action",
        batch.isMakerSelfApprovalBlocked ? "cancel" : "approve",
      );
    }
    if (!form.getValues("expectedRevision")) {
      form.setValue("expectedRevision", batch.revision);
    }
    if (action === "paid" && !form.getValues("paidOn")) {
      const today = new Date().toISOString().slice(0, 10);
      form.setValue(
        "paidOn",
        batch.requestedExecutionDate < today
          ? batch.requestedExecutionDate
          : today,
      );
    }
  }, [action, batch, form]);

  const openDetail = (id: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../get/definition");
      push(def.default.GET, { urlPathParams: { batchId: id } });
    })();
  };

  const backButton = canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => pop()}
      className="self-start gap-1.5 -ml-1"
    >
      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      {t("approve.widget.back")}
    </Button>
  ) : undefined;

  // Taking a run back is its own step: it never offers to approve.
  const cancelling = action === "cancel";
  const openRun = (): void => {
    if (canGoBack) {
      pop();
    } else if (batchId) {
      replace(batchGetDefinition.GET, { urlPathParams: { batchId } });
    }
  };

  const deciding = action === "approve" || action === "reject";
  const wrong = batch?.items.filter((item) => item.problems.length > 0) ?? [];
  const decide = (chosen: "approve" | "reject"): void => {
    form.setValue("action", chosen);
    void submitThen(() => undefined);
  };
  const title = t(
    deciding
      ? "approve.title"
      : action === "cancel"
        ? "approve.widget.submitCancel"
        : `enums.approvalAction.${action}`,
  );

  return (
    <AdminForm
      title={title}
      overrideTitle={!deciding}
      description={
        batch
          ? t("approve.widget.batchSummary", {
              batchNumber: batch.batchNumber,
              count: batch.itemCount,
              total: formatMoney(batch.controlSum, batch.currency, locale),
            })
          : t("approve.description")
      }
      backButton={backButton}
      saved={data?.id !== undefined}
      result={
        data?.id ? (
          <ResultBanner
            variant="success"
            title={
              cancelling
                ? t("approve.widget.cancelled", {
                    batchNumber: data.batchNumber,
                  })
                : t("approve.success.title")
            }
            message={
              cancelling
                ? t("approve.widget.cancelledBody")
                : `${data.batchNumber} · ${t(paymentBatchStatusLabelKey(data.status))}`
            }
          >
            {interactive ? (
              <Div className="flex flex-wrap gap-2">
                {batch?.canCreateAgain ? (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => createAgain(batch)}
                  >
                    {t("get.widget.createAgain")}
                  </Button>
                ) : null}
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => openDetail(data.id)}
                >
                  {t("approve.widget.viewBatch")}
                </Button>
              </Div>
            ) : null}
          </ResultBanner>
        ) : undefined
      }
      primaryAction={
        !interactive ? null : deciding ? (
          batch?.isMakerSelfApprovalBlocked || wrong.length > 0 ? null : (
            <Button
              type="button"
              disabled={isRunning}
              onClick={() => decide("approve")}
            >
              {t("approve.widget.submitApprove")}
            </Button>
          )
        ) : (
          <SubmitButtonWidget<typeof definition.POST>
            field={{
              text: cancelling
                ? "approve.widget.submitCancel"
                : `enums.approvalAction.${action}`,
              variant: cancelling ? "destructive" : undefined,
            }}
          />
        )
      }
      secondaryActions={
        !interactive ? undefined : cancelling ? (
          <Button type="button" variant="outline" onClick={openRun}>
            {t("approve.widget.keepRun")}
          </Button>
        ) : deciding && !batch?.isMakerSelfApprovalBlocked ? (
          <Button
            type="button"
            variant="outline"
            disabled={isRunning}
            onClick={() => decide("reject")}
          >
            {t("approve.widget.submitReject")}
          </Button>
        ) : undefined
      }
    >
      {batch?.isMakerSelfApprovalBlocked && deciding ? (
        <ResultBanner
          variant="warning"
          title={t("get.widget.selfApprovalNoticeTitle")}
          message={t("approve.widget.selfApprovalBlocked")}
        >
          <Button
            type="button"
            size="sm"
            onClick={() => {
              void import("@/companies/[companyId]/members/list/definition").then(
                ({ default: members }) =>
                  push(members.GET, {
                    urlPathParams: { companyId: batch.companyId },
                  }),
              );
            }}
          >
            {t("approve.widget.whoCanApprove")}
          </Button>
        </ResultBanner>
      ) : null}
      {cancelling && batch?.status === "EXPORTED" ? (
        <ResultBanner
          variant="warning"
          title={t("approve.widget.cancelExported")}
        />
      ) : null}

      {batchId ? null : (
        <EntityPickerFieldWidget
          fieldName="batchId"
          field={{ ...field.children.batchId, hidden: false }}
        />
      )}

      {batch && deciding ? (
        <PaymentWarnings
          day={batch.dayWarnings}
          bills={batch.items.map((item) => ({
            ...item,
            iban: item.creditorIban,
            bic: item.creditorBic,
            batchId: batch.id,
            problems: item.warnings,
          }))}
          companyId={batch.companyId}
          currency={batch.currency}
        />
      ) : null}
      {batch ? (
        <Div className="flex flex-col gap-1">
          {cancelling ? (
            <P className="font-semibold">{t("approve.widget.cancelFrees")}</P>
          ) : null}
          <Div className="divide-y">
            {batch.items.map((item) => (
              <Div key={item.id} className="flex flex-col gap-1 py-3 text-sm">
                <Div className="flex items-start justify-between gap-3">
                  <Span className="min-w-0 wrap-anywhere">
                    {`${item.supplierName}, ${item.billNumber}`}
                  </Span>
                  <Span className="shrink-0 tabular-nums">
                    {formatMoney(
                      cancelling ? item.currentOpenAmount : item.amount,
                      item.currency,
                      locale,
                    )}
                  </Span>
                </Div>
                {deciding ? (
                  <>
                    <Span className="text-xs text-muted-foreground tabular-nums">
                      {groupedIban(item.creditorIban)}
                    </Span>
                    <PaymentProblems
                      bill={{
                        ...item,
                        iban: item.creditorIban,
                        bic: item.creditorBic,
                        batchId: batch.id,
                      }}
                      companyId={batch.companyId}
                    />
                  </>
                ) : null}
              </Div>
            ))}
          </Div>
          {cancelling ? (
            <P className="text-sm text-muted-foreground">
              {t("approve.widget.cancelFreesBody")}
            </P>
          ) : null}
          {action === "paid" ? (
            <P className="text-sm text-muted-foreground">
              {t("approve.widget.paidBody")}
            </P>
          ) : null}
        </Div>
      ) : (
        <NumberFieldWidget
          fieldName="expectedRevision"
          field={field.children.expectedRevision}
        />
      )}

      {action === "paid" ? (
        <TextFieldWidget fieldName="paidOn" field={field.children.paidOn} />
      ) : null}
      {deciding || cancelling ? (
        <TextareaFieldWidget
          fieldName="note"
          field={
            cancelling
              ? {
                  ...field.children.note,
                  label: "approve.widget.cancelReason",
                  placeholder: "approve.widget.cancelReasonExample",
                }
              : field.children.note
          }
        />
      ) : null}

      {deciding ? (
        <P className="text-xs text-muted-foreground">
          {t(
            batch?.isSoleApprover
              ? "approve.widget.selfApprovalAllowed"
              : "approve.widget.makerCheckerNotice",
          )}
        </P>
      ) : null}
    </AdminForm>
  );
}
