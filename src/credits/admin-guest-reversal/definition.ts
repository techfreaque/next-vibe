import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
  submitButton,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const GuestReversalWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.GuestReversalWidget })),
);

const exampleDebitId = "16ad5cea-44e1-4adf-8858-30169bc44809";
const exampleLeadId = "1330dd8f-ee99-48bb-9448-81d40420ec0e";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["credits", "admin-guest-reversal"],
  aliases: ["reverse-guest-debit"],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "credits",
  subCategory: "Management",
  icon: "coins",
  tags: ["tags.credits", "tags.admin"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF],

  fields: customWidgetObject({
    render: GuestReversalWidget,
    usage: { request: "data", response: true },
    children: {
      debitId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.debitId",
        schema: z.uuid(),
      }),
      spendingLeadId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.spendingLeadId",
        schema: z.uuid(),
      }),
      caseReference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.caseReference",
        schema: z
          .string()
          .trim()
          .min(1)
          .max(80)
          .regex(/^[A-Za-z0-9][A-Za-z0-9._/-]*$/),
      }),
      originalDebitId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.debitId",
        schema: z.uuid(),
      }),
      restored: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "result.restored",
        schema: z.number(),
      }),
      periodId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "result.periodId",
        schema: z.string(),
      }),
      replayed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.boolean(),
      }),
      submit: submitButton(scopedTranslation, {
        label: "submit",
        usage: { request: "data" },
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
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title",
      description: "errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title",
      description: "errors.notFound.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title",
      description: "errors.conflict.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title",
      description: "errors.server.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title",
      description: "errors.network.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title",
      description: "errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title",
      description: "errors.unsavedChanges.description",
    },
  },
  successTypes: { title: "success.title", description: "success.description" },
  examples: {
    requests: {
      default: {
        debitId: exampleDebitId,
        spendingLeadId: exampleLeadId,
        caseReference: "T-100",
      },
    },
    responses: {
      default: {
        originalDebitId: exampleDebitId,
        restored: 8.234567,
        periodId: "2026-12",
        replayed: false,
      },
    },
  },
});

export type GuestReversalRequest = typeof POST.types.RequestOutput;
export type GuestReversalResponse = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
