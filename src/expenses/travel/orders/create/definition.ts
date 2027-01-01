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
import { tripRequestFields } from "../shared/trip-request-fields";

const TravelOrderCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TravelOrderCreateWidget })),
);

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
      ...tripRequestFields,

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
