/**
 * Company Get API Route Definition
 * Returns company details for a member of that company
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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { companyAllowedRoles } from "@/companies/allowed-roles";

import { CompanyType, CompanyTypeOptions } from "../../enum";
import { COMPANY_GET_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const CompanyGetWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CompanyGetWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["companies", "[companyId]", "get"],
  // Without one the address bar shows the route with its placeholder.
  aliases: [COMPANY_GET_ALIAS],
  title: "get.title",
  titleShort: "get.titleShort",
  description: "get.description",
  category: "companies",
  subCategory: "Company Management",
  tags: ["tags.companies", "tags.get"],
  allowedRoles: companyAllowedRoles,
  icon: "building",

  fields: customWidgetObject({
    usage: { request: "urlPathParams", response: true },
    render: CompanyGetWidget,
    children: {
      companyId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "get.companyId.label",
        description: "get.companyId.description",
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),

      // Response
      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      name: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.string(),
      }),
      type: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        enumOptions: CompanyTypeOptions,
        schema: z.enum(CompanyType),
      }),
      nextInvoiceSequence: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.widget.nextInvoiceSequence",
        schema: z.number().int().positive().nullable().optional(),
      }),
      vatNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.string().nullable(),
      }),
      taxId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.string().nullable(),
      }),
      registrationNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.string().nullable().optional(),
      }),
      fiscalYearStart: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.number().int().min(1).max(12).nullable().optional(),
      }),
      address: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.widget.address",
        schema: z.string().nullable().optional(),
      }),
      addressLine1: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string().nullable().optional(),
      }),
      addressLine2: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string().nullable().optional(),
      }),
      city: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string().nullable().optional(),
      }),
      region: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string().nullable().optional(),
      }),
      postalCode: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string().nullable().optional(),
      }),
      memberCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.widget.activeMembers",
        schema: z.number().int().nonnegative().optional(),
      }),
      country: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.string().nullable(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.string().nullable(),
      }),
      email: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.string().nullable(),
      }),
      phone: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.string().nullable(),
      }),
      website: responseField(scopedTranslation, {
        type: WidgetType.LINK,
        schema: z.string().nullable(),
      }),
      logoUrl: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string().nullable(),
      }),
      isActive: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: z.boolean(),
      }),
      createdAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.DATETIME,
        schema: z.coerce.date(),
      }),
      updatedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.DATETIME,
        schema: z.coerce.date(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "get.errors.validation.title",
      description: "get.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title",
      description: "get.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title",
      description: "get.errors.forbidden.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title",
      description: "get.errors.conflict.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title",
      description: "get.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title",
      description: "get.errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title",
      description: "get.errors.network.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title",
      description: "get.errors.notFound.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title",
      description: "get.errors.unsavedChanges.description",
    },
  },

  successTypes: {
    title: "get.success.title",
    description: "get.success.description",
  },

  examples: {
    urlPathParams: {
      default: {
        companyId: "123e4567-e89b-12d3-a456-426614174000",
      },
    },
    responses: {
      default: {
        id: "123e4567-e89b-12d3-a456-426614174000",
        name: "Acme GmbH",
        type: CompanyType.B2B,
        vatNumber: "DE123456789",
        taxId: null,
        country: "DE",
        currency: "EUR",
        email: "contact@acme.example.com",
        phone: "+49 30 1234567",
        website: "https://acme.example.com",
        logoUrl: null,
        isActive: true,
        createdAt: new Date("2024-01-01T00:00:00.000Z"),
        updatedAt: new Date("2024-01-01T00:00:00.000Z"),
      },
    },
  },
});

export type CompanyGetRequestOutput = typeof GET.types.RequestOutput;
export type CompanyGetResponseOutput = typeof GET.types.ResponseOutput;

const definitions = {
  GET,
} as const;
export default definitions;
