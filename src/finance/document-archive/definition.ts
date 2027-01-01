import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import record from "./[id]/definition";
import { refreshArchive } from "./[id]/shared/refresh";
import {
  billField,
  common,
  companyField,
  exampleBill,
  exampleCompany,
  exampleContents,
  exampleEvidence,
  metadataFields,
  responseSequence,
  sequenceSchema,
  textInput,
  textOutput,
  yearSchema,
} from "./fields";
import { scopedTranslation } from "./i18n";
import {
  MAX_ORIGINAL_BASE64_LENGTH,
  MAX_ORIGINAL_BYTES,
  ORIGINAL_ACCEPT,
} from "./limits";

const ListWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ArchiveListWidget })),
);
const RegisterWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ArchiveRegisterWidget })),
);

const ArchiveControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ArchiveListControls })),
);

const fields = customWidgetObject({
  render: ListWidget,
  usage: { request: "data", response: true },
  children: {
    companyId: companyField,
    billId: { ...billField, schema: z.uuid().optional(), hidden: true },
    year: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      presentation: "year",
      label: "fields.year",
      schema: yearSchema.optional(),
      includeInCacheKey: true,
    }),
    search: {
      ...textInput("fields.search", z.string().trim().max(120).optional()),
      placeholder: "list.search",
      includeInCacheKey: true,
    },
    before: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.sequence",
      schema: sequenceSchema.optional(),
      hidden: true,
      includeInCacheKey: true,
    }),
    cursor: {
      ...textInput(
        "fields.sequence",
        z
          .string()
          .regex(/^\d{1,10}$/u)
          .refine((value) => sequenceSchema.safeParse(value).success)
          .optional(),
      ),
      hidden: true,
      includeInCacheKey: true,
    },
    selectedCompanyId: textOutput("fields.company", z.uuid()),
    selectedBillId: textOutput("fields.bill", z.uuid().nullable()),
    billNumber: textOutput("fields.bill", z.string().nullable()),
    selectedYear: textOutput("fields.year", z.number().int().nullable()),
    selectedSearch: textOutput("fields.search", z.string().nullable()),
    nextCursor: textOutput("fields.sequence", z.string().nullable()),
    next: textOutput("fields.sequence", responseSequence.nullable()),
    originals: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        usage: { response: true },
        children: {
          id: { ...metadataFields.id, hidden: true },
          filename: metadataFields.filename,
          supplier: metadataFields.supplier,
          billNumber: metadataFields.billNumber,
          documentDate: {
            ...metadataFields.documentDate,
            fieldType: FieldDataType.DATE,
          },
          amount: metadataFields.amount,
          currency: { ...metadataFields.currency, hidden: true },
          held: metadataFields.held,
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  ...common,
  method: Methods.GET,
  path: ["finance", "document-archive"],
  aliases: ["document-archive"],
  icon: "file-text",
  title: "list.title",
  titleShort: "list.title",
  description: "list.description",
  admin: { role: "destination" },
  ui: {
    kind: "collection",
    recordOf: "accounting-original",
    scope: "company",
    view: {
      rows: "originals",
      identity: "id",
      title: "filename",
      columns: [
        "filename",
        "supplier",
        "billNumber",
        "documentDate",
        "amount",
        "held",
      ],
      presentation: {
        reference: "billNumber",
        priority: ["supplier", "documentDate", "amount", "held"],
      },
      filters: ["search", "year"],
      paging: { kind: "cursor", cursor: "cursor", next: "nextCursor" },
      company: { request: "companyId", response: "selectedCompanyId" },
      money: [{ field: "amount", currency: "currency" }],
      open: resourceViewRef(fields, "originals", record.GET, {
        urlPathParams: { id: "id" },
      }),
      empty: { title: "list.empty" },
      create: false,
      controls: ArchiveControls,
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },
  fields,
  examples: {
    requests: { default: { companyId: exampleCompany } },
    responses: {
      default: {
        selectedCompanyId: exampleCompany,
        selectedBillId: null,
        billNumber: null,
        selectedYear: null,
        selectedSearch: null,
        next: null,
        nextCursor: null,
        originals: [],
      },
    },
  },
});

const { POST } = createEndpoint({
  ...common,
  method: Methods.POST,
  path: ["finance", "document-archive"],
  aliases: ["archive-register-original"],
  icon: "upload",
  title: "register.title",
  titleShort: "register.title",
  description: "register.description",
  ui: { canvas: "workspace", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: { onSuccess: ({ logger }) => refreshArchive(logger) },
  },
  fields: customWidgetObject({
    render: RegisterWidget,
    usage: { request: "data", response: true },
    children: {
      companyId: companyField,
      billId: billField,
      filename: textInput("fields.filename", z.string().min(1).max(145)),
      file: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.FILE,
        label: "fields.file",
        accept: ORIGINAL_ACCEPT,
        maxSize: MAX_ORIGINAL_BYTES,
        schema: z.string().min(1).max(MAX_ORIGINAL_BASE64_LENGTH),
      }),
      accountingDocument: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.accountingDocument",
        schema: z.boolean().default(false),
      }),
      id: textOutput("fields.id", z.uuid()),
      reused: textOutput("fields.reused", z.boolean()),
    },
  }),
  examples: {
    requests: {
      default: {
        companyId: exampleCompany,
        billId: exampleBill,
        filename: "bill.pdf",
        file: exampleContents,
      },
    },
    responses: { default: { id: exampleEvidence, reused: false } },
  },
});

export default { GET, POST };
