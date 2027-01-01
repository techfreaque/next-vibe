/**
 * Company Update API Route Definition
 * PATCH company details — requires ADMIN or OWNER role
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { companyAllowedRoles } from "@/companies/allowed-roles";

import { CompanyType, CompanyTypeOptions } from "../../enum";
import { scopedTranslation } from "./i18n";

const CompanyUpdateWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CompanyUpdateWidget })),
);

/** 5 MB as base64. */
const LOGO_MAX_BASE64 = 7_000_000;

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["companies", "[companyId]", "update"],
  title: "patch.title",
  titleShort: "patch.titleShort",
  description: "patch.description",
  category: "companies",
  subCategory: "Company Management",
  tags: ["tags.companies", "tags.update"],
  allowedRoles: companyAllowedRoles,
  icon: "building",

  options: {
    mutationOptions: {
      onSuccess: async (ctx) => {
        const [{ apiClient }, { default: getDef }, { default: compliance }] =
          await Promise.all([
            import("next-vibe/unified-ui/hooks/store"),
            import("../get/definition"),
            import("@/tax/compliance/definition"),
          ]);
        await Promise.all([
          apiClient.refetchEndpoint(getDef.GET, ctx.logger, {
            urlPathParams: { companyId: ctx.pathParams.companyId },
          }),
          apiClient.refetchEndpoint(compliance.GET, ctx.logger, {
            requestData: { companyId: ctx.pathParams.companyId },
          }),
        ]);
      },
    },
  },

  fields: customWidgetObject({
    usage: { request: "data&urlPathParams", response: true },
    render: CompanyUpdateWidget,
    children: {
      // URL path parameter
      companyId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "patch.companyId.label",
        description: "patch.companyId.description",
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),

      // Request data fields
      fields: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID_2_COLUMNS,
        usage: { request: "data" },
        children: {
          name: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "patch.name.label",
            description: "patch.name.description",
            placeholder: "patch.name.placeholder",
            schema: z.string().min(1).max(255).optional(),
          }),
          type: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.SELECT,
            label: "patch.type.label",
            description: "patch.type.description",
            placeholder: "patch.type.placeholder",
            options: CompanyTypeOptions,
            schema: z.enum(CompanyType).optional(),
          }),
          vatNumber: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "patch.vatNumber.label",
            description: "patch.vatNumber.description",
            placeholder: "patch.vatNumber.placeholder",
            schema: z
              .string()
              .max(50)
              .nullable()
              .optional()
              .transform((v) =>
                v === null ? null : v?.trim() === "" ? null : v?.trim(),
              ),
          }),
          taxId: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "patch.taxId.label",
            description: "patch.taxId.description",
            placeholder: "patch.taxId.placeholder",
            schema: z
              .string()
              .max(50)
              .nullable()
              .optional()
              .transform((v) =>
                v === null ? null : v?.trim() === "" ? null : v?.trim(),
              ),
          }),
          registrationNumber: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "patch.registrationNumber.label",
            description: "patch.registrationNumber.description",
            placeholder: "patch.registrationNumber.placeholder",
            schema: z
              .string()
              .max(50)
              .nullable()
              .optional()
              .transform((v) =>
                v === null ? null : v?.trim() === "" ? null : v?.trim(),
              ),
          }),
          country: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "patch.country.label",
            description: "patch.country.description",
            placeholder: "patch.country.placeholder",
            schema: z
              .string()
              .max(10)
              .optional()
              .transform((v) => (v?.trim() === "" ? undefined : v?.trim())),
          }),
          currency: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "patch.currency.label",
            description: "patch.currency.description",
            placeholder: "patch.currency.placeholder",
            schema: z
              .union([z.string().length(3), z.literal("")])
              .optional()
              .transform((v) => (v === "" ? undefined : v)),
          }),
          fiscalYearStart: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.NUMBER,
            label: "patch.fiscalYearStart.label",
            description: "patch.fiscalYearStart.description",
            placeholder: "patch.fiscalYearStart.placeholder",
            schema: z.coerce.number().int().min(1).max(12).optional(),
          }),
          addressLine1: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "patch.addressLine1.label",
            description: "patch.addressLine1.description",
            placeholder: "patch.addressLine1.placeholder",
            schema: z
              .string()
              .max(255)
              .nullable()
              .optional()
              .transform((v) =>
                v === null ? null : v?.trim() === "" ? null : v?.trim(),
              ),
          }),
          addressLine2: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "patch.addressLine2.label",
            description: "patch.addressLine2.description",
            placeholder: "patch.addressLine2.placeholder",
            schema: z
              .string()
              .max(255)
              .nullable()
              .optional()
              .transform((v) =>
                v === null ? null : v?.trim() === "" ? null : v?.trim(),
              ),
          }),
          postalCode: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "patch.postalCode.label",
            description: "patch.postalCode.description",
            placeholder: "patch.postalCode.placeholder",
            schema: z
              .string()
              .max(32)
              .nullable()
              .optional()
              .transform((v) =>
                v === null ? null : v?.trim() === "" ? null : v?.trim(),
              ),
          }),
          city: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "patch.city.label",
            description: "patch.city.description",
            placeholder: "patch.city.placeholder",
            schema: z
              .string()
              .max(120)
              .nullable()
              .optional()
              .transform((v) =>
                v === null ? null : v?.trim() === "" ? null : v?.trim(),
              ),
          }),
          region: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "patch.region.label",
            description: "patch.region.description",
            placeholder: "patch.region.placeholder",
            schema: z
              .string()
              .max(120)
              .nullable()
              .optional()
              .transform((v) =>
                v === null ? null : v?.trim() === "" ? null : v?.trim(),
              ),
          }),
          email: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.EMAIL,
            label: "patch.email.label",
            description: "patch.email.description",
            placeholder: "patch.email.placeholder",
            schema: z
              .union([z.email(), z.literal("")])
              .nullable()
              .optional()
              .transform((v) => (v === "" || v === null ? null : v)),
          }),
          phone: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEL,
            label: "patch.phone.label",
            description: "patch.phone.description",
            placeholder: "patch.phone.placeholder",
            schema: z
              .union([
                z.string().regex(/^\+?[\d\s\-().]{4,30}$/),
                z.literal(""),
              ])
              .nullable()
              .optional()
              .transform((v) => (v === "" || v === null ? null : v)),
          }),
          website: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.URL,
            label: "patch.website.label",
            description: "patch.website.description",
            placeholder: "patch.website.placeholder",
            schema: z
              .union([z.string().url(), z.literal("")])
              .nullable()
              .optional()
              .transform((v) => (v === "" || v === null ? null : v)),
          }),
          logo: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.FILE,
            label: "patch.logo.label",
            description: "patch.logo.description",
            accept: "image/png,image/jpeg,image/webp,image/svg+xml",
            schema: z.string().max(LOGO_MAX_BASE64).nullable().optional(),
          }),
        },
      }),

      // Response fields
      result: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "patch.response.id",
            hidden: true,
            schema: z.uuid(),
          }),
          name: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "patch.response.name",
            schema: z.string(),
          }),
        },
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "patch.errors.validation.title",
      description: "patch.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "patch.errors.unauthorized.title",
      description: "patch.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "patch.errors.forbidden.title",
      description: "patch.errors.forbidden.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "patch.errors.conflict.title",
      description: "patch.errors.conflict.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "patch.errors.server.title",
      description: "patch.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "patch.errors.unknown.title",
      description: "patch.errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "patch.errors.network.title",
      description: "patch.errors.network.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "patch.errors.notFound.title",
      description: "patch.errors.notFound.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "patch.errors.unsavedChanges.title",
      description: "patch.errors.unsavedChanges.description",
    },
  },

  successTypes: {
    title: "patch.success.title",
    description: "patch.success.description",
  },

  examples: {
    urlPathParams: {
      default: {
        companyId: "123e4567-e89b-12d3-a456-426614174000",
      },
    },
    requests: {
      default: {
        fields: {
          name: "Acme GmbH Updated",
          type: CompanyType.B2B,
          email: "new@acme.example.com",
        },
      },
    },
    responses: {
      default: {
        result: {
          id: "123e4567-e89b-12d3-a456-426614174000",
          name: "Acme GmbH Updated",
        },
      },
    },
  },
});

export type CompanyUpdateRequestOutput = typeof PATCH.types.RequestOutput;

const definitions = {
  PATCH,
} as const;
export default definitions;
