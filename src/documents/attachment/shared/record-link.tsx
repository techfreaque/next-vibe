"use client";

import { Button } from "next-vibe/ui/components/button";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetResponseOnly,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { AttachmentRecordType } from "../../enum";

export function AttachmentRecordLink({
  recordType,
  recordId,
  label,
}: {
  recordType: string;
  recordId: string;
  label: string;
}): JSX.Element {
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const open =
    interactive && !responseOnly && label
      ? attachmentRecordAction(navigation, recordType, recordId)
      : undefined;

  if (!open) {
    return <Span className="[overflow-wrap:anywhere]">{label}</Span>;
  }
  return (
    <Button
      type="button"
      variant="link"
      className="h-auto min-w-0 max-w-full justify-start whitespace-normal p-0 text-start wrap-anywhere"
      onClick={(event) => {
        event?.stopPropagation();
        open();
      }}
    >
      {label}
    </Button>
  );
}

function attachmentRecordAction(
  navigation: ReturnType<typeof useWidgetNavigation>,
  recordType: string,
  recordId: string,
): (() => void) | undefined {
  switch (recordType) {
    case AttachmentRecordType.BILL:
      return () => {
        void import("@/payment/bill/[billId]/get/definition").then(
          ({ default: bill }) =>
            navigation.push(bill.GET, { urlPathParams: { billId: recordId } }),
        );
      };
    case AttachmentRecordType.INVOICE:
      return () => {
        void import("@/payment/invoice/[invoiceId]/get/definition").then(
          ({ default: invoice }) =>
            navigation.push(invoice.GET, {
              urlPathParams: { invoiceId: recordId },
            }),
        );
      };
    case AttachmentRecordType.CONTACT:
      return () => {
        void import("@/contacts/partner/[partnerId]/get/definition").then(
          ({ default: contact }) =>
            navigation.push(contact.GET, {
              urlPathParams: { partnerId: recordId },
            }),
        );
      };
    case AttachmentRecordType.PRIVATE_COMPANY:
    case AttachmentRecordType.COMPANY:
      return () => {
        void import("@/companies/[companyId]/get/definition").then(
          ({ default: company }) =>
            navigation.push(company.GET, {
              urlPathParams: { companyId: recordId },
            }),
        );
      };
    default:
      return undefined;
  }
}

export function openAttachmentCustomerForm(
  navigation: ReturnType<typeof useWidgetNavigation>,
  companyId: string,
  attachmentId: string,
): void {
  void import("../[attachmentId]/link-customer/definition").then(
    ({ default: link }) =>
      navigation.push(link.POST, {
        urlPathParams: { attachmentId },
        data: { companyId },
        renderInModal: true,
      }),
  );
}
