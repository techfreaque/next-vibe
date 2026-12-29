import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { PlatformMarker } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { journalCompanyActors } from "../../templates/access";
import {
  companyField,
  responseCompanyIdField,
  templateCurrencyField,
  templateEndpointErrors,
  templateExamples,
} from "../../templates/fields";
import { scopedTranslation } from "../../templates/i18n";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "journal", "create", "context"],
  aliases: ["coa-journal-draft-context"],
  allowedRoles: [...journalCompanyActors, PlatformMarker.AI_TOOL_OFF] as const,
  title: "contextTitle",
  titleShort: "contextTitle",
  description: "contextDescription",
  category: "accounting",
  subCategory: "Journal",
  icon: "file-text",
  tags: ["contextTitle"],
  admin: { role: "record", hidden: true },
  ui: { kind: "record", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: lazyWidget(() =>
      import("./widget").then((m) => ({
        default: m.JournalDraftContextWidget,
      })),
    ),
    usage: { request: "data", response: true },
    children: {
      companyId: companyField,
      scopeCompanyId: responseCompanyIdField,
      name: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "company",
        schema: z.string(),
      }),
      currency: templateCurrencyField,
      canWrite: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      accounts: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "accounts",
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID,
          usage: { response: true },
          children: {
            id: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "accountId",
              hidden: true,
              schema: z.uuid(),
            }),
            code: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "account",
              schema: z.string(),
            }),
            name: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "name",
              schema: z.string(),
            }),
            type: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.string(),
            }),
            subtype: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.string(),
            }),
          },
        }),
      }),
      periods: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "periods",
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID,
          usage: { response: true },
          children: {
            id: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.uuid(),
            }),
            name: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "periodName",
              schema: z.string(),
            }),
            startDate: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              fieldType: FieldDataType.DATE,
              label: "startDate",
              schema: z.coerce.date(),
            }),
            endDate: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              fieldType: FieldDataType.DATE,
              label: "endDate",
              schema: z.coerce.date(),
            }),
          },
        }),
      }),
    },
  }),
  errorTypes: templateEndpointErrors,
  successTypes: { title: "contextSuccess", description: "contextDescription" },
  examples: {
    requests: { default: { companyId: templateExamples.companyId } },
    responses: {
      default: {
        scopeCompanyId: templateExamples.companyId,
        name: "Example company",
        currency: "EUR",
        canWrite: true,
        accounts: [],
        periods: [],
      },
    },
  },
});

export type JournalDraftContextResult = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
