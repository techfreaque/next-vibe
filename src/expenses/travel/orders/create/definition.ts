import { dateSchema } from "next-vibe/core/definition/common.schema";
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

import { TravelTransportDB, TravelTransportOptions } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  EXAMPLE_COMPANY_ID,
  travelAllowedRoles,
  travelErrorTypes,
} from "../../shared/endpoint-basics";
import {
  EXAMPLE_ORDER_VIEW,
  perDiemDaySchema,
  travelOrderViewSchema,
} from "../shared/order-fields";

const TravelOrderCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TravelOrderCreateWidget })),
);

const countrySchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z]{2}$/)
  .transform((value) => value.toUpperCase());

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["expenses", "travel", "orders", "create"],
  aliases: ["travel-order-create"],
  allowedRoles: travelAllowedRoles,
  title: "create.title" as const,
  titleShort: "create.titleShort" as const,
  description: "create.description" as const,
  category: "expenses",
  subCategory: "Expenses: Travel" as const,
  icon: "plus" as const,
  tags: ["tags.travel" as const],
  ui: { kind: "action", recordOf: "travel-order", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshTravelOrders } = await import("../shared/refresh");
        await refreshTravelOrders(data.logger, data.responseData.order.id);
      },
    },
  },
  fields: customWidgetObject({
    render: TravelOrderCreateWidgetLazy,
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
      employeeId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.employeeId" as const,
        description: "fields.employeeIdHelp" as const,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/hr/employee/list/definition")).default.GET,
        labelField: "name",
      }),
      purpose: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.purpose" as const,
        schema: z.string().trim().min(2).max(500),
      }),
      destination: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.destination" as const,
        schema: z.string().trim().min(2).max(200),
      }),
      destinationCountry: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.COUNTRY_SELECT,
        label: "fields.destinationCountry" as const,
        description: "fields.destinationCountryHelp" as const,
        schema: countrySchema,
      }),
      departAt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATETIME,
        label: "fields.departAt" as const,
        schema: dateSchema,
      }),
      returnAt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATETIME,
        label: "fields.returnAt" as const,
        schema: dateSchema,
      }),
      transport: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.transport" as const,
        options: TravelTransportOptions,
        schema: z.enum(TravelTransportDB),
      }),
      vehicleAssetId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.vehicleAssetId" as const,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/assets/list/definition")).default.GET,
        labelField: "name",
      }),
      distanceKm: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.distanceKm" as const,
        schema: z.coerce.number().int().min(0).max(100_000).default(0),
      }),
      breakfasts: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.breakfasts" as const,
        description: "fields.mealsHelp" as const,
        schema: z.coerce.number().int().min(0).max(366).default(0),
      }),
      lunches: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.lunches" as const,
        schema: z.coerce.number().int().min(0).max(366).default(0),
      }),
      dinners: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.dinners" as const,
        schema: z.coerce.number().int().min(0).max(366).default(0),
      }),
      foreignDailyRate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.foreignDailyRate" as const,
        description: "fields.foreignDailyRateHelp" as const,
        schema: z.coerce.number().min(0).max(10_000).optional(),
      }),
      advance: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.advance" as const,
        schema: z.coerce.number().min(0).max(1_000_000).default(0),
      }),

      order: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.orderNumber" as const,
        schema: travelOrderViewSchema,
      }),
      days: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.days" as const,
        schema: z.array(perDiemDaySchema),
      }),
      profileId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.profileId" as const,
        schema: z.string(),
      }),
      legalBasis: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.legalBasis" as const,
        schema: z.string(),
      }),
    },
  }),
  errorTypes: travelErrorTypes,
  successTypes: {
    title: "create.success" as const,
    description: "create.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        purpose: "Customer workshop",
        destination: "Vienna",
        destinationCountry: "AT",
        departAt: new Date("2026-03-10T07:00:00.000Z"),
        returnAt: new Date("2026-03-10T19:30:00.000Z"),
        transport: "enums.transport.privateCar",
        distanceKm: 160,
        foreignDailyRate: 45,
      },
    },
    responses: {
      default: {
        order: EXAMPLE_ORDER_VIEW,
        days: [
          {
            day: "2026-03-10",
            hours: 12.5,
            allowanceCents: 3420,
            mealCutCents: 0,
            amountCents: 3420,
          },
        ],
        profileId: "SK_TRAVEL_DRAFT_2026",
        legalBasis: "Zákon 283/2002 Z. z. § 5, § 7; opatrenie MPSVR",
      },
    },
  },
});

export type TravelOrderCreateRequest = typeof POST.types.RequestOutput;
export type TravelOrderCreateResponse = typeof POST.types.ResponseOutput;

export default { POST };
