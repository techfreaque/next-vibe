/**
 * Workspace attention: the to-do list above the /tools app launcher.
 * GET: counts of open work (overdue invoices, bills to approve, unbooked bank
 * lines, ...) the viewer can act on, each pointing at the tool that clears it.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingAllowedRoles } from "@/chart-of-accounts/shared/allowed-roles";

import {
  ATTENTION_ITEM_KEYS,
  ATTENTION_TARGET_ALIASES,
  WORKSPACE_ATTENTION_ALIAS,
} from "./constants";
import { scopedTranslation } from "./i18n";

const WorkspaceAttentionWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.WorkspaceAttentionWidget })),
);

const attentionArgLeaf = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.array(z.string()),
]);

/** Request values for the target tool, e.g. a status filter. */
export const attentionArgsSchema = z.record(
  z.string(),
  z.union([attentionArgLeaf, z.record(z.string(), attentionArgLeaf)]),
);

export const attentionItemSchema = z.object({
  key: z.enum(ATTENTION_ITEM_KEYS),
  count: z.number().int().positive(),
  amount: z.number().optional(),
  currency: z.string().optional(),
  /** Earliest due date (ISO date), set for tax filings. */
  dueDate: z.iso.date().optional(),
  alias: z.enum(ATTENTION_TARGET_ALIASES),
  args: attentionArgsSchema.optional(),
});

const workspaceForecastSchema = z.object({
  through: z.iso.date(),
  incoming: z
    .array(z.object({ currency: z.string(), amount: z.number() }))
    .optional(),
  outgoing: z
    .array(z.object({ currency: z.string(), amount: z.number() }))
    .optional(),
  nextTaxDate: z.iso.date().optional(),
});

const workspacePerformanceSchema = z.object({
  currency: z.string(),
  from: z.iso.date(),
  to: z.iso.date(),
  revenue: z.number(),
  expenses: z.number(),
  profit: z.number(),
});

export type AttentionItem = z.infer<typeof attentionItemSchema>;
export type AttentionArgs = z.infer<typeof attentionArgsSchema>;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["companies", "attention"],
  aliases: [WORKSPACE_ATTENTION_ALIAS],
  allowedRoles: accountingAllowedRoles,

  title: "title" as const,
  titleShort: "titleShort" as const,
  description: "description" as const,
  icon: "alert-triangle",
  category: "companies",
  subCategory: "Company Management",
  tags: ["tag" as const],

  fields: customWidgetObject({
    usage: { request: "data", response: true },
    render: WorkspaceAttentionWidget,
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "companyId.label" as const,
        description: "companyId.description" as const,
        schema: z.string().uuid().optional(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),

      selectedCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string().nullable(),
      }),
      selectedCompanyName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string().nullable(),
      }),
      forecast: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "widget.forecast",
        schema: workspaceForecastSchema.optional(),
      }),
      performance: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "widget.performance",
        schema: workspacePerformanceSchema.optional(),
      }),
      setup: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "widget.setup",
        schema: z.array(z.enum(["customer", "invoice", "bank"])).optional(),
      }),
      items: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.items" as const,
        schema: z.array(attentionItemSchema),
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

  options: {
    formOptions: {
      autoSubmit: true,
      debounceMs: 300,
    },
  },

  successTypes: {
    title: "success.title" as const,
    description: "success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: undefined,
      },
    },
    responses: {
      default: {
        selectedCompanyId: "3f0c6a52-6d1e-4b8a-9f2c-1d2e3f4a5b6c",
        selectedCompanyName: "Demo Company",
        items: [
          {
            key: "overdueInvoices",
            count: 3,
            amount: 1250,
            currency: "EUR",
            alias: "payment-invoice-list",
            args: { status: "overdue" },
          },
          {
            key: "draftJournalEntries",
            count: 2,
            alias: "coa-journal-list",
            args: { status: "enums.journalEntryStatus.DRAFT" },
          },
        ],
      },
    },
  },
});

export type WorkspaceAttentionRequestOutput = typeof GET.types.RequestOutput;
export type WorkspaceAttentionResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
