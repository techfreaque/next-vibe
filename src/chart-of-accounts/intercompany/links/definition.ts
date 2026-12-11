/**
 * Intercompany partner mapping: for each other company of the same owner,
 * which account in this company's chart holds what the partner owes ("due
 * from") and what this company owes the partner ("due to"). GET lists the
 * partners and their mapping, POST saves one.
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
  accountPickerEndpoint,
  accountRefSchema,
  companyPickerEndpoint,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_PARTNER_ID,
  EXAMPLE_PAYABLE_ID,
  EXAMPLE_RECEIVABLE_ID,
  INTERCOMPANY_LINKS_ALIAS,
  intercompanyErrorTypes,
  intercompanyRoles,
} from "../definition-shared";
import { scopedTranslation } from "../i18n";

const LinksWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.IntercompanyLinksWidget })),
);
const LinkSaveWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.IntercompanyLinkSaveWidget })),
);

export const partnerSchema = z.object({
  partnerCompanyId: z.uuid(),
  partnerName: z.string(),
  partnerCurrency: z.string(),
  receivableAccount: accountRefSchema.nullable(),
  payableAccount: accountRefSchema.nullable(),
  /** The partner has mapped this company too, so postings can be mirrored. */
  partnerLinked: z.boolean(),
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "intercompany", "links"],
  aliases: [INTERCOMPANY_LINKS_ALIAS, "intercompany-partners"],
  allowedRoles: intercompanyRoles,
  title: "links.title" as const,
  titleShort: "links.titleShort" as const,
  description: "links.description" as const,
  category: "accounting",
  subCategory: "Journal",
  icon: "link" as const,
  tags: ["tags.intercompany" as const],
  ui: { kind: "report", job: "close-month", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: LinksWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        includeInCacheKey: true,
        schema: z.uuid(),
        listEndpoint: companyPickerEndpoint,
        labelField: "name",
      }),
      companyCurrency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      partners: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "links.partners" as const,
        schema: z.array(partnerSchema),
      }),
    },
  }),
  errorTypes: intercompanyErrorTypes,
  successTypes: {
    title: "links.success" as const,
    description: "links.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        companyCurrency: "EUR",
        canManage: true,
        partners: [
          {
            partnerCompanyId: EXAMPLE_PARTNER_ID,
            partnerName: "Example Services GmbH",
            partnerCurrency: "EUR",
            receivableAccount: {
              id: EXAMPLE_RECEIVABLE_ID,
              code: "1590",
              name: "Due from Example Services",
            },
            payableAccount: {
              id: EXAMPLE_PAYABLE_ID,
              code: "3590",
              name: "Due to Example Services",
            },
            partnerLinked: true,
          },
        ],
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["chart-of-accounts", "intercompany", "links"],
  aliases: ["intercompany-link-save"],
  allowedRoles: intercompanyRoles,
  title: "linkSave.title" as const,
  titleShort: "linkSave.titleShort" as const,
  description: "linkSave.description" as const,
  category: "accounting",
  subCategory: "Journal",
  icon: "link" as const,
  tags: ["tags.intercompany" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshIntercompany } = await import("../refresh");
        await refreshIntercompany(logger);
      },
    },
  },
  fields: customWidgetObject({
    render: LinkSaveWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: companyPickerEndpoint,
        labelField: "name",
      }),
      partnerCompanyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.partnerCompanyId" as const,
        description: "fields.partnerCompanyIdHint" as const,
        schema: z.uuid(),
        listEndpoint: companyPickerEndpoint,
        labelField: "name",
      }),
      receivableAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.receivableAccountId" as const,
        description: "fields.receivableAccountIdHint" as const,
        schema: z.uuid(),
        listEndpoint: accountPickerEndpoint,
        labelField: "name",
      }),
      payableAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.payableAccountId" as const,
        description: "fields.payableAccountIdHint" as const,
        schema: z.uuid(),
        listEndpoint: accountPickerEndpoint,
        labelField: "name",
      }),
      partner: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.partnerCompanyId" as const,
        schema: partnerSchema,
      }),
    },
  }),
  errorTypes: intercompanyErrorTypes,
  successTypes: {
    title: "linkSave.success" as const,
    description: "linkSave.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        partnerCompanyId: EXAMPLE_PARTNER_ID,
        receivableAccountId: EXAMPLE_RECEIVABLE_ID,
        payableAccountId: EXAMPLE_PAYABLE_ID,
      },
    },
    responses: {
      default: {
        partner: {
          partnerCompanyId: EXAMPLE_PARTNER_ID,
          partnerName: "Example Services GmbH",
          partnerCurrency: "EUR",
          receivableAccount: {
            id: EXAMPLE_RECEIVABLE_ID,
            code: "1590",
            name: "Due from Example Services",
          },
          payableAccount: {
            id: EXAMPLE_PAYABLE_ID,
            code: "3590",
            name: "Due to Example Services",
          },
          partnerLinked: false,
        },
      },
    },
  },
});

export type IntercompanyLinksRequest = typeof GET.types.RequestOutput;
export type IntercompanyLinksResponse = typeof GET.types.ResponseOutput;
export type IntercompanyPartner = IntercompanyLinksResponse["partners"][number];
export type IntercompanyLinkSaveRequest = typeof POST.types.RequestOutput;
export type IntercompanyLinkSaveResponse = typeof POST.types.ResponseOutput;

export default { GET, POST };
