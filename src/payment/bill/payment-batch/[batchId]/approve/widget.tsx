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
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo } from "react";

import {
  PaymentBatchApprovalActionOptions,
  paymentBatchStatusLabelKey,
} from "../../enum";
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
    if (batch && !form.getValues("action")) {
      form.setValue(
        "action",
        batch.isMakerSelfApprovalBlocked ? "cancel" : "approve",
      );
    }
    if (batch && !form.getValues("expectedRevision")) {
      form.setValue("expectedRevision", batch.revision);
    }
  }, [batch, form]);

  const openDetail = (id: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../get/definition");
      push(def.default.GET, { urlPathParams: { batchId: id } });
    })();
  };

  const openExport = (id: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../export/definition");
      push(def.default.POST, { urlPathParams: { batchId: id } });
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

  const submitText =
    action === "reject"
      ? ("approve.widget.submitReject" as const)
      : action === "cancel"
        ? ("approve.widget.submitCancel" as const)
        : ("approve.widget.submitApprove" as const);

  return (
    <AdminForm
      title={t(cancelling ? "approve.widget.submitCancel" : "approve.title")}
      overrideTitle={cancelling}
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
      primaryAction={
        data?.id || !interactive ? null : (
          <SubmitButtonWidget<typeof definition.POST>
            field={{
              text: submitText,
              variant: cancelling ? "destructive" : undefined,
            }}
          />
        )
      }
      secondaryActions={
        cancelling && !data?.id && interactive ? (
          <Button type="button" variant="outline" onClick={openRun}>
            {t("approve.widget.keepRun")}
          </Button>
        ) : undefined
      }
    >
      {data?.id ? (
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
          {interactive && (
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
              {data.status === "APPROVED" && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => openExport(data.id)}
                >
                  {t("approve.widget.exportNow")}
                </Button>
              )}
            </Div>
          )}
        </ResultBanner>
      ) : (
        <Div className="flex flex-col gap-4">
          {batch?.isMakerSelfApprovalBlocked && !cancelling && (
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
          )}

          {!batchId && (
            <EntityPickerFieldWidget
              fieldName="batchId"
              field={{ ...field.children.batchId, hidden: false }}
            />
          )}

          {cancelling && batch ? (
            <Div className="flex flex-col gap-2">
              <P className="font-semibold">{t("approve.widget.cancelFrees")}</P>
              <Div className="divide-y rounded-lg border">
                {batch.items.map((item) => (
                  <Div
                    key={item.id}
                    className="flex items-start justify-between gap-3 px-3 py-2 text-sm"
                  >
                    <Span className="min-w-0 wrap-anywhere">
                      {`${item.supplierName}, ${item.billNumber}`}
                    </Span>
                    <Span className="shrink-0 tabular-nums">
                      {formatMoney(
                        item.currentOpenAmount ?? item.amount,
                        item.currency,
                        locale,
                      )}
                    </Span>
                  </Div>
                ))}
              </Div>
              <P className="text-sm text-muted-foreground">
                {t("approve.widget.cancelFreesBody")}
              </P>
            </Div>
          ) : null}

          {cancelling ? null : (
            <SelectFieldWidget
              fieldName="action"
              field={{
                ...field.children.action,
                options: PaymentBatchApprovalActionOptions.filter(
                  ({ value }) => value !== "cancel",
                ),
              }}
            />
          )}

          {batch ? null : (
            <NumberFieldWidget
              fieldName="expectedRevision"
              field={field.children.expectedRevision}
            />
          )}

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

          {action === "approve" ? (
            <P className="text-xs text-muted-foreground">
              {t(
                batch?.isSoleApprover
                  ? "approve.widget.selfApprovalAllowed"
                  : "approve.widget.makerCheckerNotice",
              )}
            </P>
          ) : null}
        </Div>
      )}
    </AdminForm>
  );
}
