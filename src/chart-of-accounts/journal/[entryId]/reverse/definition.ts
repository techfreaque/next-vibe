/**
 * Chart of Accounts — Journal Reverse Endpoint Definition
 * POST — create a reversal entry mirroring debits/credits
 */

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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../../i18n";
import { accountingDateSchema } from "../../../shared/calendar-date";

const CoaJournalReverseWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CoaJournalReverseWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["chart-of-accounts", "journal", "[entryId]", "reverse"],
  aliases: ["coa-journal-reverse"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,

  title: "journalReverse.title" as const,
  titleShort: "journalReverse.titleShort" as const,
  description: "journalReverse.description" as const,
  icon: "refresh-cw",
  category: "accounting",
  subCategory: "Journal",
  tags: ["tags.journal" as const],

  options: {
    mutationOptions: {
      onSuccess: async ({ logger, pathParams }) => {
        const [{ apiClient }, { default: detail }, { default: list }] =
          await Promise.all([
            import("next-vibe/unified-ui/hooks/store"),
            import("../get/definition"),
            import("../../list/definition"),
          ]);
        await Promise.all([
          apiClient.refetchEndpoint(detail.GET, logger, {
            urlPathParams: { entryId: pathParams.entryId },
          }),
          apiClient.refetchEndpointVariants(list.GET, logger),
        ]);
      },
    },
  },

  fields: customWidgetObject({
    render: CoaJournalReverseWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      entryId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "journalReverse.entryId.label" as const,
        description: "journalReverse.entryId.description" as const,
        placeholder: "journalReverse.entryId.placeholder" as const,
        columns: 12,
        schema: z.string().uuid(),
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/journal/list/definition")).default
            .GET,
        labelField: "entryNumber",
      }),
      reversalDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "journalReverse.reversalDate.label" as const,
        description: "journalReverse.reversalDate.description" as const,
        placeholder: "journalReverse.reversalDate.placeholder" as const,
        columns: 6,
        schema: accountingDateSchema.optional(),
      }),
      reversalEntryId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "journalReverse.response.reversalEntryId" as const,
        schema: z.string(),
      }),
      reversalEntryNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "journalReverse.response.reversalEntryNumber" as const,
        schema: z.string(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title" as const,
      description: "errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title" as const,
      description: "errors.validation.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title" as const,
      description: "errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title" as const,
      description: "errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title" as const,
      description: "errors.unknown.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title" as const,
      description: "errors.conflict.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title" as const,
      description: "errors.network.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title" as const,
      description: "errors.notFound.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title" as const,
      description: "errors.unsavedChanges.description" as const,
    },
  },

  successTypes: {
    title: "journalReverse.success.title" as const,
    description: "journalReverse.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { entryId: "00000000-0000-4000-8000-000000000030" },
    },
    requests: {
      default: {
        reversalDate: new Date("2026-02-01"),
      },
    },
    responses: {
      default: {
        reversalEntryId: "00000000-0000-0000-0000-000000000031",
        reversalEntryNumber: "JE-2026-0002",
      },
    },
  },
});

export type CoaJournalReverseRequestInput = typeof POST.types.RequestInput;
export type CoaJournalReverseRequestOutput = typeof POST.types.RequestOutput &
  typeof POST.types.UrlVariablesOutput;
export type CoaJournalReverseResponseInput = typeof POST.types.ResponseInput;
export type CoaJournalReverseResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
