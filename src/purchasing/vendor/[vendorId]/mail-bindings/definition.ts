/**
 * Vendor mail senders
 * GET: the senders whose invoice mails belong to this vendor.
 * POST: add a sender, the account its bills debit and how intake drafts them.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import bindingActions from "./[bindingId]/definition";
import { mailBindingMutationOptions } from "./cache";
import {
  accountRequiredField,
  allowAiReviewField,
  autoDraftField,
  companyContextField,
  costDocumentField,
  costDocumentOptions,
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
const ListControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VendorMailBindingControls })),
);

const AddWidget = lazyWidget(() =>
  import("./form-page").then((m) => ({
    default: m.VendorMailBindingAddWidget,
  })),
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

const fields = customWidgetObject({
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
    bindings: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.bindingId.label",
            hidden: true,
            schema: vendorMailBindingSchema.shape.id,
          }),
          vendorId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.vendorId.label",
            hidden: true,
            schema: z.uuid(),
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
          sender: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.sender.label",
            schema: vendorMailBindingSchema.shape.sender,
          }),
          recipient: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.recipient.label",
            schema: vendorMailBindingSchema.shape.recipient,
          }),
          debitAccountId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.debitAccountId.label",
            hidden: true,
            schema: vendorMailBindingSchema.shape.debitAccountId,
          }),
          debitAccountName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.account",
            schema: vendorMailBindingSchema.shape.debitAccountName,
          }),
          nativeCurrency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.nativeCurrency.label",
            schema: vendorMailBindingSchema.shape.nativeCurrency,
          }),
          autoDraft: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "widget.mode",
            schema: vendorMailBindingSchema.shape.autoDraft,
          }),
          providerSender: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.providerSender.label",
            schema: vendorMailBindingSchema.shape.providerSender,
          }),
          providerSubjectPrefix: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.providerSubjectPrefix.label",
            schema: vendorMailBindingSchema.shape.providerSubjectPrefix,
          }),
          costDocument: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.costDocument.label",
            options: costDocumentOptions,
            schema: vendorMailBindingSchema.shape.costDocument,
          }),
          allowAiReview: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.allowAiReview.label",
            hidden: true,
            schema: vendorMailBindingSchema.shape.allowAiReview,
          }),
          isActive: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.isActive.label",
            schema: vendorMailBindingSchema.shape.isActive,
          }),
        },
      }),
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
});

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
  ui: {
    kind: "collection",
    scope: "company",
    view: {
      rows: "bindings",
      identity: "id",
      title: "sender",
      columns: [
        "sender",
        "recipient",
        "debitAccountName",
        "autoDraft",
        "isActive",
        "costDocument",
        "nativeCurrency",
        "providerSender",
        "providerSubjectPrefix",
      ],
      presentation: {
        priority: [
          "isActive",
          "autoDraft",
          "debitAccountName",
          "recipient",
          "costDocument",
          "nativeCurrency",
          "providerSender",
          "providerSubjectPrefix",
        ],
      },
      paging: { kind: "complete", max: 5000 },
      create: false,
      empty: { title: "widget.empty" },
      controls: ListControls,
      actions: [
        {
          ...resourceViewRef(fields, "bindings", bindingActions.PATCH, {
            urlPathParams: { vendorId: "vendorId", bindingId: "id" },
            data: {
              companyId: "companyId",
              sender: "sender",
              debitAccountId: "debitAccountId",
              recipient: "recipient",
              nativeCurrency: "nativeCurrency",
              costDocument: "costDocument",
              autoDraft: "autoDraft",
              providerSender: "providerSender",
              providerSubjectPrefix: "providerSubjectPrefix",
              allowAiReview: "allowAiReview",
              isActive: "isActive",
            },
          }),
          placement: "button",
          when: { field: "canWrite", in: [true] },
        },
        {
          ...resourceViewRef(fields, "bindings", bindingActions.DELETE, {
            urlPathParams: { vendorId: "vendorId", bindingId: "id" },
          }),
          when: { field: "canWrite", in: [true] },
        },
      ],
    },
  },
  fields,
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
        bindings: [
          {
            ...exampleBinding,
            vendorId: VENDOR_MAIL_BINDING_EXAMPLE_IDS.vendor,
            companyId: VENDOR_MAIL_BINDING_EXAMPLE_IDS.company,
            canWrite: true,
          },
        ],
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
  options: {
    formOptions: { persistForm: false },
    mutationOptions: mailBindingMutationOptions,
  },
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
