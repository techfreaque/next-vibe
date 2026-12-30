import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../list/i18n";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["messenger", "inbox", "link-customer"],
  title: "widget.linkCustomer",
  titleShort: "widget.linkCustomer",
  description: "widget.linkNext",
  category: "messenger",
  subCategory: "Inbox",
  icon: "user",
  tags: ["tag"],
  allowedRoles: [UserRole.ADMIN],
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      messageId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "messages.messageId.label",
        schema: z.uuid(),
      }),
      customerId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "widget.linkCustomer",
        schema: z.uuid().nullable(),
        listEndpoint: async () =>
          (await import("@/contacts/partner/list/definition")).default.GET,
        labelField: "name",
      }),
      customer: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.object({ id: z.uuid(), name: z.string() }).nullable(),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title",
      description: "errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title",
      description: "errors.unauthorized.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title",
      description: "errors.server.linkCustomer",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title",
      description: "errors.unknown.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title",
      description: "errors.forbidden.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title",
      description: "errors.network.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title",
      description: "errors.notFound.message",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title",
      description: "errors.conflict.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title",
      description: "errors.unsavedChanges.description",
    },
  },
  successTypes: {
    title: "widget.customerLinked",
    description: "widget.findAgain",
  },
  examples: {
    requests: {
      default: {
        messageId: "00000000-0000-4000-8000-000000000001",
        customerId: "00000000-0000-4000-8000-000000000002",
      },
    },
    responses: {
      default: {
        customer: {
          id: "00000000-0000-4000-8000-000000000002",
          name: "Bookshop",
        },
      },
    },
  },
});

export type LinkCustomerInput = typeof POST.types.RequestOutput;
export type LinkCustomerOutput = typeof POST.types.ResponseOutput;
export default { POST };
