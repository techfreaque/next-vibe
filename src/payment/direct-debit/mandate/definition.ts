/**
 * Record, change or revoke a customer's SEPA direct debit mandate.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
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
  ddDateSchema,
  directDebitErrorTypes,
  directDebitRoles,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_MANDATE_ID,
  EXAMPLE_PARTNER_ID,
  mandateRowSchema,
} from "../definition-shared";
import {
  MandateAction,
  MandateActionDB,
  MandateActionOptions,
  MandateScheme,
  MandateSchemeDB,
  MandateSchemeOptions,
  MandateStatus,
} from "../enum";
import { scopedTranslation } from "../i18n";

const MandateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DirectDebitMandateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "direct-debit", "mandate"],
  aliases: ["direct-debit-mandate", "sepa-mandate"],
  allowedRoles: directDebitRoles,
  title: "mandate.title" as const,
  titleShort: "mandate.titleShort" as const,
  description: "mandate.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "file-text" as const,
  tags: ["tags.directDebit" as const, "tags.sepa" as const],
  ui: { kind: "action", job: "get-paid", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, overview] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../definition"),
        ]);
        await apiClient.refetchEndpointVariants(overview.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: MandateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      action: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.action" as const,
        options: MandateActionOptions,
        schema: z.enum(MandateActionDB).default(MandateAction.SAVE),
      }),
      mandateId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.mandateId" as const,
        description: "fields.mandateIdHint" as const,
        hidden: true,
        schema: z.uuid().optional(),
      }),
      partnerId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.partnerId" as const,
        description: "fields.partnerIdHint" as const,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/contacts/partner/list/definition")).default.GET,
        labelField: "name",
      }),
      scheme: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.scheme" as const,
        description: "fields.schemeHint" as const,
        options: MandateSchemeOptions,
        schema: z.enum(MandateSchemeDB).default(MandateScheme.CORE),
      }),
      reference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.reference" as const,
        description: "fields.referenceHint" as const,
        schema: z.string().trim().max(35).optional(),
      }),
      signedOn: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.signedOn" as const,
        description: "fields.signedOnHint" as const,
        placeholder: "fields.datePlaceholder" as const,
        schema: ddDateSchema.optional(),
      }),
      iban: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.iban" as const,
        description: "fields.ibanHint" as const,
        schema: z.string().trim().max(42).optional(),
      }),
      bic: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.bic" as const,
        schema: z.string().trim().max(11).optional(),
      }),
      debtorName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.debtorName" as const,
        description: "fields.debtorNameHint" as const,
        schema: z.string().trim().max(140).optional(),
      }),
      revokeReason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.revokeReason" as const,
        schema: z.string().trim().max(200).optional(),
      }),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.note" as const,
        schema: z.string().trim().max(1000).optional(),
      }),

      mandate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.mandate" as const,
        schema: mandateRowSchema,
      }),
    },
  }),
  errorTypes: directDebitErrorTypes,
  successTypes: {
    title: "mandate.success" as const,
    description: "mandate.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        action: MandateAction.SAVE,
        partnerId: EXAMPLE_PARTNER_ID,
        scheme: MandateScheme.CORE,
        signedOn: "2026-11-02",
        iban: "AT611904300234573201",
      },
    },
    responses: {
      default: {
        mandate: {
          id: EXAMPLE_MANDATE_ID,
          partnerId: EXAMPLE_PARTNER_ID,
          partnerName: "Example Customer GmbH",
          reference: "MNDT-0001",
          scheme: MandateScheme.CORE,
          signedOn: "2026-11-02",
          debtorName: "Example Customer GmbH",
          iban: "AT611904300234573201",
          bic: null,
          status: MandateStatus.ACTIVE,
          lastCollectionOn: null,
          revokeReason: null,
        },
      },
    },
  },
});

export type MandateRequest = typeof POST.types.RequestOutput;
export type MandateResponse = typeof POST.types.ResponseOutput;

export default { POST };
