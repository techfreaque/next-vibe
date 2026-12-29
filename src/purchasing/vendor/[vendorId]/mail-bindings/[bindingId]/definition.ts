/**
 * Vendor mail sender
 * PATCH: change a sender, its account or how intake drafts its bills.
 * DELETE: stop reading this sender for the vendor. Drafted bills stay.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { mailBindingMutationOptions } from "../cache";
import {
  accountOptionalField,
  allowAiReviewField,
  autoDraftField,
  companyContextField,
  costDocumentField,
  isActiveField,
  nativeCurrencyField,
  providerSenderField,
  providerSubjectPrefixField,
  recipientField,
  senderOptionalField,
  VENDOR_MAIL_BINDING_EXAMPLE_IDS,
  vendorIdField,
  vendorMailBindingAllowedRoles,
  vendorMailBindingErrorTypes,
  vendorMailBindingSchema,
} from "../fields";
import { scopedTranslation } from "../i18n";

const EditWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VendorMailBindingEditWidget })),
);
const RemoveWidget = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.VendorMailBindingRemoveWidget,
  })),
);

const bindingIdField = requestUrlPathParamsField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  label: "fields.bindingId.label",
  description: "fields.bindingId.description",
  hidden: true,
  schema: z.uuid(),
  listEndpoint: async (): Promise<CreateApiEndpointAny> =>
    (await import("../definition")).default.GET,
  labelField: "sender",
});

const exampleBinding = {
  id: VENDOR_MAIL_BINDING_EXAMPLE_IDS.binding,
  sender: "billing@supplier.example",
  recipient: null,
  debitAccountId: VENDOR_MAIL_BINDING_EXAMPLE_IDS.account,
  debitAccountName: "Software subscriptions",
  nativeCurrency: null,
  autoDraft: false,
  providerSender: null,
  providerSubjectPrefix: null,
  costDocument: null,
  allowAiReview: false,
  isActive: false,
};

const pathParams = {
  default: {
    vendorId: VENDOR_MAIL_BINDING_EXAMPLE_IDS.vendor,
    bindingId: VENDOR_MAIL_BINDING_EXAMPLE_IDS.binding,
  },
};

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["purchasing", "vendor", "[vendorId]", "mail-bindings", "[bindingId]"],
  aliases: ["purchasing-vendor-mail-binding-update"],
  title: "edit.title",
  titleShort: "edit.titleShort",
  description: "edit.description",
  category: "purchasing",
  subCategory: "Purchasing: Vendors",
  icon: "pencil",
  tags: ["tags.purchasing", "tags.mailBindings"],
  allowedRoles: vendorMailBindingAllowedRoles,
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: mailBindingMutationOptions,
  },
  fields: customWidgetObject({
    render: EditWidget,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      vendorId: vendorIdField,
      companyId: companyContextField,
      bindingId: bindingIdField,
      sender: senderOptionalField,
      debitAccountId: accountOptionalField,
      recipient: recipientField,
      nativeCurrency: nativeCurrencyField,
      costDocument: costDocumentField,
      autoDraft: autoDraftField,
      providerSender: providerSenderField,
      providerSubjectPrefix: providerSubjectPrefixField,
      allowAiReview: allowAiReviewField,
      isActive: isActiveField,
      binding: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.binding.label",
        schema: vendorMailBindingSchema,
      }),
    },
  }),
  errorTypes: vendorMailBindingErrorTypes,
  successTypes: {
    title: "edit.success.title",
    description: "edit.success.description",
  },
  examples: {
    urlPathParams: pathParams,
    requests: { default: { isActive: false } },
    responses: { default: { binding: exampleBinding } },
  },
});

const { DELETE } = createEndpoint({
  scopedTranslation,
  method: Methods.DELETE,
  path: ["purchasing", "vendor", "[vendorId]", "mail-bindings", "[bindingId]"],
  aliases: ["purchasing-vendor-mail-binding-remove"],
  title: "remove.title",
  titleShort: "remove.titleShort",
  description: "remove.description",
  category: "purchasing",
  subCategory: "Purchasing: Vendors",
  icon: "trash",
  tags: ["tags.purchasing", "tags.mailBindings"],
  allowedRoles: vendorMailBindingAllowedRoles,
  ui: { kind: "action", scope: "company" },
  options: { mutationOptions: mailBindingMutationOptions },
  fields: customWidgetObject({
    render: RemoveWidget,
    usage: { request: "urlPathParams", response: true },
    children: {
      vendorId: vendorIdField,
      bindingId: bindingIdField,
      removedId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.bindingId.label",
        schema: z.uuid(),
      }),
    },
  }),
  errorTypes: vendorMailBindingErrorTypes,
  successTypes: {
    title: "remove.success.title",
    description: "remove.success.description",
  },
  examples: {
    urlPathParams: pathParams,
    responses: {
      default: { removedId: VENDOR_MAIL_BINDING_EXAMPLE_IDS.binding },
    },
  },
});

export type VendorMailBindingUpdateRequestOutput =
  typeof PATCH.types.RequestOutput;
export type VendorMailBindingUpdateResponseOutput =
  typeof PATCH.types.ResponseOutput;
export type VendorMailBindingRemoveResponseOutput =
  typeof DELETE.types.ResponseOutput;

const definitions = { PATCH, DELETE } as const;
export default definitions;
