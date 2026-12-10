/**
 * Vendor mail senders
 * GET: the senders whose invoice mails belong to this vendor.
 * POST: add a sender, the account its bills debit and how intake drafts them.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods, WidgetType } from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  accountRequiredField,
  allowAiReviewField,
  autoDraftField,
  companyContextField,
  costDocumentField,
  nativeCurrencyField,
  providerSenderField,
  providerSubjectPrefixField,
  recipientField,
  senderRequiredField,
  VENDOR_MAIL_BINDING_EXAMPLE_IDS,
  vendorIdField,
  vendorMailBindingAllowedRoles,
  vendorMailBindingErrorTypes,
  vendorMailBindingSchema,
} from "./fields";
import { scopedTranslation } from "./i18n";

const ListWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VendorMailBindingsWidget })),
);
const AddWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VendorMailBindingAddWidget })),
);

const exampleBinding = {
  id: VENDOR_MAIL_BINDING_EXAMPLE_IDS.binding,
  sender: "billing@supplier.example",
  recipient: "bills@company.example",
  debitAccountId: VENDOR_MAIL_BINDING_EXAMPLE_IDS.account,
  debitAccountName: "Software subscriptions",
  nativeCurrency: "USD",
  autoDraft: false,
  providerSender: null,
  providerSubjectPrefix: null,
  costDocument: "supplierExpense" as const,
  allowAiReview: false,
  isActive: true,
};

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["purchasing", "vendor", "[vendorId]", "mail-bindings"],
  aliases: ["purchasing-vendor-mail-bindings"],
  title: "list.title",
  titleShort: "list.titleShort",
  description: "list.description",
  category: "purchasing",
  subCategory: "Purchasing: Vendors",
  icon: "mail",
  tags: ["tags.purchasing", "tags.mailBindings"],
  allowedRoles: vendorMailBindingAllowedRoles,
  ui: { kind: "collection", scope: "company" },
  fields: customWidgetObject({
    render: ListWidget,
    usage: { request: "urlPathParams", response: true },
    children: {
      vendorId: vendorIdField,
      selectedVendorId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.vendorId.label",
        hidden: true,
        schema: z.uuid(),
      }),
      vendorName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.vendorName.label",
        schema: z.string(),
      }),
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId.label",
        hidden: true,
        schema: z.uuid(),
      }),
      canWrite: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.canWrite.label",
        hidden: true,
        schema: z.boolean(),
      }),
      bindings: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.bindings.label",
        schema: z.array(vendorMailBindingSchema),
      }),
      accounts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.accounts.label",
        hidden: true,
        schema: z.array(
          z.object({ id: z.uuid(), label: z.string(), prepaid: z.boolean() }),
        ),
      }),
    },
  }),
  errorTypes: vendorMailBindingErrorTypes,
  successTypes: {
    title: "list.success.title",
    description: "list.success.description",
  },
  examples: {
    urlPathParams: {
      default: { vendorId: VENDOR_MAIL_BINDING_EXAMPLE_IDS.vendor },
    },
    responses: {
      default: {
        selectedVendorId: VENDOR_MAIL_BINDING_EXAMPLE_IDS.vendor,
        vendorName: "Acme Cloud",
        companyId: VENDOR_MAIL_BINDING_EXAMPLE_IDS.company,
        canWrite: true,
        bindings: [exampleBinding],
        accounts: [
          {
            id: VENDOR_MAIL_BINDING_EXAMPLE_IDS.account,
            label: "6810 Hosting",
            prepaid: false,
          },
        ],
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["purchasing", "vendor", "[vendorId]", "mail-bindings"],
  aliases: ["purchasing-vendor-mail-binding-add"],
  title: "add.title",
  titleShort: "add.titleShort",
  description: "add.description",
  category: "purchasing",
  subCategory: "Purchasing: Vendors",
  icon: "plus",
  tags: ["tags.purchasing", "tags.mailBindings"],
  allowedRoles: vendorMailBindingAllowedRoles,
  ui: { kind: "action", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: AddWidget,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      vendorId: vendorIdField,
      companyId: companyContextField,
      sender: senderRequiredField,
      debitAccountId: accountRequiredField,
      recipient: recipientField,
      nativeCurrency: nativeCurrencyField,
      costDocument: costDocumentField,
      autoDraft: autoDraftField,
      providerSender: providerSenderField,
      providerSubjectPrefix: providerSubjectPrefixField,
      allowAiReview: allowAiReviewField,
      binding: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.binding.label",
        schema: vendorMailBindingSchema,
      }),
    },
  }),
  errorTypes: vendorMailBindingErrorTypes,
  successTypes: {
    title: "add.success.title",
    description: "add.success.description",
  },
  examples: {
    urlPathParams: {
      default: { vendorId: VENDOR_MAIL_BINDING_EXAMPLE_IDS.vendor },
    },
    requests: {
      default: {
        sender: "billing@supplier.example",
        debitAccountId: VENDOR_MAIL_BINDING_EXAMPLE_IDS.account,
        recipient: "bills@company.example",
        nativeCurrency: "USD",
        costDocument: "supplierExpense",
      },
    },
    responses: { default: { binding: exampleBinding } },
  },
});

export type VendorMailBindingsResponseOutput = typeof GET.types.ResponseOutput;
export type VendorMailBindingAddRequestOutput = typeof POST.types.RequestOutput;
export type VendorMailBindingAddResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { GET, POST } as const;
export default definitions;
