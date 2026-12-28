import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestDataArrayField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { LineType } from "../../enum";
import journalCreate from "../create/definition";
import templateDetail from "./[templateId]/definition";
import { journalCompanyActors } from "./access";
import {
  companyField,
  responseCompanyIdField,
  templateDescriptionField,
  templateEndpointErrors,
  templateExamples,
  templateNameField,
  templateResponseIdField,
} from "./fields";
import { scopedTranslation } from "./i18n";
import { templateNameSchema } from "./model";

const listFields = customWidgetObject({
  render: lazyWidget(() =>
    import("./widget").then((m) => ({ default: m.JournalTemplatesListWidget })),
  ),
  usage: { request: "data", response: true },
  children: {
    companyId: companyField,
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "search",
      includeInCacheKey: true,
      schema: z.string().trim().max(200).optional(),
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "page",
      includeInCacheKey: true,
      hidden: true,
      schema: z.number().int().min(1).optional(),
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "pageSize",
      includeInCacheKey: true,
      hidden: true,
      schema: z.number().int().min(1).max(100).optional(),
    }),
    scopeCompanyId: responseCompanyIdField,
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "total",
      schema: z.number().int().nonnegative(),
    }),
    templates: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      title: "listTitle",
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: templateResponseIdField,
          companyId: responseCompanyIdField,
          name: templateNameField,
          description: templateDescriptionField,
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "journal", "templates"],
  aliases: ["coa-journal-templates"],
  allowedRoles: journalCompanyActors,
  title: "listTitle",
  titleShort: "listTitle",
  description: "listDescription",
  category: "accounting",
  subCategory: "Journal",
  icon: "list",
  tags: ["listTitle"],
  fields: listFields,
  ui: {
    kind: "collection",
    recordOf: "journal-template",
    scope: "company",
    view: {
      rows: "templates",
      identity: "id",
      title: "name",
      columns: ["name", "description"],
      filters: ["search"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "total",
      },
      company: { request: "companyId", response: "scopeCompanyId" },
      open: resourceViewRef(listFields, "templates", templateDetail.GET, {
        data: { companyId: "companyId" },
        urlPathParams: { templateId: "id" },
      }),
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  errorTypes: templateEndpointErrors,
  successTypes: { title: "listSuccess", description: "listDescription" },
  examples: {
    requests: { default: { companyId: templateExamples.companyId } },
    responses: {
      default: {
        scopeCompanyId: templateExamples.companyId,
        templates: [templateExamples],
        total: 1,
      },
    },
  },
});

const journalFields = journalCreate.POST.fields.children;
const journalLineFields = journalFields.lines.child.children;
const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["chart-of-accounts", "journal", "templates"],
  aliases: ["coa-journal-template-save"],
  allowedRoles: journalCompanyActors,
  title: "saveTitle",
  titleShort: "saveTitle",
  description: "saveDescription",
  category: "accounting",
  subCategory: "Journal",
  icon: "plus",
  tags: ["listTitle"],
  admin: { role: "create", hidden: true },
  ui: { kind: "action", recordOf: "journal-template", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { apiClient } = await import("next-vibe/unified-ui/hooks/store");
        await apiClient.refetchEndpointVariants(GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: lazyWidget(() =>
      import("./widget").then((m) => ({
        default: m.JournalTemplateSaveWidget,
      })),
    ),
    usage: { request: "data", response: true },
    children: {
      companyId: companyField,
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "name",
        schema: templateNameSchema,
      }),
      description: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "entryDescription",
        schema: journalFields.description.schema,
      }),
      memo: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "memo",
        schema: journalFields.memo.schema,
      }),
      lines: requestDataArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "lines",
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID,
          title: "lines",
          usage: { request: "data" },
          children: {
            accountId: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.TEXT,
              label: "accountId",
              schema: journalLineFields.accountId.schema,
            }),
            type: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.TEXT,
              label: "side",
              schema: journalLineFields.type.schema,
            }),
            amount: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.NUMBER,
              label: "amount",
              schema: journalLineFields.amount.schema,
            }),
            currency: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.TEXT,
              label: "currency",
              schema: journalLineFields.currency.schema,
            }),
            description: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.TEXT,
              label: "lineDescription",
              schema: journalLineFields.description.schema,
            }),
          },
        }),
      }),
      id: templateResponseIdField,
      savedName: templateNameField,
    },
  }),
  errorTypes: templateEndpointErrors,
  successTypes: { title: "saveSuccess", description: "saveSuccess" },
  examples: {
    requests: {
      default: {
        companyId: templateExamples.companyId,
        name: templateExamples.name,
        description: templateExamples.description,
        lines: [
          {
            accountId: "00000000-0000-4000-8000-000000000020",
            type: LineType.DEBIT,
            amount: 1000,
          },
          {
            accountId: "00000000-0000-4000-8000-000000000021",
            type: LineType.CREDIT,
            amount: 1000,
          },
        ],
      },
    },
    responses: {
      default: { id: templateExamples.id, savedName: templateExamples.name },
    },
  },
});

export type JournalTemplatesListInput = typeof GET.types.RequestOutput;
export type JournalTemplatesListResult = typeof GET.types.ResponseOutput;
export type JournalTemplateSaveInput = typeof POST.types.RequestOutput;
export type JournalTemplateSaveResult = typeof POST.types.ResponseOutput;

const definitions = { GET, POST } as const;
export default definitions;
