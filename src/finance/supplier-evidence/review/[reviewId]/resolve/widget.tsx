"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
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
import {
  RecordFieldGroup,
  RecordFieldGroups,
  RecordFormView,
  RecordSheet,
  RecordSheetTitle,
} from "next-vibe/unified-ui/templates/record/form-view";
import { useRecordPage } from "next-vibe/unified-ui/templates/record/page-context";
import { RecordStatusbar } from "next-vibe/unified-ui/templates/record/statusbar";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import type { JSX } from "react";

import { ReviewStatus } from "../../enum";
import {
  DocumentLines,
  DocumentOrigin,
  DocumentProblems,
} from "../../shared/document-parts";
import type definitions from "./definition";

/** One supplier document: what was read, what to look at, what became of it. */
export function ReviewDocumentWidget({
  field,
}: {
  field: (typeof definitions.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.GET>();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const { push, canGoBack, pop } = useWidgetNavigation();
  const isInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const interactive = isInteractive && !responseOnly;
  const recordPage = useRecordPage();
  const item = data?.item;

  if (!item) {
    return (
      <Div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pt-8 pb-6">
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={field.children.companyId}
        />
      </Div>
    );
  }

  const open =
    item.status === ReviewStatus.PENDING_REVIEW ||
    item.status === ReviewStatus.NEEDS_CLARIFICATION;
  const money = (amount: string | null): string | null =>
    amount && item.currency
      ? formatMoney(amount, item.currency, locale)
      : amount;
  const day = (date: string | null): string | null =>
    date && formatDocDate(date, locale);
  const check = (): void => {
    void import("./definition").then((def) =>
      push(def.default.POST, {
        urlPathParams: { reviewId: item.id },
        data: { companyId: item.companyId },
      }),
    );
  };
  const billId = item.createdBillId;
  const openBill = (id: string): void => {
    void import("@/payment/bill/[billId]/get/definition").then((def) =>
      push(def.default.GET, { urlPathParams: { billId: id } }),
    );
  };
  const buttons = interactive ? (
    <>
      {open && data.canManage ? (
        <Button type="button" size="sm" onClick={check}>
          {t("resolve.title")}
        </Button>
      ) : null}
      {billId ? (
        <Button type="button" size="sm" onClick={() => openBill(billId)}>
          {t("resolve.openCreatedBill")}
        </Button>
      ) : null}
    </>
  ) : null;
  const last =
    item.status === ReviewStatus.REJECTED
      ? ReviewStatus.REJECTED
      : ReviewStatus.APPROVED_TO_DRAFT;
  const first =
    item.status === ReviewStatus.NEEDS_CLARIFICATION
      ? ReviewStatus.NEEDS_CLARIFICATION
      : ReviewStatus.PENDING_REVIEW;
  const statusbar = (
    <RecordStatusbar
      locale={locale}
      options={[first, last].map((value) => ({ value, label: t(value) }))}
      value={item.status}
    />
  );
  const heading = item.supplierName ?? t("reasons.missing_supplier_name");
  const sheet = (
    <RecordSheet>
      <RecordSheetTitle
        title={heading}
        subtitle={[t(item.documentType), item.documentNumber]
          .filter(Boolean)
          .join(" · ")}
      />
      {open ? <DocumentProblems item={item} /> : null}
      {item.resolutionNote ? (
        <ResultBanner
          variant="info"
          title={t("fields.resolutionNote")}
          message={item.resolutionNote}
        />
      ) : null}
      <RecordFieldGroups>
        <RecordFieldGroup
          title={t("resolve.documentTitleShort")}
          fields={[
            {
              id: "issueDate",
              label: t("fields.issueDate"),
              value: day(item.issueDate),
            },
            {
              id: "dueDate",
              label: t("fields.dueDate"),
              value: day(item.dueDate),
            },
            {
              id: "sourceChannel",
              label: t("fields.sourceChannel"),
              value: t(item.sourceChannel),
            },
            {
              id: "supplierVatNumber",
              label: t("fields.supplierVatNumber"),
              value: item.supplierVatNumber,
            },
            {
              id: "supplierIban",
              label: t("fields.supplierIban"),
              value: item.supplierIban,
            },
          ]}
        />
        <RecordFieldGroup
          title={t("fields.totalAmount")}
          fields={[
            {
              id: "subtotal",
              label: t("fields.subtotal"),
              value: money(item.subtotal),
            },
            {
              id: "taxAmount",
              label: t("fields.taxAmount"),
              value: money(item.taxAmount),
            },
            {
              id: "totalAmount",
              label: t("fields.totalAmount"),
              value: money(item.totalAmount),
            },
          ]}
        />
      </RecordFieldGroups>
      <DocumentLines item={item} />
      <DocumentOrigin item={item} />
    </RecordSheet>
  );

  if (recordPage) {
    return (
      <RecordFormView
        locale={locale}
        title={item.documentNumber ?? heading}
        buttons={buttons}
        statusbar={statusbar}
      >
        {sheet}
      </RecordFormView>
    );
  }
  return (
    <WidgetShell layout="page" className="mx-auto w-full max-w-5xl gap-3">
      {interactive && canGoBack ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="self-start"
          onClick={() => pop()}
        >
          {t("resolve.back")}
        </Button>
      ) : null}
      <Div className="flex flex-col gap-2 @2xl:flex-row @2xl:items-center">
        {buttons ? (
          <Div className="flex flex-wrap gap-1.5">{buttons}</Div>
        ) : null}
        {statusbar}
      </Div>
      {sheet}
    </WidgetShell>
  );
}
