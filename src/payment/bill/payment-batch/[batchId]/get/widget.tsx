"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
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
import { RecordCompactRow } from "next-vibe/unified-ui/templates/record/compact-row";
import { RecordStageActions } from "next-vibe/unified-ui/templates/record/declared-status";
import {
  RecordFieldGroup,
  RecordFieldGroups,
  RecordFormView,
  RecordSheet,
  RecordSheetTitle,
} from "next-vibe/unified-ui/templates/record/form-view";
import { useRecordPage } from "next-vibe/unified-ui/templates/record/page-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";

import {
  defaultPaymentBatchExportFormat,
  paymentBatchStatusLabelKey,
  paymentBatchStatusVariant,
  type PaymentRunStage,
} from "../../enum";
import { groupedIban } from "../../grouped-iban";
import { PaymentProblems } from "../../problem-list";
import { PAYMENT_SOLUTIONS } from "../../problems";
import remindDefinition from "../remind/definition";
import { PaymentBatchReminded } from "../remind/widget";
import { useCreateRunAgain } from "../shared/use-create-again";
import { useRunStep } from "../shared/use-run-step";
import type definition from "./definition";

/** One payment run: how much, from which account, who approved it, which bills. */
export function PaymentBatchGetWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const { push, pop, canGoBack } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const recordPage = useRecordPage();
  const createAgain = useCreateRunAgain();
  const step = useRunStep(data);
  const batchId = data?.id ?? "";
  const remind = useEndpoint(
    remindDefinition,
    useMemo(() => ({ create: { urlPathParams: { batchId } } }), [batchId]),
    useWidgetLogger(),
    useWidgetUser(),
  ).create;

  const backButton = canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => pop()}
      className="self-start gap-1.5 -ml-1"
    >
      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      {t("get.widget.back")}
    </Button>
  ) : undefined;

  if (!data?.id) {
    return (
      <WidgetShell layout="page">
        {backButton}
        <WidgetHeader
          size="page"
          title={t("get.title")}
          subtitle={t("get.description")}
        />
        <EntityPickerFieldWidget
          fieldName="batchId"
          field={field.children.batchId}
        />
        <FormAlertWidget field={{}} />
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "get.widget.submit" as const }}
        />
      </WidgetShell>
    );
  }

  const openStep = (action: "approve" | "cancel" | "paid"): void => {
    void import("../approve/definition").then((def) =>
      push(def.default.POST, {
        urlPathParams: { batchId: data.id },
        data: { action, expectedRevision: data.revision },
        renderInModal: action !== "approve",
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const edit = (): void => {
    void import("../../create/definition").then((def) =>
      push(def.default.POST, {
        data: { companyId: data.companyId, batchId: data.id },
      }),
    );
  };
  const reminded = remind?.response;
  const giveAccess = (): void => {
    void import("@/companies/[companyId]/members/invite/definition").then(
      (def) =>
        push(def.default.POST, {
          urlPathParams: { companyId: data.companyId },
        }),
    );
  };
  const openBill = (billId: string): void => {
    void import("@/payment/bill/[billId]/get/definition").then((def) =>
      push(def.default.GET, { urlPathParams: { billId } }),
    );
  };

  const exportFormat = defaultPaymentBatchExportFormat(data.currency);
  const wrong = data.items.filter((item) => item.problems.length > 0);
  const needsUpdate = wrong.some((item) =>
    item.problems.some(({ kind }) => PAYMENT_SOLUTIONS[kind] === "update"),
  );
  const isWrong = wrong.length > 0;
  const canApprove = data.canApprove && !isWrong;
  const canSubmit = data.canSubmit && !isWrong;

  const hasFile = data.status === "EXPORTED" || data.status === "PAID";

  const amountComparison = (
    item: (typeof data.items)[number],
  ): JSX.Element | null =>
    hasFile || item.currentOpenAmount === item.billOpenAmountAtPrep ? null : (
      <Span className="block text-xs whitespace-normal text-muted-foreground">
        {t("get.widget.balanceComparison", {
          before: formatMoney(item.billOpenAmountAtPrep, item.currency, locale),
          now: formatMoney(item.currentOpenAmount, item.currency, locale),
        })}
      </Span>
    );

  const keptBack = (item: (typeof data.items)[number]): JSX.Element | null =>
    item.discountAmount && item.discountUntil ? (
      <Span className="block text-xs whitespace-normal text-muted-foreground">
        {t("get.widget.discountNote", {
          amount: formatMoney(item.discountAmount, item.currency, locale),
          date: formatDocDate(item.discountUntil, locale),
        })}
      </Span>
    ) : null;

  const openExport = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../export/definition");
      push(def.default.POST, {
        urlPathParams: { batchId: data.id },
        data: {
          format: exportFormat,
        },
      });
    })();
  };

  /** "10 Dec 2026 · name", the part that is known. */
  const by = (
    at: Date | string | null,
    email: string | null,
    userId: string | null,
  ): string =>
    [at ? formatDocDate(at, locale) : null, email ?? userId]
      .filter(Boolean)
      .join(" · ");
  const buttons =
    interactive && (data.canEdit || data.canCancel) ? (
      <>
        {data.canEdit ? (
          <Button type="button" size="sm" variant="outline" onClick={edit}>
            {t("get.widget.edit")}
          </Button>
        ) : null}
        {data.canCancel ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={(): void => openStep("cancel")}
          >
            {t("get.widget.cancel")}
          </Button>
        ) : null}
      </>
    ) : null;

  const action = (
    label: string,
    onClick: () => void,
    variant?: "outline",
  ): JSX.Element | null =>
    interactive ? (
      <Button
        type="button"
        size="sm"
        variant={variant}
        disabled={step.isRunning}
        onClick={onClick}
      >
        {label}
      </Button>
    ) : null;
  const approvers =
    data.approverNames.length > 0
      ? t("get.widget.approvers", { names: data.approverNames.join(", ") })
      : undefined;

  /** Where the run is and the one thing to do next. */
  const nextStep = (): JSX.Element => {
    if (isWrong) {
      return (
        <ResultBanner
          variant="warning"
          title={t("get.widget.problemsTitle")}
          message={t("get.widget.problemsBody")}
        >
          <Div className="flex w-full min-w-0 flex-col gap-3">
            {wrong.map((item) => (
              <Div key={item.id} className="min-w-0">
                <Span className="block text-sm font-medium break-words">
                  {`${item.supplierName}, ${item.billNumber}`}
                </Span>
                <PaymentProblems
                  bill={{
                    ...item,
                    iban: item.creditorIban,
                    bic: item.creditorBic,
                    batchId: data.id,
                  }}
                  companyId={data.companyId}
                  hideSolutions={["update"]}
                />
              </Div>
            ))}
            {needsUpdate && data.canEdit ? (
              <Div className="flex flex-col items-start gap-2">
                <Span className="text-sm text-muted-foreground">
                  {t("get.widget.updateHint")}
                </Span>
                {action(t("enums.approvalAction.update"), () =>
                  step.take("update"),
                )}
              </Div>
            ) : null}
          </Div>
        </ResultBanner>
      );
    }
    switch (data.status) {
      case "DRAFT": {
        const wasReturned = data.approvedAt !== null;
        return (
          <ResultBanner
            variant="info"
            title={
              wasReturned
                ? t("get.widget.returnedTitle", {
                    name: data.approvedByEmail ?? "",
                  })
                : t("get.widget.draftTitle")
            }
            message={
              wasReturned
                ? [
                    data.approvalNote ? `„${data.approvalNote}“` : null,
                    t("get.widget.returnedBody"),
                  ]
                    .filter(Boolean)
                    .join(" ")
                : t(
                    data.isSoleApprover
                      ? "get.widget.draftSoleBody"
                      : "get.widget.draftBody",
                  )
            }
          >
            {canSubmit
              ? action(t("enums.approvalAction.submit"), () =>
                  step.take("submit"),
                )
              : null}
          </ResultBanner>
        );
      }
      case "PENDING_APPROVAL":
        if (canApprove) {
          return (
            <ResultBanner
              variant="info"
              title={t(
                data.isSoleApprover
                  ? "get.widget.soleApproverTitle"
                  : "get.widget.approveTitle",
              )}
              message={t(
                data.isSoleApprover
                  ? "get.widget.soleApproverBody"
                  : "get.widget.approveBody",
              )}
            >
              {action(t("get.widget.reviewAndApprove"), () =>
                openStep("approve"),
              )}
              {data.isSoleApprover
                ? action(t("get.widget.giveAccess"), giveAccess, "outline")
                : null}
            </ResultBanner>
          );
        }
        return (
          <ResultBanner
            variant="info"
            title={t(
              data.isMakerSelfApprovalBlocked
                ? "get.widget.selfApprovalNoticeTitle"
                : "get.widget.waitingTitle",
            )}
            message={
              data.isMakerSelfApprovalBlocked
                ? [t("get.widget.selfApprovalNoticeBody"), approvers]
                    .filter(Boolean)
                    .join(" ")
                : approvers
            }
          >
            {data.isMakerSelfApprovalBlocked &&
            data.approverNames.length > 0 &&
            !reminded
              ? action(
                  t("remind.titleShort"),
                  () => void remind?.submitForm(),
                  "outline",
                )
              : null}
          </ResultBanner>
        );
      case "APPROVED":
        return (
          <ResultBanner
            variant="info"
            title={t("get.widget.approvedTitle")}
            message={t("get.widget.approvedBody")}
          >
            {data.canExport
              ? action(t("get.widget.exportFile"), openExport)
              : null}
          </ResultBanner>
        );
      case "EXPORTED":
        return (
          <ResultBanner
            variant="info"
            title={t("get.widget.exportedTitle")}
            message={t("get.widget.exportedBody")}
          >
            {data.canMarkPaid
              ? action(t("enums.approvalAction.paid"), () => openStep("paid"))
              : null}
            {data.canExport
              ? action(t("get.widget.fileAgain"), openExport, "outline")
              : null}
          </ResultBanner>
        );
      case "PAID":
        return (
          <ResultBanner
            variant="success"
            title={
              data.paidAt
                ? t("get.widget.paidTitleOn", {
                    date: formatDocDate(data.paidAt, locale),
                  })
                : t("get.widget.paidTitle")
            }
            message={t("fileAgain.body")}
          >
            {data.canExport
              ? action(t("get.widget.fileAgain"), openExport, "outline")
              : null}
          </ResultBanner>
        );
      case "CANCELLED":
      default:
        return (
          <ResultBanner
            variant="info"
            title={t("get.widget.cancelledTitle")}
            message={[
              data.approvalNote,
              t(
                data.items.every(
                  ({ currentOpenAmount }) => Number(currentOpenAmount) === 0,
                )
                  ? "get.widget.cancelledSettled"
                  : "get.widget.cancelledBody",
              ),
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {data.canCreateAgain
              ? action(t("get.widget.createAgain"), () => createAgain(data))
              : null}
          </ResultBanner>
        );
    }
  };

  const sheet = (
    <RecordSheet>
      <RecordStageActions
        actions={
          {
            PENDING_APPROVAL:
              interactive && canSubmit
                ? (): void => step.take("submit")
                : undefined,
            APPROVED:
              interactive && canApprove
                ? (): void => openStep("approve")
                : undefined,
            EXPORTED:
              interactive && data.status === "APPROVED" && data.canExport
                ? openExport
                : undefined,
            PAID:
              interactive && data.canMarkPaid && !isWrong
                ? (): void => openStep("paid")
                : undefined,
          } satisfies Partial<Record<PaymentRunStage, () => void>>
        }
      />
      <RecordSheetTitle
        title={formatMoney(data.controlSum, data.currency, locale)}
        subtitle={
          data.paidAt
            ? `${t("get.widget.paidOn")}: ${formatDocDate(data.paidAt, locale)}`
            : `${t("get.widget.metricExecutionDate")}: ${formatDocDate(data.requestedExecutionDate, locale)}`
        }
        badges={
          recordPage ? undefined : (
            <StatusPill
              status={data.status}
              label={t(paymentBatchStatusLabelKey(data.status))}
              variant={paymentBatchStatusVariant(data.status)}
            />
          )
        }
      />
      <FormAlertWidget field={{}} />
      {data.isPayDayOver ? (
        <Div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <P className="text-sm text-warning">
            {t("payDay.over", {
              day: formatDocDate(data.requestedExecutionDate, locale),
            })}
          </P>
          {data.canEdit ? action(t("payDay.change"), edit, "outline") : null}
        </Div>
      ) : null}
      {nextStep()}
      {step.refusal ? (
        <ResultBanner variant="danger" title={step.refusal} />
      ) : null}
      {reminded?.success ? (
        <PaymentBatchReminded reminded={reminded.data.reminded} />
      ) : reminded ? (
        <ResultBanner variant="danger" title={reminded.message} />
      ) : null}
      <Div className="flex min-w-0 flex-col gap-2">
        <P className="text-base font-semibold">
          {t("get.widget.itemsSection")}
        </P>
        <RecordTable
          label={t("get.widget.itemsSection")}
          compact={data.items.map((item) => (
            <RecordCompactRow
              key={item.id}
              title={item.supplierName}
              amount={formatMoney(item.amount, item.currency, locale)}
              onOpen={
                interactive ? (): void => openBill(item.billId) : undefined
              }
              details={
                <>
                  <Span>{item.billNumber}</Span>
                  <Span>{groupedIban(item.creditorIban)}</Span>
                  {item.creditorBic ? <Span>{item.creditorBic}</Span> : null}
                  {item.remittanceInfo === item.billNumber ? null : (
                    <Span>{item.remittanceInfo}</Span>
                  )}
                  {amountComparison(item)}
                  {keptBack(item)}
                </>
              }
            />
          ))}
          columns={[
            { id: "supplier", label: t("get.widget.supplier") },
            { id: "bill", label: t("get.widget.billNumber") },
            { id: "account", label: t("get.widget.creditorIban") },
            { id: "reference", label: t("get.widget.remittanceInfo") },
            { id: "amount", label: t("get.widget.amount"), numeric: true },
          ]}
          rows={data.items.map((item) => {
            const bill = (
              <>
                {item.billNumber}
                {amountComparison(item)}
                {keptBack(item)}
              </>
            );
            return {
              id: item.id,
              onOpen: interactive
                ? (): void => openBill(item.billId)
                : undefined,
              cells: {
                supplier: item.supplierName,
                bill,
                account: [groupedIban(item.creditorIban), item.creditorBic]
                  .filter(Boolean)
                  .join(" · "),
                reference: item.remittanceInfo,
                amount: formatMoney(item.amount, item.currency, locale),
              },
            };
          })}
          footer={{
            supplier: t("get.widget.metricTotal"),
            amount: formatMoney(data.controlSum, data.currency, locale),
          }}
        />
        {data.sharedAccounts.map((shared) => {
          const names = shared.suppliers.join(", ");
          return (
            <P key={names} className="text-sm text-muted-foreground">
              {shared.confirmedAt
                ? t("get.widget.sharedConfirmedBy", {
                    names,
                    name: shared.confirmedByEmail ?? "",
                    date: formatDocDate(shared.confirmedAt, locale),
                  })
                : t("get.widget.sharedConfirmed", { names })}
            </P>
          );
        })}
        {data.status === "APPROVED" || hasFile ? (
          <P className="text-sm text-muted-foreground">
            {t("get.widget.exportFormatHint", {
              format: t(`enums.exportFormat.${exportFormat}`),
            })}
          </P>
        ) : null}
      </Div>
      <RecordFieldGroups>
        <RecordFieldGroup
          title={t("get.widget.detailsSection")}
          fields={[
            {
              id: "debtorIban",
              label: t("get.widget.debtorIban"),
              value: groupedIban(data.debtorIban),
            },
            {
              id: "debtorName",
              label: t("get.widget.debtorName"),
              value: data.debtorName,
            },
            ...(data.debtorBic
              ? [
                  {
                    id: "debtorBic",
                    label: t("get.widget.debtorBic"),
                    value: data.debtorBic,
                  },
                ]
              : []),
          ]}
        />
        <RecordFieldGroup
          title={t("get.response.status")}
          fields={[
            {
              id: "preparedBy",
              label: t("get.widget.preparedBy"),
              value: by(
                data.createdAt,
                data.preparedByEmail,
                data.preparedByUserId,
              ),
            },
            ...(data.approvedAt
              ? [
                  {
                    id: "approvedBy",
                    label: t(
                      data.status === "DRAFT"
                        ? "get.widget.returnedBy"
                        : "get.widget.approvedBy",
                    ),
                    value: by(
                      data.approvedAt,
                      data.approvedByEmail,
                      data.approvedByUserId,
                    ),
                  },
                ]
              : []),
            ...(data.approvalNote
              ? [
                  {
                    id: "approvalNote",
                    label: t("get.widget.approvalNote"),
                    value: data.approvalNote,
                  },
                ]
              : []),
            ...(data.paidAt
              ? [
                  {
                    id: "paidAt",
                    label: t("get.widget.paidOn"),
                    value: formatDocDate(data.paidAt, locale),
                  },
                ]
              : []),
            ...(data.exportedAt
              ? [
                  {
                    id: "exportedBy",
                    label: t("get.widget.exportedBy"),
                    value: by(
                      data.exportedAt,
                      data.exportedByEmail,
                      data.exportedByUserId,
                    ),
                  },
                ]
              : []),
          ]}
        />
      </RecordFieldGroups>
    </RecordSheet>
  );

  if (recordPage) {
    return (
      <RecordFormView
        locale={locale}
        title={data.batchNumber}
        buttons={buttons}
      >
        {sheet}
      </RecordFormView>
    );
  }
  return (
    <WidgetShell layout="page" className="mx-auto w-full max-w-5xl gap-3">
      <WidgetHeader
        size="page"
        title={data.batchNumber}
        subtitle={data.companyName}
        backButton={backButton}
        actions={
          buttons ? (
            <Div className="flex flex-wrap gap-2">{buttons}</Div>
          ) : undefined
        }
      />
      {sheet}
    </WidgetShell>
  );
}
