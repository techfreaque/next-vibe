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

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import {
  VehicleFuelDB,
  VehicleFuelOptions,
  VehicleOwnership,
  VehicleOwnershipDB,
  VehicleOwnershipOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { readingSchema } from "../logbook/shared/drive-fields";
import {
  EXAMPLE_COMPANY_ID,
  EXAMPLE_VEHICLE_ID,
  REQUIRED_MARK,
  travelAllowedRoles,
  travelErrorTypes,
} from "../shared/endpoint-basics";

const FleetVehicleWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.FleetVehicleWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["expenses", "travel", "vehicles"],
  aliases: ["fleet-vehicle"],
  allowedRoles: travelAllowedRoles,
  title: "vehicle.title" as const,
  titleShort: "vehicle.titleShort" as const,
  description: "vehicle.description" as const,
  category: "expenses",
  subCategory: "Expenses: Travel" as const,
  icon: "wrench" as const,
  tags: ["tags.fleet" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ responseData, logger }) => {
        const [{ apiClient }, { markJustSaved }] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("next-vibe/unified-ui/hooks/use-just-saved"),
        ]);
        markJustSaved(responseData.id);
        const { default: logbook } = await import("../logbook/list/definition");
        await apiClient.refetchEndpointVariants(logbook.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: FleetVehicleWidgetLazy,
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
      /** The car to change; without it a new one is added. */
      vehicleId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.vehicleId" as const,
        schema: z.uuid().optional(),
      }),
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        theme: REQUIRED_MARK,
        fieldType: FieldDataType.TEXT,
        label: "fields.name" as const,
        schema: z.string().trim().min(2).max(120),
      }),
      plate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        theme: REQUIRED_MARK,
        fieldType: FieldDataType.TEXT,
        label: "fields.plate" as const,
        schema: z.string().trim().min(2).max(20),
      }),
      ownership: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        theme: REQUIRED_MARK,
        fieldType: FieldDataType.SELECT,
        label: "fields.ownership" as const,
        options: VehicleOwnershipOptions,
        schema: z.enum(VehicleOwnershipDB).default(VehicleOwnership.BOUGHT),
      }),
      /** Required for a new car; one from before this field may have none. */
      firstOdometer: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        theme: REQUIRED_MARK,
        fieldType: FieldDataType.INT,
        label: "fields.firstOdometer" as const,
        description: "fields.firstOdometerHelp" as const,
        schema: readingSchema.optional(),
      }),
      firstOdometerOn: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.firstOdometerOn" as const,
        schema: accountingDateSchema.optional(),
      }),
      assetId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.assetId" as const,
        description: "fields.assetIdHelp" as const,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/assets/list/definition")).default.GET,
        labelField: "name",
      }),
      fuel: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.fuel" as const,
        options: VehicleFuelOptions,
        schema: z.enum(VehicleFuelDB).optional(),
      }),
      powerKw: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.powerKw" as const,
        schema: z.coerce.number().int().min(1).max(2000).optional(),
      }),
      engineCc: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.engineCc" as const,
        schema: z.coerce.number().int().min(1).max(20_000).optional(),
      }),
      firstRegistration: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.firstRegistration" as const,
        schema: accountingDateSchema.optional(),
      }),
      annualTaxBase: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.annualTaxBase" as const,
        description: "fields.annualTaxBaseHelp" as const,
        schema: z.coerce.number().min(0).max(1_000_000).optional(),
      }),
      businessUseFrom: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.businessUseFrom" as const,
        schema: accountingDateSchema.optional(),
      }),
      businessUseTo: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.businessUseTo" as const,
        schema: accountingDateSchema.optional(),
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      vehicleName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.vehicleName" as const,
        schema: z.string(),
      }),
      savedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.savedAt" as const,
        schema: z.string(),
      }),
    },
  }),
  errorTypes: travelErrorTypes,
  successTypes: {
    title: "vehicle.success" as const,
    description: "vehicle.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        name: "Škoda Octavia",
        plate: "BA-123AB",
        ownership: VehicleOwnership.LEASED,
        firstOdometer: 12_400,
        firstOdometerOn: new Date("2026-03-01"),
      },
    },
    responses: {
      default: {
        id: EXAMPLE_VEHICLE_ID,
        vehicleName: "Škoda Octavia",
        savedAt: "2026-03-01T10:00:00.000Z",
      },
    },
  },
});

export type FleetVehicleRequest = typeof POST.types.RequestOutput;
export type FleetVehicleResponse = typeof POST.types.ResponseOutput;

export default { POST };
