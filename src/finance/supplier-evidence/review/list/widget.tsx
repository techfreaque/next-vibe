"use client";

import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import { type ReviewItemDto, ReviewStatus } from "../enum";
import type { SupplierReviewTranslationKey } from "../i18n";
import type definition from "./definition";

const REASON_KEY_MAP: Readonly<Record<string, SupplierReviewTranslationKey>> = {
  missing_supplier_name: "reasons.missing_supplier_name",
  missing_document_number: "reasons.missing_document_number",
  missing_issue_date: "reasons.missing_issue_date",
  missing_total_amount: "reasons.missing_total_amount",
  missing_currency: "reasons.missing_currency",
  missing_lines: "reasons.missing_lines",
  line_sum_mismatch: "reasons.line_sum_mismatch",
  tax_total_mismatch: "reasons.tax_total_mismatch",
  payable_total_mismatch: "reasons.payable_total_mismatch",
  tax_subtotal_mismatch: "reasons.tax_subtotal_mismatch",
  line_price_mismatch: "reasons.line_price_mismatch",
  buyer_vat_mismatch: "reasons.buyer_vat_mismatch",
  unresolved_supplier: "reasons.unresolved_supplier",
  possible_duplicate: "reasons.possible_duplicate",
  low_extraction_confidence: "reasons.low_extraction_confidence",
  invalid_date: "reasons.invalid_date",
  invalid_amount: "reasons.invalid_amount",
};

function confidenceBadgeVariant(
  confidenceValue: string,
): "default" | "secondary" | "destructive" | "outline" {
  const num = Number(confidenceValue);
  if (num >= 0.85) {
    return "secondary";
  }
  if (num >= 0.6) {
    return "outline";
  }
  return "destructive";
}

function statusBadgeVariant(
  status: ReviewItemDto["status"],
): "default" | "secondary" | "destructive" | "outline" {
  if (status === ReviewStatus.APPROVED_TO_DRAFT) {
    return "default";
  }
  if (status === ReviewStatus.REJECTED) {
    return "destructive";
  }
  if (status === ReviewStatus.NEEDS_CLARIFICATION) {
    return "outline";
  }
  return "secondary";
}

export function ReviewInboxListWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.GET>();
  const toolCompanyId = useToolCompanyId();
  const companyId = form.watch("companyId") ?? toolCompanyId;
  const { push } = useWidgetNavigation();
  const response = useWidgetResponse();
  const isInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const interactive = isInteractive && !responseOnly;

  const openIntake = (): void => {
    if (!companyId) {
      return;
    }
    void import("../intake/definition").then(({ default: routes }) => {
      return push(routes.POST, { data: { companyId } });
    });
  };

  const openResolve = (item: ReviewItemDto): void => {
    void import("../[reviewId]/resolve/definition").then(
      ({ default: routes }) => {
        return push(routes.POST, {
          urlPathParams: { reviewId: item.id },
          data: {
            companyId: item.companyId,
            expectedRevision: item.revision,
          },
        });
      },
    );
  };

  const openBill = (billId: string): void => {
    void import("@/payment/bill/[billId]/get/definition").then(
      ({ default: routes }) => {
        return push(routes.GET, { urlPathParams: { billId } });
      },
    );
  };

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("list.title")}
        subtitle={t("list.description")}
        actions={
          interactive && companyId && data?.canManage !== false ? (
            <Button type="button" onClick={openIntake}>
              {t("list.intakeAction")}
            </Button>
          ) : undefined
        }
      />

      {interactive && (
        <Div className="flex flex-wrap items-end gap-3">
          {!toolCompanyId && (
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={field.children.companyId}
            />
          )}
          <SelectFieldWidget fieldName="status" field={field.children.status} />
          <SelectFieldWidget
            fieldName="sourceChannel"
            field={field.children.sourceChannel}
          />
          <TextFieldWidget fieldName="search" field={field.children.search} />
          <SubmitButtonWidget<typeof definition.GET>
            field={{
              text: "list.refresh",
              loadingText: "list.loading",
              variant: "outline",
            }}
          />
        </Div>
      )}

      <FormAlertWidget field={{}} />

      {!data &&
        response?.success !== false &&
        interactive &&
        (companyId ? (
          <LoadingBlock message={t("list.loading")} />
        ) : (
          <EmptyBlock
            size="compact"
            className="rounded-lg border border-dashed"
            title={t("list.selectCompany")}
          />
        ))}

      {data && (
        <>
          <DetailGrid columns={2}>
            <DetailField
              label={t("list.stats.pending")}
              value={data.counts.pendingReview}
            />
            <DetailField
              label={t("list.stats.clarification")}
              value={data.counts.needsClarification}
            />
            <DetailField
              label={t("list.stats.approved")}
              value={data.counts.approvedToDraft}
            />
            <DetailField
              label={t("list.stats.rejected")}
              value={data.counts.rejected}
            />
          </DetailGrid>

          <SectionGroup title={t("list.title")}>
            {data.items.length === 0 ? (
              <EmptyBlock
                size="compact"
                className="rounded-lg border border-dashed"
                title={t("list.emptyTitle")}
                message={t("list.emptyDescription")}
                action={
                  interactive && companyId && data.canManage
                    ? {
                        label: t("list.intakeAction"),
                        onClick: openIntake,
                        variant: "outline",
                      }
                    : undefined
                }
              />
            ) : (
              data.items.map((item) => {
                const percent = Math.round(
                  Number(item.overallConfidence) * 100,
                );
                return (
                  <Div
                    key={item.id}
                    className="flex flex-col gap-3 border-t py-4"
                  >
                    <Div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <Div className="min-w-0 flex-1">
                        <P className="font-medium break-words">
                          {item.supplierName ??
                            t("reasons.missing_supplier_name")}
                        </P>
                        <P className="text-sm text-muted-foreground break-words">
                          {[
                            item.documentNumber ??
                              t("reasons.missing_document_number"),
                            t(item.documentType),
                            item.issueDate
                              ? formatDocDate(item.issueDate, locale)
                              : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </P>
                        <P className="text-xs text-muted-foreground">
                          {`${t("list.revisionLabel", {
                            revision: item.revision,
                          })} · ${t("list.sha256Label", {
                            digest: item.sourceSha256.slice(0, 12),
                          })}`}
                        </P>
                      </Div>

                      <Div className="flex flex-col items-start gap-1 sm:items-end">
                        <P className="font-semibold tabular-nums">
                          {item.totalAmount && item.currency
                            ? formatMoney(
                                Number(item.totalAmount),
                                item.currency,
                                locale,
                              )
                            : t("reasons.missing_total_amount")}
                        </P>
                        <Div className="flex flex-wrap gap-1.5">
                          <Badge variant={statusBadgeVariant(item.status)}>
                            {t(item.status)}
                          </Badge>
                          <Badge variant="outline">
                            {t(item.sourceChannel)}
                          </Badge>
                          <Badge
                            variant={confidenceBadgeVariant(
                              item.overallConfidence,
                            )}
                          >
                            {t("list.confidenceLabel", { percent })}
                          </Badge>
                        </Div>
                      </Div>
                    </Div>

                    {item.duplicateCandidateBillIds.length > 0 && (
                      <Div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                        {t("list.duplicateAlert", {
                          count: item.duplicateCandidateBillIds.length,
                        })}
                      </Div>
                    )}

                    {item.uncertaintyReasons.length > 0 && (
                      <Div className="flex flex-wrap gap-1.5">
                        {item.uncertaintyReasons.map((reason) => {
                          const key = REASON_KEY_MAP[reason];
                          return (
                            <Badge key={reason} variant="outline">
                              {key ? t(key) : reason}
                            </Badge>
                          );
                        })}
                      </Div>
                    )}

                    {interactive && (
                      <Div className="flex flex-wrap gap-2">
                        {data.canManage && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => openResolve(item)}
                          >
                            {t("list.reviewAction")}
                          </Button>
                        )}
                        {item.createdBillId && (
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              if (item.createdBillId) {
                                openBill(item.createdBillId);
                              }
                            }}
                          >
                            {t("list.openBill")}
                          </Button>
                        )}
                      </Div>
                    )}
                  </Div>
                );
              })
            )}
          </SectionGroup>
        </>
      )}
    </WidgetShell>
  );
}
