/**
 * Attachment List (the Documents app)
 * GET: a company's attached files, metadata only (never the bytes), with
 * search, record type and tag filters, paging and groups by record type.
 * Record panels embed it with recordType + recordId set.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  type ResourceViewConfig,
  resourceViewRef,
} from "next-vibe/core/definition/resource-view";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  AttachmentRecordType,
  AttachmentRecordTypeDB,
  AttachmentRecordTypeOptions,
} from "../../enum";
import { type DocumentsTranslationKey, scopedTranslation } from "../../i18n";
import deleteDefinition from "../[attachmentId]/delete/definition";
import downloadDefinition from "../[attachmentId]/download/definition";
import {
  ATTACHMENT_EXAMPLE_IDS,
  attachmentAllowedRoles,
  attachmentErrorTypes,
  EXAMPLE_RECORD_TYPE,
  folderField,
} from "../shared/definition-shared";
import { ATTACHMENT_PAGE_SIZE } from "../shared/limits";
import { ATTACHMENTS_ALIAS } from "./constants";

const AttachmentListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AttachmentListWidget })),
);

const AttachmentCollectionControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AttachmentCollectionControls })),
);

const fields = customWidgetObject({
  render: AttachmentListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      listEndpoint: async (): Promise<CreateApiEndpointAny> =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
      label: "fields.companyId.label" as const,
      description: "fields.companyId.description" as const,
      schema: z.uuid().optional(),
      includeInCacheKey: true,
    }),
    recordType: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.recordType.label" as const,
      description: "fields.recordType.description" as const,
      options: AttachmentRecordTypeOptions,
      schema: z.enum(AttachmentRecordTypeDB).optional(),
      includeInCacheKey: true,
    }),
    recordId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.UUID,
      label: "fields.recordId.label" as const,
      description: "fields.recordId.description" as const,
      hidden: true,
      schema: z.uuid().optional(),
      includeInCacheKey: true,
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.search.label" as const,
      description: "fields.search.description" as const,
      placeholder: "fields.search.placeholder" as const,
      schema: z.string().trim().max(160).optional(),
    }),
    folder: folderField,
    tag: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.tag.label" as const,
      description: "fields.tag.description" as const,
      schema: z.string().trim().max(40).optional(),
    }),
    includeDeleted: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "fields.includeDeleted.label" as const,
      description: "fields.includeDeleted.description" as const,
      schema: z
        .union([z.boolean(), z.enum(["true", "false"])])
        .transform((value) => value === true || value === "true")
        .optional(),
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.page.label" as const,
      description: "fields.page.description" as const,
      schema: z.coerce.number().int().min(1).default(1),
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.pageSize.label" as const,
      description: "fields.pageSize.description" as const,
      schema: z.coerce
        .number()
        .int()
        .min(1)
        .max(100)
        .default(ATTACHMENT_PAGE_SIZE),
    }),

    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.companyId.label" as const,
      hidden: true,
      schema: z.uuid().nullable(),
    }),
    canWrite: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.canWrite" as const,
      hidden: true,
      schema: z.boolean(),
    }),
    canManage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.includeDeleted.label" as const,
      hidden: true,
      schema: z.boolean(),
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      fieldType: FieldDataType.NUMBER,
      label: "response.total" as const,
      schema: z.number().int(),
    }),
    currentPage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.page.label" as const,
      hidden: true,
      schema: z.number().int(),
    }),
    pageSizeApplied: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.pageSize.label" as const,
      hidden: true,
      schema: z.number().int(),
    }),
    countsByType: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.recordType" as const,
      hidden: true,
      schema: z.record(z.string(), z.number().int()),
    }),
    attachments: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.id" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          filename: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.filename" as const,
            schema: z.string(),
          }),
          folder: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "filing.folder" as const,
            schema: z.string().nullable(),
          }),
          mimeType: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.mimeType" as const,
            schema: z.string(),
          }),
          length: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.NUMBER,
            label: "response.length" as const,
            schema: z.number().int(),
          }),
          recordType: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            label: "response.recordType" as const,
            enumOptions: AttachmentRecordTypeOptions,
            schema: z.enum(AttachmentRecordTypeDB),
          }),
          recordId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.recordId" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          recordLabel: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.recordLabel" as const,
            schema: z.string(),
          }),
          note: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.note" as const,
            schema: z.string().nullable(),
          }),
          tags: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.tags" as const,
            schema: z.array(z.string()),
          }),
          uploadedBy: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.uploadedBy" as const,
            schema: z.string().nullable(),
          }),
          uploadedByUserId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.uploadedBy" as const,
            hidden: true,
            schema: z.uuid().nullable(),
          }),
          isEvidence: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "response.isEvidence" as const,
            schema: z.boolean(),
          }),
          canDelete: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.widget.delete" as const,
            hidden: true,
            schema: z.boolean(),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.DATETIME,
            label: "response.createdAt" as const,
            schema: dateSchema,
          }),
          deletedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.DATETIME,
            label: "response.deletedAt" as const,
            schema: dateSchema.nullable(),
          }),
        },
      }),
    }),
  },
});

type AttachmentListPreset = NonNullable<
  ResourceViewConfig<DocumentsTranslationKey, typeof fields>["presets"]
>[number];

const presets: AttachmentListPreset[] = [
  {
    id: "invoices",
    title: "list.widget.presetInvoices",
    request: { recordType: AttachmentRecordType.INVOICE },
  },
  {
    id: "bills",
    title: "list.widget.presetBills",
    request: { recordType: AttachmentRecordType.BILL },
  },
  {
    id: "orders",
    title: "list.widget.presetOrders",
    request: { recordType: AttachmentRecordType.SALES_ORDER },
  },
  {
    id: "entries",
    title: "list.widget.presetEntries",
    request: { recordType: AttachmentRecordType.JOURNAL_ENTRY },
  },
];

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["documents", "attachment", "list"],
  aliases: [ATTACHMENTS_ALIAS] as const,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "documents",
  icon: "paperclip" as const,
  tags: ["tags.documents" as const, "tags.attachments" as const],
  allowedRoles: attachmentAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN] as const,

  fields,
  ui: {
    kind: "collection",
    recordOf: "attachment",
    scope: "company",
    view: {
      rows: "attachments",
      identity: "id",
      title: "filename",
      presentation: {
        wrapTitle: true,
        defaultHidden: ["length", "uploadedBy", "note"],
        priority: [
          "folder",
          "recordLabel",
          "createdAt",
          "recordType",
          "length",
        ],
      },
      columns: [
        "filename",
        "folder",
        "recordType",
        "recordLabel",
        "length",
        "uploadedBy",
        "createdAt",
        "note",
      ],
      filters: ["search", "folder", "recordType", "tag"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "total",
        appliedPage: "currentPage",
        appliedPageSize: "pageSizeApplied",
      },
      company: { request: "companyId", response: "selectedCompanyId" },
      group: {
        field: "recordType",
        counts: "countsByType",
        filter: "recordType",
      },
      calendar: { field: "createdAt", basis: "date" },
      controls: AttachmentCollectionControls,
      savable: ["recordType"],
      presets,
      empty: { title: "list.widget.empty", hint: "list.widget.emptyHint" },
      actions: [
        resourceViewRef(
          fields,
          "attachments",
          deleteDefinition.POST,
          { urlPathParams: { attachmentId: "id" } },
          { ask: ["reason"], when: { field: "canDelete", in: [true] } },
        ),
      ],
      open: resourceViewRef(fields, "attachments", downloadDefinition.GET, {
        urlPathParams: { attachmentId: "id" },
      }),
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: attachmentErrorTypes,

  successTypes: {
    title: "list.success.title" as const,
    description: "list.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: ATTACHMENT_EXAMPLE_IDS.company,
        page: 1,
        pageSize: ATTACHMENT_PAGE_SIZE,
      },
      record: {
        companyId: ATTACHMENT_EXAMPLE_IDS.company,
        recordType: EXAMPLE_RECORD_TYPE,
        recordId: ATTACHMENT_EXAMPLE_IDS.record,
        page: 1,
        pageSize: ATTACHMENT_PAGE_SIZE,
      },
    },
    responses: {
      default: {
        selectedCompanyId: ATTACHMENT_EXAMPLE_IDS.company,
        canWrite: true,
        canManage: true,
        total: 1,
        currentPage: 1,
        pageSizeApplied: ATTACHMENT_PAGE_SIZE,
        countsByType: { [EXAMPLE_RECORD_TYPE]: 1 },
        attachments: [
          {
            id: ATTACHMENT_EXAMPLE_IDS.attachment,
            filename: "signed-order.pdf",
            folder: null,
            mimeType: "application/pdf",
            length: 48213,
            recordType: EXAMPLE_RECORD_TYPE,
            recordId: ATTACHMENT_EXAMPLE_IDS.record,
            recordLabel: "SO-2026-0001",
            note: "Signed by the customer",
            tags: ["signed"],
            uploadedBy: "Anna Example",
            uploadedByUserId: ATTACHMENT_EXAMPLE_IDS.user,
            isEvidence: false,
            canDelete: true,
            createdAt: new Date("2026-12-07T10:00:00.000Z"),
            deletedAt: null,
          },
        ],
      },
      record: {
        selectedCompanyId: ATTACHMENT_EXAMPLE_IDS.company,
        canWrite: true,
        canManage: false,
        total: 0,
        currentPage: 1,
        pageSizeApplied: ATTACHMENT_PAGE_SIZE,
        countsByType: {},
        attachments: [],
      },
    },
  },
});

export type AttachmentListRequestOutput = typeof GET.types.RequestOutput;
export type AttachmentListResponseOutput = typeof GET.types.ResponseOutput;
export type AttachmentListItem =
  AttachmentListResponseOutput["attachments"][number];

const definitions = { GET } as const;
export default definitions;
