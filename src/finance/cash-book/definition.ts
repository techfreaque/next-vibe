import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { dashboardFields } from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  objectOptionalField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import { CashAction, CashActionOptions, CashDirectionDB } from "./enum";
import { scopedTranslation } from "./i18n";
import { CASH_BOOK_ALIAS } from "./layout";
import {
  amountSchema,
  currencySchema,
  deskCodeSchema,
  identitySchema,
  referenceSchema,
} from "./model";

const path = ["finance", "cash-book"] as const;
const dashboard = dashboardFields(scopedTranslation, { period: "date" });
const allowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;
const errorTypes = {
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
} as const;

const companyId = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  label: "company",
  includeInCacheKey: true,
  schema: z.uuid(),
  listEndpoint: async () =>
    (await import("@/companies/list/definition")).default.GET,
  labelField: "name",
});

const accountSchema = z.object({
  id: z.uuid(),
  code: z.string(),
  name: z.string(),
  cash: z.boolean(),
  /** Payments of bills or customer invoices are booked here. */
  settles: z.enum(CashDirectionDB).nullable(),
});
const cashLimitSchema = z.object({
  amountEur: z.number(),
  validFrom: z.iso.date(),
  validTo: z.iso.date().nullable(),
});
const deskSchema = z.object({
  id: z.uuid(),
  code: z.string(),
  currency: z.string(),
  /** Number and name, as the books call it. */
  account: z.string(),
  accountCode: z.string(),
  openedOn: z.iso.date(),
  openingAmount: z.string(),
  balance: z.string(),
  evidence: z.string(),
  accountant: z.string().nullable(),
  acceptedOn: z.iso.date().nullable(),
  acceptanceReference: z.string().nullable(),
});
const voucherSchema = z.object({
  id: z.uuid(),
  number: z.string(),
  companyName: z.string(),
  direction: z.enum(CashDirectionDB),
  bookedOn: z.iso.date(),
  recordedAt: z.iso.datetime(),
  amount: z.string(),
  balanceAfter: z.string(),
  reason: z.string(),
  counterparty: z.string(),
  counterAccount: z.string(),
  evidence: z.string(),
  relationship: z.string(),
  fiscalReceipt: z.string().nullable(),
  relationshipTotalEur: z.string().nullable(),
  statutoryAmountEur: z.string().nullable(),
  statutoryRule: z.string().nullable(),
  statutoryRateDate: z.iso.date().nullable(),
  statutoryQuotePerEuro: z.string().nullable(),
  journalEntryId: z.uuid(),
  journalNumber: z.string(),
  documentNumber: z.string().nullable(),
  invoiceId: z.uuid().nullable(),
  billId: z.uuid().nullable(),
  /** Missing when the person no longer has a login. */
  postedBy: z.string().nullable(),
});

type Label = (typeof scopedTranslation)["ScopedTranslationKey"];
type TextResponseField<T extends z.ZodType> = {
  type: WidgetType.TEXT;
  label: Label;
  schema: T;
  usage: { request?: never; response: true };
  schemaType: "primitive";
};

function text<T extends z.ZodType>(
  label: Label,
  schema: T,
): TextResponseField<T> {
  return responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label,
    schema,
  });
}

const detail = {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.STACKED,
  usage: { response: true },
} as const;

const accountField = objectField(scopedTranslation, {
  ...detail,
  children: {
    id: text("account", accountSchema.shape.id),
    code: text("account", accountSchema.shape.code),
    name: text("account", accountSchema.shape.name),
    cash: text("cashAccount", accountSchema.shape.cash),
    settles: text("counterAccount", accountSchema.shape.settles),
  },
});
const deskField = objectField(scopedTranslation, {
  ...detail,
  children: {
    id: text("desk", deskSchema.shape.id),
    code: text("desk", deskSchema.shape.code),
    currency: text("currency", deskSchema.shape.currency),
    account: text("cashAccount", deskSchema.shape.account),
    accountCode: text("account", deskSchema.shape.accountCode),
    openedOn: text("openedOn", deskSchema.shape.openedOn),
    openingAmount: text("openingAmount", deskSchema.shape.openingAmount),
    balance: text("balance", deskSchema.shape.balance),
    evidence: text("evidence", deskSchema.shape.evidence),
    accountant: text("accountant", deskSchema.shape.accountant),
    acceptedOn: text("acceptedOn", deskSchema.shape.acceptedOn),
    acceptanceReference: text(
      "acceptance",
      deskSchema.shape.acceptanceReference,
    ),
  },
});
const voucherConfig = {
  ...detail,
  children: {
    id: text("voucher", voucherSchema.shape.id),
    number: text("number", voucherSchema.shape.number),
    companyName: text("company", voucherSchema.shape.companyName),
    direction: text("record", voucherSchema.shape.direction),
    bookedOn: text("date", voucherSchema.shape.bookedOn),
    recordedAt: text("recordedAt", voucherSchema.shape.recordedAt),
    amount: text("amount", voucherSchema.shape.amount),
    balanceAfter: text("balanceAfter", voucherSchema.shape.balanceAfter),
    reason: text("reason", voucherSchema.shape.reason),
    counterparty: text("counterparty", voucherSchema.shape.counterparty),
    counterAccount: text("counterAccount", voucherSchema.shape.counterAccount),
    evidence: text("evidence", voucherSchema.shape.evidence),
    relationship: text("relationship", voucherSchema.shape.relationship),
    fiscalReceipt: text("fiscalReceipt", voucherSchema.shape.fiscalReceipt),
    relationshipTotalEur: text(
      "relationshipTotal",
      voucherSchema.shape.relationshipTotalEur,
    ),
    statutoryAmountEur: text(
      "statutoryAmount",
      voucherSchema.shape.statutoryAmountEur,
    ),
    statutoryRule: text("statutoryRule", voucherSchema.shape.statutoryRule),
    statutoryRateDate: text(
      "statutoryRateDate",
      voucherSchema.shape.statutoryRateDate,
    ),
    statutoryQuotePerEuro: text(
      "statutoryQuote",
      voucherSchema.shape.statutoryQuotePerEuro,
    ),
    journalEntryId: text("journal", voucherSchema.shape.journalEntryId),
    journalNumber: text("journal", voucherSchema.shape.journalNumber),
    documentNumber: text("document", voucherSchema.shape.documentNumber),
    invoiceId: text("document", voucherSchema.shape.invoiceId),
    billId: text("document", voucherSchema.shape.billId),
    postedBy: text("postedBy", voucherSchema.shape.postedBy),
  },
};

const companyExample = "00000000-0000-4000-8000-000000000001";
const deskExample = {
  id: "00000000-0000-4000-8000-000000000010",
  code: "OFFICE",
  currency: "EUR",
  account: "211.10 Cash",
  accountCode: "211.10",
  openedOn: "2026-01-02",
  openingAmount: "125.0000",
  balance: "125.0000",
  evidence: "COUNT-01",
  accountant: "Dana Kovács",
  acceptedOn: "2026-01-02",
  acceptanceReference: "ACC-01",
};

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path,
  aliases: [CASH_BOOK_ALIAS],
  allowedRoles,
  title: "title",
  titleShort: "title",
  description: "description",
  category: "accounting",
  subCategory: "Ledger",
  icon: "wallet",
  tags: ["title"],
  ui: { kind: "report", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    usage: { request: "data", response: true },
    render: lazyWidget(() =>
      import("./widget").then((m) => ({ default: m.CashBookWidget })),
    ),
    children: {
      ...dashboard,
      view: { ...dashboard.view, schema: dashboard.view.schema.optional() },
      companyId,
      deskId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "desk",
        includeInCacheKey: true,
        schema: z.uuid().optional(),
      }),
      page: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "page",
        includeInCacheKey: true,
        schema: z.coerce
          .number<number>()
          .int()
          .min(1)
          .max(1_000_000)
          .optional(),
      }),
      scopeCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "company",
        schema: z.uuid(),
      }),
      selectedDeskId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "desk",
        schema: z.uuid().nullable(),
      }),
      desks: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: deskField,
      }),
      accounts: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: accountField,
      }),
      cashLimits: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          ...detail,
          children: {
            amountEur: text("cashLimit", cashLimitSchema.shape.amountEur),
            validFrom: text("date", cashLimitSchema.shape.validFrom),
            validTo: text("date", cashLimitSchema.shape.validTo),
          },
        }),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "currency",
        schema: z.string().nullable(),
      }),
      fiscalReceipts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fiscalReceipt",
        schema: z.boolean(),
      }),
      vouchers: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, voucherConfig),
      }),
      total: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "vouchers",
        schema: z.number().int(),
      }),
      pageSize: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "page",
        schema: z.number().int(),
      }),
    },
  }),
  errorTypes,
  successTypes: { title: "title", description: "description" },
  examples: {
    requests: { default: { companyId: companyExample } },
    responses: {
      default: {
        scopeCompanyId: companyExample,
        selectedDeskId: deskExample.id,
        desks: [deskExample],
        accounts: [],
        cashLimits: [],
        currency: "EUR",
        fiscalReceipts: false,
        vouchers: [],
        total: 0,
        pageSize: 30,
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path,
  aliases: ["cash-book-record"],
  allowedRoles: [
    ...allowedRoles,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ] as const,
  requiresConfirmation: true,
  title: "record",
  titleShort: "record",
  description: "recordDescription",
  category: "accounting",
  subCategory: "Ledger",
  icon: "receipt",
  tags: ["title"],
  ui: { kind: "action", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    usage: { request: "data", response: true },
    render: lazyWidget(() =>
      import("./record-widget").then((m) => ({
        default: m.CashBookRecordWidget,
      })),
    ),
    children: {
      companyId,
      action: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "actionQuestion",
        options: CashActionOptions,
        schema: z.enum(CashAction),
      }),
      code: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "desk",
        description: "deskHelp",
        schema: deskCodeSchema,
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "currency",
        schema: currencySchema,
      }),
      day: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "date",
        schema: accountingDateSchema,
      }),
      amount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "amount",
        schema: amountSchema,
      }),
      accountCode: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "account",
        schema: z.string().trim().min(1).max(80),
      }),
      evidence: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "evidence",
        description: "evidenceHelp",
        schema: identitySchema,
      }),
      accountant: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "accountant",
        schema: referenceSchema.optional(),
      }),
      acceptedOn: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "acceptedOn",
        schema: accountingDateSchema.optional(),
      }),
      acceptanceReference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "acceptance",
        schema: referenceSchema.optional(),
      }),
      reason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "reason",
        schema: referenceSchema.optional(),
      }),
      counterparty: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "counterparty",
        schema: referenceSchema.optional(),
      }),
      relationship: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "relationship",
        description: "relationshipHelp",
        schema: identitySchema.optional(),
      }),
      relationshipTotalEur: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "relationshipTotal",
        description: "relationshipTotalHelp",
        schema: amountSchema.optional(),
      }),
      billId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "bill",
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/payment/bill/list/definition")).default.GET,
        labelField: "billNumber",
      }),
      invoiceId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "invoice",
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/payment/invoice/list/definition")).default.GET,
        labelField: "invoiceNumber",
      }),
      documentNumber: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "document",
        description: "documentHelp",
        schema: z.string().trim().max(160).optional(),
      }),
      fiscalReceipt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fiscalReceipt",
        description: "fiscalHelp",
        schema: identitySchema.optional(),
      }),
      confirmed: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "confirm",
        schema: z.boolean().refine(Boolean),
      }),
      scopeCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "company",
        schema: z.uuid(),
      }),
      desk: deskField,
      voucher: objectOptionalField(scopedTranslation, voucherConfig),
      replayed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "replayed",
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes,
  successTypes: { title: "saved", description: "recordDescription" },
  examples: {
    requests: {
      default: {
        companyId: companyExample,
        action: CashAction.OPEN,
        code: deskExample.code,
        currency: deskExample.currency,
        day: new Date("2026-01-02"),
        amount: deskExample.openingAmount,
        accountCode: deskExample.accountCode,
        evidence: deskExample.evidence,
        accountant: deskExample.accountant,
        acceptedOn: new Date("2026-01-02"),
        acceptanceReference: deskExample.acceptanceReference,
        confirmed: true,
      },
    },
    responses: {
      default: {
        scopeCompanyId: companyExample,
        desk: deskExample,
        replayed: false,
      },
    },
  },
});

export type CashBookRead = typeof GET.types.RequestOutput;
export type CashBookView = typeof GET.types.ResponseOutput;
export type CashBookRecord = typeof POST.types.RequestOutput;
export type CashBookReceipt = typeof POST.types.ResponseOutput;
export type CashDeskView = z.infer<typeof deskSchema>;
export type CashVoucherView = z.infer<typeof voucherSchema>;

const definitions = { GET, POST } as const;
export default definitions;
