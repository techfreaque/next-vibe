/**
 * Non-profit settings: mark the company as keeping non-profit books and
 * assign an accounting dimension to an activity sphere of its country
 * profile. Bookings without a sphere dimension belong to the first sphere.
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

import { accountingAllowedRoles } from "../../shared/allowed-roles";
import {
  EXAMPLE_COMPANY_ID,
  EXAMPLE_DIMENSION_ID,
  nonprofitErrorTypes,
} from "../definition-shared";
import { NonprofitSphereDB, NonprofitSphereOptions } from "../enum";
import { scopedTranslation } from "../i18n";

const NonprofitSettingsWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.NonprofitSettingsWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["chart-of-accounts", "nonprofit", "settings"],
  aliases: ["nonprofit-settings", "coa-nonprofit-settings"],
  allowedRoles: accountingAllowedRoles,
  title: "settings.title" as const,
  titleShort: "settings.titleShort" as const,
  description: "settings.description" as const,
  category: "accounting",
  subCategory: "Ledger" as const,
  icon: "heart" as const,
  tags: ["tags.accounting" as const, "tags.nonprofit" as const],
  ui: { kind: "action", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: NonprofitSettingsWidgetLazy,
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
      isNonprofit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.isNonprofit" as const,
        description: "fields.isNonprofitHelp" as const,
        schema: z.boolean().default(true),
      }),
      sphere: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.sphere" as const,
        description: "fields.sphereHelp" as const,
        options: NonprofitSphereOptions,
        schema: z.enum(NonprofitSphereDB).optional(),
      }),
      dimensionId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.dimensionId" as const,
        description: "fields.dimensionHelp" as const,
        listEndpoint: async () =>
          (await import("../../dimensions/manage/definition")).default.GET,
        labelField: "name",
        schema: z.uuid().optional(),
      }),

      country: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.country" as const,
        schema: z.string(),
      }),
      isNonprofitResponse: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.isNonprofit" as const,
        schema: z.boolean(),
      }),
      legalBasis: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.legalBasis" as const,
        schema: z.array(z.string()),
      }),
      sphereDimensions: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.sphereDimensions" as const,
        schema: z.array(
          z.object({
            sphere: z.enum(NonprofitSphereDB),
            dimensionId: z.uuid().nullable(),
            dimensionName: z.string().nullable(),
            isDefault: z.boolean(),
            taxable: z.boolean(),
          }),
        ),
      }),
    },
  }),
  errorTypes: nonprofitErrorTypes,
  successTypes: {
    title: "settings.success" as const,
    description: "settings.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        isNonprofit: true,
        sphere: "enums.sphere.business",
        dimensionId: EXAMPLE_DIMENSION_ID,
      },
    },
    responses: {
      default: {
        country: "SK",
        isNonprofitResponse: true,
        legalBasis: ["SK Act 431/2002 Coll. on accounting"],
        sphereDimensions: [
          {
            sphere: "enums.sphere.main",
            dimensionId: null,
            dimensionName: null,
            isDefault: true,
            taxable: false,
          },
          {
            sphere: "enums.sphere.business",
            dimensionId: EXAMPLE_DIMENSION_ID,
            dimensionName: "Shop",
            isDefault: false,
            taxable: true,
          },
        ],
      },
    },
  },
});

export type NonprofitSettingsRequest = typeof POST.types.RequestOutput;
export type NonprofitSettingsResponse = typeof POST.types.ResponseOutput;

export default { POST };
