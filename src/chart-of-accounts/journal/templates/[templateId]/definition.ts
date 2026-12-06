import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestUrlPathParamsField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { LineType } from "../../../enum";
import { journalCompanyActors } from "../access";
import {
  companyField,
  responseCompanyIdField,
  templateCurrencyField,
  templateDescriptionField,
  templateEndpointErrors,
  templateExamples,
  templateNameField,
  templateResponseIdField,
} from "../fields";
import { scopedTranslation } from "../i18n";
import { templateLineSchema } from "../model";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "journal", "templates", "[templateId]"],
  aliases: ["coa-journal-template"],
  allowedRoles: journalCompanyActors,
  title: "detailTitle",
  titleShort: "detailTitle",
  description: "detailDescription",
  category: "accounting",
  subCategory: "Journal",
  icon: "file-text",
  tags: ["listTitle"],
  admin: { role: "record", hidden: true },
  ui: { kind: "record", recordOf: "journal-template", scope: "company" },
  fields: customWidgetObject({
    render: lazyWidget(() =>
      import("./widget").then((m) => ({
        default: m.JournalTemplateDetailWidget,
      })),
    ),
    usage: { request: "data&urlPathParams", response: true },
    children: {
      companyId: companyField,
      templateId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "templateId",
        schema: z.uuid(),
      }),
      id: templateResponseIdField,
      scopeCompanyId: responseCompanyIdField,
      name: templateNameField,
      description: templateDescriptionField,
      currency: templateCurrencyField,
      memo: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "memo",
        schema: z.string().optional(),
      }),
      canApply: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      lines: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "lines",
        child: objectField(scopedTranslation, {
          layoutType: LayoutType.GRID,
          type: WidgetType.CONTAINER,
          usage: { response: true },
          children: {
            position: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.number().int().nonnegative(),
            }),
            accountId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "accountId",
              hidden: true,
              schema: templateLineSchema.shape.accountId,
            }),
            accountLabel: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "account",
              schema: z.string(),
            }),
            type: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "side",
              schema: templateLineSchema.shape.type,
            }),
            amount: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "amount",
              schema: templateLineSchema.shape.amount,
            }),
            description: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "lineDescription",
              schema: templateLineSchema.shape.description,
            }),
          },
        }),
      }),
    },
  }),
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  errorTypes: templateEndpointErrors,
  successTypes: { title: "detailSuccess", description: "detailDescription" },
  examples: {
    urlPathParams: { default: { templateId: templateExamples.id } },
    requests: { default: { companyId: templateExamples.companyId } },
    responses: {
      default: {
        ...templateExamples,
        scopeCompanyId: templateExamples.companyId,
        currency: "EUR",
        canApply: true,
        lines: [
          {
            position: 0,
            accountId: "00000000-0000-4000-8000-000000000020",
            accountLabel: "6100 Office rent",
            type: LineType.DEBIT,
            amount: 1000,
          },
          {
            position: 1,
            accountId: "00000000-0000-4000-8000-000000000021",
            accountLabel: "1010 Bank",
            type: LineType.CREDIT,
            amount: 1000,
          },
        ],
      },
    },
  },
});

export type JournalTemplateDetailResult = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
