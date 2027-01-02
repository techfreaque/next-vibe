"use client";

import {
  formatCountryDisplayName,
  formatLanguageDisplayName,
} from "next-vibe/core/i18n/core/display-names";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Archive } from "next-vibe/ui/components/icons/Archive";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { FileText } from "next-vibe/ui/components/icons/FileText";
import { Pencil } from "next-vibe/ui/components/icons/Pencil";
import { RotateCcw } from "next-vibe/ui/components/icons/RotateCcw";
import { Target } from "next-vibe/ui/components/icons/Target";
import { UserPlus } from "next-vibe/ui/components/icons/UserPlus";
import { ExternalLink } from "next-vibe/ui/components/link";
import { ListItem } from "next-vibe/ui/components/list-item";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "next-vibe/ui/components/tabs";
import {
  type AdminRecordAction,
  AdminRecordDetail,
  type AdminRecordFact,
} from "next-vibe/unified-ui/_shared/admin-record-detail";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useAddressTab } from "next-vibe/unified-ui/hooks/use-address-state";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import {
  RecordChatter,
  type RecordChatterEvent,
} from "next-vibe/unified-ui/templates/record/chatter";
import { countryLabel } from "next-vibe/unified-ui/widgets/form-fields/_shared/use-input-kind";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, type ReactNode, useMemo } from "react";
import { z } from "zod";

import { CustomFieldEntity } from "@/companies/custom-fields/enum";
import { RecordCustomFieldsPanel } from "@/companies/custom-fields/values/widget";
import { ContactTicketActivity } from "@/contact/tickets/admin/list/widget";
import { supportTicketEvents } from "@/crm/activity/shared/support-ticket-events";
import { scopedTranslation as crmTranslation } from "@/crm/i18n";
import { RecordAttachmentsPanel } from "@/documents/attachment/list/widget";
import { AttachmentRecordType } from "@/documents/enum";
import { documentStatusVariant } from "@/finance/document-status";
import { BillRunLink } from "@/payment/bill/payment-batch/bill-runs";
import { scopedTranslation as paymentTranslation } from "@/payment/i18n";
import { scopedTranslation as invoiceTranslation } from "@/payment/invoice/[invoiceId]/get/i18n";
import { scopedTranslation as salesTranslation } from "@/sales/i18n";

import {
  PartnerAddressType,
  PartnerKind,
  PartnerSalutation,
} from "../../../enum";
import { invoiceAddressOf } from "../../shared/addresses";
import { formatPartnerCurrencyAmounts } from "../../shared/balance";
import archiveDefinition from "../archive/definition";
import type definition from "./definition";

function EmptyLine({ text }: { text: string }): JSX.Element {
  return <Span className="text-sm text-muted-foreground">{text}</Span>;
}

export function PartnerGetWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const result = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const [tab, openTab] = useAddressTab(
    ["overview", "orders", "invoices", "bills", "mail", "tickets"],
    "overview",
  );
  const { t: crmT } = crmTranslation.scopedT(locale);
  const { t: salesT } = salesTranslation.scopedT(locale);
  const { t: paymentT } = paymentTranslation.scopedT(locale);
  const { t: invoiceT } = invoiceTranslation.scopedT(locale);
  const response = useWidgetResponse();
  const read = useWidgetEndpointMutations()?.read;
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const form = useWidgetForm<typeof definition.GET>();
  const requestedId = form?.watch("partnerId");
  const partnerId = result?.id ?? "";
  const supportTickets = result?.supportTickets ?? [];

  const archiveOptions = useMemo(
    () => ({ create: { urlPathParams: { partnerId } } }),
    [partnerId],
  );
  const archive = useEndpoint(
    archiveDefinition,
    archiveOptions,
    logger,
    user,
  ).create;
  const archiveFailed = archive?.response?.success === false;
  const isActive = archive?.response?.success
    ? archive.response.data.partner.isActive
    : result?.isActive === true;

  const back = (): void => {
    if (navigation.canGoBack) {
      navigation.pop();
      return;
    }
    void import("../../list/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: { companyId: result?.companyId },
      }),
    );
  };
  const backButton = interactive && (
    <Button
      type="button"
      size="sm"
      variant="ghost"
      className="-ml-2 gap-1.5 self-start"
      onClick={back}
    >
      <ChevronLeft className="size-4" aria-hidden="true" />
      {t("widget.allContacts")}
    </Button>
  );

  const edit = (): void => {
    if (!result) {
      return;
    }
    void import("../update/definition").then((mod) =>
      navigation.push(mod.default.PATCH, {
        urlPathParams: { partnerId: result.id },
      }),
    );
  };
  /** The edit form, already open at the invoice address. */
  const editInvoiceAddress = (): void => {
    if (!result) {
      return;
    }
    void import("../update/definition").then((mod) =>
      navigation.push(mod.default.PATCH, {
        urlPathParams: { partnerId: result.id },
        data: { openSection: "invoice" },
      }),
    );
  };
  const isPerson = result?.kind === PartnerKind.PERSON;
  const addChild = (): void => {
    if (!result) {
      return;
    }
    void import("../../create/definition").then((mod) =>
      navigation.push(mod.default.POST, {
        data: {
          companyId: result.companyId,
          parentId: result.id,
          // A private person has no staff: what is added is an address.
          ...(isPerson
            ? { name: result.name, addressType: PartnerAddressType.DELIVERY }
            : {}),
        },
        onSuccessCallback: () => void read?.refetch(),
      }),
    );
  };
  const openChild = (childId: string): void => {
    void import("./definition").then((mod) =>
      navigation.push(mod.default.GET, {
        urlPathParams: { partnerId: childId },
      }),
    );
  };
  const toggleArchive = (): void => {
    if (!archive || !result) {
      return;
    }
    void (async (): Promise<void> => {
      archive.setValue("restore", !isActive);
      if (await archive.submitForm()) {
        await read?.refetch();
      }
    })();
  };
  const openInvoices = (): void => {
    if (!result) {
      return;
    }
    void import("@/payment/invoice/list/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: { companyId: result.companyId, partnerId: result.id },
      }),
    );
  };
  const openSupplierSettings = (): void => {
    const vendorId = result?.vendorId;
    if (!vendorId) {
      return;
    }
    void import("@/purchasing/vendor/[vendorId]/get/definition").then((mod) =>
      navigation.push(mod.default.GET, { urlPathParams: { vendorId } }),
    );
  };
  const openDeals = (): void => {
    if (!result) {
      return;
    }
    void import("@/crm/opportunity/list/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: { companyId: result.companyId, search: result.name },
      }),
    );
  };

  const openDeal = (opportunityId: string): void => {
    void import("@/crm/opportunity/[opportunityId]/get/definition").then(
      (mod) =>
        navigation.push(mod.default.GET, { urlPathParams: { opportunityId } }),
    );
  };

  const openQuotes = (): void => {
    if (!result) {
      return;
    }
    void import("@/payment/estimate/list/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: { companyId: result.companyId, partnerId: result.id },
      }),
    );
  };

  const openBills = (): void => {
    if (!result) {
      return;
    }
    void import("@/payment/bill/list/definition").then((mod) =>
      navigation.push(mod.default.GET, {
        data: { companyId: result.companyId, search: result.name },
      }),
    );
  };
  const newOpportunity = (): void => {
    if (!result) {
      return;
    }
    void import("@/crm/opportunity/create/definition").then((mod) =>
      navigation.push(mod.default.POST, {
        data: { companyId: result.companyId, partnerId: result.id },
      }),
    );
  };

  const newInvoice = (): void => {
    if (!result) {
      return;
    }
    void import("@/payment/invoice/create/definition").then((mod) =>
      navigation.push(mod.default.POST, {
        data: { companyId: result.companyId, partnerId: result.id },
      }),
    );
  };
  const newQuote = (): void => {
    if (!result) {
      return;
    }
    void import("@/payment/estimate/create/definition").then((mod) =>
      navigation.push(mod.default.POST, {
        data: { companyId: result.companyId, partnerId: result.id },
      }),
    );
  };
  const newOrder = (): void => {
    if (!result) {
      return;
    }
    void import("@/sales/order/create/definition").then((mod) =>
      navigation.push(mod.default.POST, {
        data: { companyId: result.companyId, partnerId: result.id },
      }),
    );
  };
  const newBill = (): void => {
    const vendorId = result?.vendorId;
    if (!result || !vendorId) {
      return;
    }
    void import("@/payment/bill/create/definition").then((mod) =>
      navigation.push(mod.default.POST, {
        data: { companyId: result.companyId, vendorId },
      }),
    );
  };

  const openOrders = (): void => {
    if (!result) {
      return;
    }
    void import("@/sales/order/list/definition").then(
      ({ default: orders }): void =>
        navigation.push(orders.GET, {
          data: { companyId: result.companyId, partnerId: result.id },
        }),
    );
  };
  const openOrder = (orderId: string): void => {
    void import("@/sales/order/[orderId]/get/definition").then(
      ({ default: order }): void =>
        navigation.push(order.GET, { urlPathParams: { orderId } }),
    );
  };
  const openInvoice = (invoiceId: string): void => {
    void import("@/payment/invoice/[invoiceId]/get/definition").then(
      ({ default: invoice }): void =>
        navigation.push(invoice.GET, { urlPathParams: { invoiceId } }),
    );
  };
  const openBill = (billId: string): void => {
    void import("@/payment/bill/[billId]/get/definition").then(
      ({ default: bill }): void =>
        navigation.push(bill.GET, { urlPathParams: { billId } }),
    );
  };
  const openRequest = (opportunityId: string): void => {
    void import("@/crm/opportunity/[opportunityId]/get/definition").then(
      ({ default: request }): void =>
        navigation.push(request.GET, { urlPathParams: { opportunityId } }),
    );
  };
  const workspace = result?.workspace;
  const toBillOrderIds = workspace?.toBillOrderIds ?? [];
  const nextInvoice = workspace?.invoices.find(
    (invoice): boolean => invoice.overdue,
  );
  const number = new Intl.NumberFormat(stableIntlLocale(locale));
  const orderRows = workspace?.orders.map((order): JSX.Element => (
    <ListItem
      key={order.id}
      title={`${salesT("orderGet.titleShort")} · ${formatDocDate(order.createdAt, locale)}`}
      subtitle={salesT(order.status)}
      meta={formatMoney(order.amount, order.currency, locale)}
      onClick={interactive ? () => openOrder(order.id) : undefined}
    />
  ));
  const invoiceRows = workspace?.invoices.map((invoice): JSX.Element => (
    <ListItem
      key={invoice.id}
      title={invoice.number}
      subtitle={
        invoice.dueDate
          ? `${invoiceT("widget.due")}: ${formatDocDate(invoice.dueDate, locale)}`
          : formatDocDate(invoice.createdAt, locale)
      }
      badges={
        invoice.overdue ? (
          <StatusPill status={invoiceT("widget.overdue")} variant="danger" />
        ) : undefined
      }
      meta={formatMoney(
        invoice.openAmount > 0 ? invoice.openAmount : invoice.amount,
        invoice.currency,
        locale,
      )}
      onClick={interactive ? () => openInvoice(invoice.id) : undefined}
    />
  ));
  const billRows = workspace?.bills.map((bill): JSX.Element => (
    <ListItem
      key={bill.id}
      title={bill.number ?? formatDocDate(bill.billDate, locale)}
      subtitle={
        bill.dueDate
          ? `${invoiceT("widget.due")}: ${formatDocDate(bill.dueDate, locale)}`
          : formatDocDate(bill.billDate, locale)
      }
      badges={
        <>
          <StatusPill
            status={
              bill.overdue ? invoiceT("widget.overdue") : paymentT(bill.status)
            }
            variant={documentStatusVariant(bill.status, {
              overdue: bill.overdue,
            })}
          />
          {bill.paymentRun ? <BillRunLink run={bill.paymentRun} /> : null}
        </>
      }
      meta={formatMoney(
        bill.openAmount > 0 ? bill.openAmount : bill.amount,
        bill.currency,
        locale,
      )}
      onClick={interactive ? () => openBill(bill.id) : undefined}
    />
  ));
  const mailRows = workspace?.mail.map((entry): JSX.Element => (
    <ListItem
      key={entry.id}
      title={entry.subject}
      subtitle={formatDocDate(entry.sentAt, locale)}
      badges={
        <StatusPill
          status={t(entry.sent ? "widget.mailSent" : "widget.mailFailed")}
          variant={entry.sent ? "success" : "danger"}
        />
      }
      onClick={interactive ? () => openInvoice(entry.invoiceId) : undefined}
    />
  ));

  const address = result
    ? [
        result.addressLine1,
        result.addressLine2,
        [result.postalCode, result.city, result.region]
          .filter(Boolean)
          .join(" "),
        formatCountryDisplayName(result.country, locale),
      ]
        .filter(Boolean)
        .join(", ")
    : "";
  const invoiceAddress =
    result && !result.parentId ? invoiceAddressOf(result.children) : undefined;
  const invoiceAddressText = invoiceAddress
    ? [
        invoiceAddress.addressLine1,
        invoiceAddress.addressLine2,
        [invoiceAddress.postalCode, invoiceAddress.city]
          .filter(Boolean)
          .join(" "),
        formatCountryDisplayName(invoiceAddress.country, locale),
      ]
        .filter(Boolean)
        .join(", ")
    : "";
  // A country alone is no address: the invoice address says where they are.
  const ownAddress =
    invoiceAddressText && !result?.addressLine1 && !result?.city ? "" : address;
  const reachAddress = ownAddress || invoiceAddressText;
  const terms = (days: number | null): string | undefined =>
    days === null
      ? undefined
      : days === 0
        ? t("widget.dueOnReceipt")
        : t("widget.netDays", {
            days: days.toLocaleString(stableIntlLocale(locale)),
          });

  const reachable = (href: string, text: string): ReactNode =>
    interactive ? (
      <ExternalLink
        href={href}
        className="inline-flex min-h-11 items-center text-primary underline-offset-4 hover:underline @4xl:min-h-0"
      >
        {text}
      </ExternalLink>
    ) : (
      text
    );
  const phoneLink = result?.phone
    ? reachable(`tel:${result.phone.replace(/[^+\d]/g, "")}`, result.phone)
    : undefined;
  const mailLink = result?.email
    ? reachable(`mailto:${result.email}`, result.email)
    : undefined;

  const facts: AdminRecordFact[] = result
    ? [
        {
          key: "parent",
          label: t("fields.parentId.label"),
          value: result.parentName ?? undefined,
        },
        {
          key: "type",
          label: t("fields.addressType.label"),
          value: result.parentId ? t(result.addressType) : undefined,
        },
        {
          key: "salutation",
          label: t("fields.salutation.label"),
          value:
            result.salutation && result.salutation !== PartnerSalutation.NONE
              ? t(result.salutation)
              : undefined,
        },
        {
          key: "jobTitle",
          label: t("fields.jobTitle.label"),
          value: result.jobTitle ?? undefined,
        },
        {
          key: "email",
          label: t("fields.email.label"),
          value: mailLink,
        },
        {
          key: "phone",
          label: t("fields.phone.label"),
          value: phoneLink,
        },
        {
          key: "address",
          label: t(
            !result.parentId
              ? "widget.mainAddress"
              : result.addressType === PartnerAddressType.INVOICE
                ? PartnerAddressType.INVOICE
                : "widget.address",
          ),
          value: ownAddress || undefined,
          className: "@sm:col-span-2",
        },
        {
          key: "invoiceAddress",
          label: t(PartnerAddressType.INVOICE),
          value:
            [
              invoiceAddress?.name === result.name
                ? null
                : invoiceAddress?.name,
              invoiceAddressText,
              invoiceAddress?.email,
            ]
              .filter(Boolean)
              .join(", ") || undefined,
          className: "@sm:col-span-2",
        },
        {
          key: "vat",
          label: countryLabel(
            "vatId",
            result.country,
            t("fields.vatNumber.label"),
            locale,
          ),
          value: result.vatNumber ?? undefined,
        },
        {
          key: "tax",
          label: t("fields.taxId.label"),
          value: result.taxId ?? undefined,
        },
        {
          key: "register",
          label: t("fields.registrationNumber.label"),
          value: result.registrationNumber ?? undefined,
        },
        {
          key: "eInvoiceReference",
          label: t("fields.eInvoiceReference.label"),
          value: result.eInvoiceReference ?? undefined,
        },
        {
          key: "customerTerms",
          label: t("fields.customerPaymentTermsDays.label"),
          value: terms(result.customerPaymentTermsDays),
        },
        {
          key: "vendorTerms",
          label: t("fields.vendorPaymentTermsDays.label"),
          value: terms(result.vendorPaymentTermsDays),
        },
        {
          key: "pricelist",
          label: t("fields.pricelistId.label"),
          value: result.pricelistName ?? undefined,
        },
        {
          key: "customerPaymentTerms",
          label: t("fields.customerPaymentTermsId.label"),
          value: result.customerPaymentTermsName ?? undefined,
        },
        {
          key: "vendorPaymentTerms",
          label: t("fields.vendorPaymentTermsId.label"),
          value: result.vendorPaymentTermsName ?? undefined,
        },
        {
          key: "currency",
          label: t("fields.defaultCurrency.label"),
          value: result.defaultCurrency ?? undefined,
        },
        {
          key: "iban",
          label: t("fields.iban.label"),
          value: result.iban
            ? [result.iban, result.bic].filter(Boolean).join(" · ")
            : undefined,
        },
        {
          key: "website",
          label: t("fields.website.label"),
          value: result.website ?? undefined,
        },
        {
          key: "language",
          label: t("fields.language.label"),
          value: result.language
            ? formatLanguageDisplayName(result.language, locale)
            : undefined,
        },
        {
          key: "tags",
          label: t("fields.tags.label"),
          value: result.tags.length > 0 ? result.tags.join(", ") : undefined,
        },
        {
          key: "notes",
          label: t("fields.notes.label"),
          value: result.notes ?? undefined,
          className: "@sm:col-span-2 @lg:col-span-3",
        },
      ].filter((fact) => fact.value !== undefined && fact.value !== "")
    : [];

  if (
    !result &&
    response?.success !== false &&
    !z.uuid().safeParse(requestedId).success
  ) {
    return (
      <AdminRecordDetail title={t("get.titleShort")} backButton={backButton}>
        <EntityPickerFieldWidget
          fieldName="partnerId"
          field={field.children.partnerId}
        />
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "widget.select" }}
        />
      </AdminRecordDetail>
    );
  }

  const roles = result
    ? [
        result.isCustomer ? t("widget.customerBadge") : null,
        result.isVendor ? t("widget.vendorBadge") : null,
      ]
        .filter(Boolean)
        .join(" · ")
    : "";
  const canEdit = interactive && result?.canEdit === true;
  const sells =
    canEdit &&
    isActive &&
    !result.parentId &&
    (result.isCustomer || !result.isVendor);
  const addressActions: AdminRecordAction[] =
    canEdit && isActive && !result.parentId
      ? [
          ...(result.isCustomer || invoiceAddress
            ? [
                {
                  key: "invoiceAddress",
                  label: t(
                    invoiceAddress
                      ? "widget.changeInvoiceAddress"
                      : "widget.addAddress",
                  ),
                  icon: <FileText className="size-4" aria-hidden="true" />,
                  onClick: editInvoiceAddress,
                },
              ]
            : []),
          {
            key: "child",
            label: t(
              isPerson ? "widget.addDeliveryAddress" : "widget.addPerson",
            ),
            icon: <UserPlus className="size-4" aria-hidden="true" />,
            onClick: addChild,
          },
        ]
      : [];
  const contactActions: AdminRecordAction[] = [
    ...(sells
      ? [
          {
            key: "opportunity",
            label: crmT("opportunityCreate.title"),
            icon: <Target className="size-4" aria-hidden="true" />,
            onClick: newOpportunity,
          },
          {
            key: "invoice",
            label: t("widget.newInvoice"),
            icon: <FileText className="size-4" aria-hidden="true" />,
            onClick: newInvoice,
          },
        ]
      : []),
    ...addressActions,
  ];
  const documents = result
    ? [
        {
          key: "deals",
          label: t("response.dealCount"),
          count: result.dealCount,
          shown: result.isCustomer || !result.isVendor || result.dealCount > 0,
          open: openDeals,
          add: undefined,
        },
        {
          key: "quotes",
          label: t("widget.quotes"),
          count: result.quoteCount,
          shown: result.isCustomer || !result.isVendor || result.quoteCount > 0,
          open: openQuotes,
          add: sells
            ? { label: t("widget.newQuote"), run: newQuote }
            : undefined,
        },
        {
          key: "orders",
          label: t("widget.orders"),
          count: workspace?.orderCount ?? 0,
          shown:
            workspace !== undefined &&
            workspace !== null &&
            (result.isCustomer || !result.isVendor || workspace.orderCount > 0),
          open: openOrders,
          add: sells
            ? { label: t("widget.newOrder"), run: newOrder }
            : undefined,
        },
        {
          key: "invoices",
          label: t("widget.invoices"),
          count: result.invoiceCount,
          shown:
            result.isCustomer || !result.isVendor || result.invoiceCount > 0,
          open: openInvoices,
          add: sells
            ? { label: t("widget.newInvoice"), run: newInvoice }
            : undefined,
        },
        {
          key: "bills",
          label: t("widget.bills"),
          count: result.billCount,
          shown: result.isVendor || result.billCount > 0,
          open: openBills,
          add:
            canEdit && result.vendorId
              ? { label: t("widget.newBill"), run: newBill }
              : undefined,
        },
      ].filter((row) => row.shown)
    : [];
  const shownDocuments = new Set(documents.map(({ key }) => key));
  const hasHistory =
    (workspace?.orderCount ?? 0) > 0 || (result?.invoiceCount ?? 0) > 0;

  const editAction: AdminRecordAction | undefined = canEdit
    ? {
        key: "edit",
        label: t("widget.edit"),
        icon: <Pencil className="size-4" aria-hidden="true" />,
        onClick: edit,
      }
    : undefined;
  const runningDeal = workspace?.requests[0];
  const saleStep =
    !sells || nextInvoice
      ? undefined
      : !hasHistory && result.quoteCount === 0
        ? {
            key: "quote",
            label: t("widget.newQuote"),
            detail: t("widget.nextFirstQuote"),
            onClick: newQuote,
          }
        : runningDeal
          ? {
              key: "deal",
              label: t("widget.openDeal"),
              detail: t("widget.nextDeal", { title: runningDeal.title }),
              onClick: (): void => openDeal(runningDeal.id),
            }
          : undefined;

  return (
    <AdminRecordDetail
      title={result?.name ?? t("get.titleShort")}
      subtitle={
        result
          ? [roles, result.companyName].filter(Boolean).join(" · ") || undefined
          : undefined
      }
      status={
        result
          ? {
              status: isActive ? "active" : "inactive",
              label: isActive
                ? t("widget.activeBadge")
                : t("widget.archivedBadge"),
              variant: isActive ? "success" : "muted",
            }
          : undefined
      }
      backButton={backButton}
      primaryAction={
        !saleStep && !nextInvoice && sells && !hasHistory
          ? { key: "quote", label: t("widget.newQuote"), onClick: newQuote }
          : undefined
      }
      summary={
        workspace && (hasHistory || result.isVendor)
          ? [
              ...(result.isVendor
                ? [
                    {
                      key: "owed",
                      label: t("widget.payable"),
                      value:
                        formatPartnerCurrencyAmounts(
                          workspace.owedByCurrency ?? [],
                          locale,
                        ) || t("widget.noPayable"),
                      ...(interactive && result.billCount > 0
                        ? {
                            action: {
                              label: t("widget.bills"),
                              onClick: openBills,
                            },
                          }
                        : {}),
                    },
                  ]
                : []),
              ...(hasHistory
                ? [
                    {
                      key: "balance",
                      label: t("widget.openBalance"),
                      value:
                        formatPartnerCurrencyAmounts(
                          workspace.openByCurrency,
                          locale,
                        ) || t("widget.noOpenBalance"),
                    },
                  ]
                : []),
              ...(hasHistory && workspace.toBillByCurrency
                ? [
                    {
                      key: "toBill",
                      label: t("widget.toBill"),
                      value:
                        formatPartnerCurrencyAmounts(
                          workspace.toBillByCurrency,
                          locale,
                        ) || t("widget.noToBill"),
                      ...(interactive && toBillOrderIds.length > 0
                        ? {
                            action:
                              toBillOrderIds.length === 1
                                ? {
                                    label: t("widget.openOrder"),
                                    onClick: () => openOrder(toBillOrderIds[0]),
                                  }
                                : {
                                    label: t("widget.orders"),
                                    onClick: openOrders,
                                  },
                          }
                        : {}),
                    },
                  ]
                : []),
            ]
          : undefined
      }
      nextAction={
        saleStep ??
        (interactive && nextInvoice
          ? {
              key: "overdue",
              label: t("widget.reviewInvoice"),
              detail: invoiceT("widget.recordDue", {
                amount: formatMoney(
                  nextInvoice.openAmount,
                  nextInvoice.currency,
                  locale,
                ),
              }),
              onClick: () => openInvoice(nextInvoice.id),
            }
          : undefined)
      }
      timeline={
        workspace ? (
          <RecordChatter
            locale={locale}
            events={[
              {
                id: "created",
                label: t("widget.historyCreated"),
                date: new Date(result.createdAt),
              },
              // Creating writes both dates, a moment apart.
              ...(new Date(result.updatedAt).getTime() -
                new Date(result.createdAt).getTime() >
              1000
                ? [
                    {
                      id: "changed",
                      label: t("widget.historyChanged"),
                      date: new Date(result.updatedAt),
                    },
                  ]
                : []),
              ...workspace.orders.map((order): RecordChatterEvent => ({
                id: order.id,
                label: salesT("orderGet.titleShort"),
                date: new Date(order.createdAt),
                detail: salesT(order.status),
              })),
              ...workspace.invoices.map((invoice): RecordChatterEvent => ({
                id: invoice.id,
                label: invoice.number,
                date: new Date(invoice.createdAt),
              })),
              ...workspace.mail.map((entry): RecordChatterEvent => ({
                id: entry.id,
                label: entry.subject,
                date: new Date(entry.sentAt),
              })),
              ...supportTicketEvents(supportTickets, locale),
            ]}
          />
        ) : undefined
      }
      secondaryActions={editAction ? [editAction] : undefined}
      moreActions={[
        ...contactActions,
        ...(interactive && result?.canEdit && archive
          ? [
              isActive
                ? {
                    key: "archive",
                    label: t("widget.archive"),
                    icon: <Archive className="size-4" aria-hidden="true" />,
                    destructive: true,
                    disabled: archive.isSubmitting,
                    onClick: toggleArchive,
                    confirm: {
                      title: t("widget.archiveTitle", { name: result.name }),
                      message: t("widget.archiveMessage"),
                      confirmLabel: t("widget.archive"),
                    },
                  }
                : {
                    key: "restore",
                    label: t("widget.restore"),
                    icon: <RotateCcw className="size-4" aria-hidden="true" />,
                    disabled: archive.isSubmitting,
                    onClick: toggleArchive,
                  },
            ]
          : []),
      ]}
      feedback={
        archiveFailed ? (
          <ResultBanner
            variant="danger"
            title={t("widget.archiveFailed")}
            message={archive?.response?.message}
          />
        ) : undefined
      }
      facts={facts}
      technicalDetails={
        result
          ? [{ key: "id", label: t("response.id"), value: result.id }]
          : undefined
      }
      state={
        result
          ? { kind: "ready" }
          : response?.success === false
            ? {
                kind: "error",
                title: t("widget.loadFailed"),
                message: response.message,
                action:
                  read && interactive
                    ? {
                        label: t("widget.retry"),
                        onClick: () => void read.refetch(),
                      }
                    : undefined,
                secondaryAction: interactive
                  ? { label: t("widget.allContacts"), onClick: back }
                  : undefined,
              }
            : { kind: "loading", label: t("widget.loadingOne") }
      }
    >
      {result ? (
        <Div className="flex flex-col gap-4">
          {interactive && (phoneLink || mailLink || reachAddress) ? (
            // In one column the details come last; how to reach somebody does not.
            <Div className="flex min-w-0 flex-col rounded-xl border bg-card px-4 py-2 text-sm [overflow-wrap:anywhere] @4xl:hidden">
              {phoneLink}
              {mailLink}
              {reachAddress ? (
                <Span className="py-2">{reachAddress}</Span>
              ) : null}
            </Div>
          ) : null}
          {workspace && (
            <Tabs value={tab} onValueChange={openTab} className="min-w-0">
              <TabsList className="h-auto w-full flex-wrap justify-start @xl:w-fit">
                <TabsTrigger value="overview">
                  {t("widget.relationship")}
                </TabsTrigger>
                {shownDocuments.has("orders") ? (
                  <TabsTrigger value="orders">{t("widget.orders")}</TabsTrigger>
                ) : null}
                {shownDocuments.has("invoices") ? (
                  <TabsTrigger value="invoices">
                    {t("widget.invoices")}
                  </TabsTrigger>
                ) : null}
                {shownDocuments.has("bills") ? (
                  <TabsTrigger value="bills">{t("widget.bills")}</TabsTrigger>
                ) : null}
                <TabsTrigger value="mail">
                  {t("widget.documentMail")}
                </TabsTrigger>
                <TabsTrigger value="tickets">{t("widget.tickets")}</TabsTrigger>
              </TabsList>
              <TabsContent value="overview">
                <SectionGroup title={t("widget.relationship")}>
                  <Div className="divide-y">
                    {invoiceRows}
                    {billRows?.slice(0, 5)}
                    {orderRows}
                    {workspace.requests.map((request) => (
                      <ListItem
                        key={request.id}
                        title={request.title}
                        subtitle={request.stage}
                        onClick={
                          interactive
                            ? () => openRequest(request.id)
                            : undefined
                        }
                      />
                    ))}
                    {workspace.orders.length === 0 &&
                      workspace.invoices.length === 0 &&
                      workspace.bills.length === 0 &&
                      workspace.requests.length === 0 && (
                        <EmptyLine
                          text={t(
                            result.isVendor && !result.isCustomer
                              ? "widget.supplierRelationship"
                              : "widget.noRelationship",
                          )}
                        />
                      )}
                  </Div>
                </SectionGroup>
              </TabsContent>
              <TabsContent value="orders">
                <SectionGroup title={t("widget.orders")}>
                  {orderRows?.length ? (
                    <Div className="divide-y">{orderRows}</Div>
                  ) : (
                    <EmptyLine text={t("widget.noOrders")} />
                  )}
                  {interactive && (
                    <Button
                      variant="outline"
                      className="mt-3 self-start"
                      onClick={openOrders}
                    >
                      {t("widget.allOrders")}
                    </Button>
                  )}
                </SectionGroup>
              </TabsContent>
              <TabsContent value="invoices">
                <SectionGroup title={t("widget.invoices")}>
                  {invoiceRows?.length ? (
                    <Div className="divide-y">{invoiceRows}</Div>
                  ) : (
                    <EmptyLine text={t("widget.noInvoices")} />
                  )}
                  {interactive && (
                    <Button
                      variant="outline"
                      className="mt-3 self-start"
                      onClick={openInvoices}
                    >
                      {t("widget.allInvoices")}
                    </Button>
                  )}
                </SectionGroup>
              </TabsContent>
              <TabsContent value="bills">
                <SectionGroup title={t("widget.bills")}>
                  {billRows?.length ? (
                    <Div className="divide-y">{billRows}</Div>
                  ) : (
                    <EmptyLine text={t("widget.noBills")} />
                  )}
                  {interactive && (
                    <Button
                      variant="outline"
                      className="mt-3 self-start"
                      onClick={openBills}
                    >
                      {t("widget.allBills")}
                    </Button>
                  )}
                </SectionGroup>
              </TabsContent>
              <TabsContent value="mail">
                <SectionGroup title={t("widget.documentMail")}>
                  {mailRows?.length ? (
                    <Div className="divide-y">{mailRows}</Div>
                  ) : (
                    <EmptyLine text={t("widget.noDocumentMail")} />
                  )}
                  {interactive && result.email && (
                    <ExternalLink href={`mailto:${result.email}`}>
                      {t("widget.writeMail")}
                    </ExternalLink>
                  )}
                </SectionGroup>
              </TabsContent>
              <TabsContent value="tickets">
                {interactive && (
                  <ContactTicketActivity
                    key={result.id}
                    partnerId={result.id}
                  />
                )}
                {supportTickets.length > 0 && (
                  <RecordChatter
                    locale={locale}
                    events={supportTicketEvents(supportTickets, locale)}
                  />
                )}
              </TabsContent>
            </Tabs>
          )}
          <SectionGroup title={t("widget.documentsTitle")}>
            <Div className="divide-y">
              {documents.map((row) => (
                <Div
                  key={row.key}
                  className="flex min-w-0 flex-wrap items-center gap-2 py-2 first:pt-0 last:pb-0"
                >
                  {interactive ? (
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      className="px-0"
                      onClick={row.open}
                    >
                      {row.label}
                    </Button>
                  ) : (
                    <Span className="text-sm">{row.label}</Span>
                  )}
                  <Span className="flex-1 text-sm tabular-nums text-muted-foreground">
                    {number.format(row.count)}
                  </Span>
                  {row.add && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={row.add.run}
                    >
                      {row.add.label}
                    </Button>
                  )}
                </Div>
              ))}
              {interactive && result.vendorId ? (
                <Div className="pt-2">
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="px-0"
                    onClick={openSupplierSettings}
                  >
                    {t("widget.supplierSettings")}
                  </Button>
                </Div>
              ) : null}
            </Div>
          </SectionGroup>
          {result.parentId ? null : (
            <SectionGroup title={t("widget.childrenTitle")}>
              {result.children.length === 0 ? (
                <EmptyLine text={t("widget.noChildren")} />
              ) : (
                <Div className="flex flex-col divide-y">
                  {result.children.map((child) => (
                    <ListItem
                      key={child.id}
                      title={child.name}
                      subtitle={
                        [
                          child.jobTitle,
                          child.email,
                          child.phone,
                          [child.addressLine1, child.postalCode, child.city]
                            .filter(Boolean)
                            .join(" "),
                        ]
                          .filter(Boolean)
                          .join(" · ") || undefined
                      }
                      badges={
                        <StatusPill
                          status={child.isActive ? "active" : "inactive"}
                          variant={child.isActive ? "info" : "muted"}
                          label={
                            child.isActive
                              ? t(child.addressType)
                              : t("widget.archivedBadge")
                          }
                        />
                      }
                      onClick={
                        interactive ? () => openChild(child.id) : undefined
                      }
                    />
                  ))}
                </Div>
              )}
              {addressActions.length > 0 && (
                <Div className="flex flex-wrap gap-2 pt-3">
                  {addressActions.map(({ key, label, onClick }) => (
                    <Button
                      key={key}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={onClick}
                    >
                      {label}
                    </Button>
                  ))}
                </Div>
              )}
            </SectionGroup>
          )}
        </Div>
      ) : null}
      {!workspace && supportTickets.length > 0 && (
        <RecordChatter
          locale={locale}
          events={supportTicketEvents(supportTickets, locale)}
        />
      )}
      {!workspace && interactive && result && (
        <ContactTicketActivity key={result.id} partnerId={result.id} />
      )}
      {interactive && result ? (
        <RecordCustomFieldsPanel
          companyId={result.companyId}
          entity={CustomFieldEntity.CONTACT_PARTNER}
          recordId={result.id}
        />
      ) : null}
      {interactive && result ? (
        <Div className="min-w-0 rounded-xl border bg-card">
          <RecordAttachmentsPanel
            companyId={result.companyId}
            recordType={AttachmentRecordType.CONTACT}
            recordId={result.id}
          />
        </Div>
      ) : null}
    </AdminRecordDetail>
  );
}
