/**
 * Record an expense: what for, how much, from where. The two sides of the
 * booking come by themselves. With `correctsEntryId` the wrong entry is
 * reversed and replaced in one step.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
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

import {
  ATTACHMENT_ACCEPT,
  MAX_ATTACHMENT_BASE64_LENGTH,
  MAX_ATTACHMENT_BYTES,
  MAX_FILENAME_LENGTH,
} from "@/documents/attachment/shared/limits";

import { accountingDateSchema } from "../../shared/calendar-date";
import { journalCompanyActors } from "../templates/access";
import { EXPENSE_RECORD_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const accountList = async (): Promise<CreateApiEndpointAny> =>
  (await import("../../account/list/definition")).default.GET;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["chart-of-accounts", "journal", "expense"],
  aliases: [EXPENSE_RECORD_ALIAS] as const,
  allowedRoles: journalCompanyActors,
  title: "title",
  titleShort: "title",
  description: "description",
  icon: "receipt",
  category: "accounting",
  subCategory: "Journal",
  tags: ["title"],
  ui: { kind: "action", scope: "company" },

  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshJournal } = await import("../shared/refresh");
        await refreshJournal(logger);
      },
    },
  },

  fields: customWidgetObject({
    render: lazyWidget(() =>
      import("./widget").then((m) => ({ default: m.ExpenseRecordWidget })),
    ),
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.company",
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      amount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.amount",
        description: "fields.amountHelp",
        schema: z.coerce
          .number<number>({ error: "errors.amount" })
          .min(0.01, { error: "errors.amount" })
          .max(99_999_999, { error: "errors.amount" }),
      }),
      purpose: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.purpose",
        placeholder: "fields.purposePlaceholder",
        schema: z
          .string({ error: "errors.purpose" })
          .trim()
          .min(1, { error: "errors.purpose" })
          .max(500, { error: "errors.purpose" }),
      }),
      accountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.account",
        description: "fields.accountHelp",
        placeholder: "fields.accountHelp",
        schema: z.uuid().optional(),
        listEndpoint: accountList,
        labelField: "name",
      }),
      paidFromAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.paidFrom",
        description: "fields.paidFromHelp",
        schema: z.uuid().optional(),
        listEndpoint: accountList,
        labelField: "name",
      }),
      date: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.date",
        description: "fields.dateHelp",
        schema: accountingDateSchema.optional(),
      }),
      taxRate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.taxRate",
        description: "fields.taxRateHelp",
        schema: z.coerce
          .number<number>({ error: "fields.taxRateHelp" })
          .min(0, { error: "fields.taxRateHelp" })
          .max(1, { error: "fields.taxRateHelp" })
          .optional(),
      }),
      receiptBase64: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.FILE,
        label: "fields.receipt",
        description: "fields.receiptHelp",
        accept: ATTACHMENT_ACCEPT,
        maxSize: MAX_ATTACHMENT_BYTES,
        schema: z.string().max(MAX_ATTACHMENT_BASE64_LENGTH).optional(),
      }),
      receiptName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.receiptName",
        schema: z.string().trim().max(MAX_FILENAME_LENGTH).optional(),
      }),
      receiptType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.receiptType",
        schema: z.string().trim().max(120).optional(),
      }),
      correctsEntryId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.corrects",
        description: "fields.correctsHelp",
        schema: z.uuid().optional(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../list/definition")).default.GET,
        labelField: "entryNumber",
      }),

      entryId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      entryNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "result.entryNumber",
        schema: z.string(),
      }),
      costAccount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.account",
        schema: z.string(),
      }),
      paidFrom: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.paidFrom",
        schema: z.string(),
      }),
      bookedAmount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.amount",
        schema: z.number(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "result.currency",
        schema: z.string(),
      }),
      correctedNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.corrects",
        schema: z.string().nullable(),
      }),
      /** The expense stands even when its receipt could not be stored. */
      receiptProblem: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "result.receiptProblem",
        schema: z.string().nullable(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized",
      description: "errors.unauthorized",
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation",
      description: "errors.validation",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden",
      description: "errors.forbidden",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server",
      description: "errors.server",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.server",
      description: "errors.server",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict",
      description: "errors.conflict",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network",
      description: "errors.network",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound",
      description: "errors.notFound",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsaved",
      description: "errors.unsaved",
    },
  },
  successTypes: { title: "saved", description: "description" },

  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        amount: 12,
        purpose: "Parking at the customer",
        date: "2026-01-31",
      },
    },
    responses: {
      default: {
        entryId: "00000000-0000-4000-8000-000000000030",
        entryNumber: "JE-2026-0001",
        costAccount: "General & Administrative",
        paidFrom: "Cash and Cash Equivalents",
        bookedAmount: 12,
        currency: "EUR",
        correctedNumber: null,
        receiptProblem: null,
      },
    },
  },
});

export type ExpenseRecordRequestOutput = typeof POST.types.RequestOutput;
export type ExpenseRecordResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
