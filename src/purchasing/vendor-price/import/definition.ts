/**
 * DATANORM Import
 * POST: a wholesaler's DATANORM files into products and that supplier's
 * prices. Without `enter` it only shows what would happen.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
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
  VENDOR_PRICE_EXAMPLE_IDS,
  vendorPriceAllowedRoles,
  vendorPriceErrorTypes,
} from "../definition-shared";
import { vendorPriceVendorField } from "../fields";
import { scopedTranslation, type VendorPriceTranslationKey } from "../i18n";
import { datanormFileSchema, importRowSchema, MAX_IMPORT_FILES } from "./model";

const ImportWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DatanormImportWidget })),
);

function output<
  TKey extends VendorPriceTranslationKey,
  TSchema extends z.ZodType,
>(
  label: TKey,
  schema: TSchema,
): {
  type: WidgetType.TEXT;
  label: TKey;
  schema: TSchema;
  schemaType: "primitive";
  usage: { response: true };
} {
  return responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label,
    schema,
  });
}

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["purchasing", "vendor-price", "import"],
  aliases: ["datanorm-import"],
  title: "datanorm.title" as const,
  titleShort: "datanorm.titleShort" as const,
  description: "datanorm.description" as const,
  category: "purchasing",
  subCategory: "Purchasing: Vendors",
  icon: "upload" as const,
  tags: ["tags.purchasing" as const, "tags.vendorPrice" as const],
  allowedRoles: vendorPriceAllowedRoles,
  ui: {
    kind: "action",
    job: "pay-bills",
    recordOf: "vendor-price",
    scope: "company",
  },

  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async (data) => {
        if (data.responseData.entered) {
          const { refreshVendorPrices } = await import("../cache");
          await refreshVendorPrices(data.logger);
        }
      },
    },
  },

  fields: customWidgetObject({
    render: ImportWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
        label: "fields.companyId.label" as const,
        description: "fields.companyId.description" as const,
        placeholder: "fields.companyId.placeholder" as const,
        columns: 12,
        schema: z.uuid().optional(),
      }),
      vendorId: vendorPriceVendorField,
      files: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "datanorm.files.label" as const,
        description: "datanorm.files.description" as const,
        schema: z.array(datanormFileSchema).min(1).max(MAX_IMPORT_FILES),
      }),
      /** False only reads the files and shows what would change. */
      enter: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "datanorm.enter" as const,
        schema: z.boolean().default(false),
      }),

      entered: output("datanorm.entered", z.boolean()),
      version: output("datanorm.version", z.number().int()),
      currency: output("fields.currency.label", z.string()),
      articleCount: output("datanorm.articles", z.number().int()),
      newCount: output("datanorm.changeNew", z.number().int()),
      updatedCount: output("datanorm.changePrice", z.number().int()),
      unchangedCount: output("datanorm.changeSame", z.number().int()),
      archivedCount: output("datanorm.changeArchived", z.number().int()),
      tierCount: output("datanorm.tiers", z.number().int()),
      renumberedCount: output("datanorm.changeNumber", z.number().int()),
      /** Character sets read, empty where the files are plain ASCII. */
      charsets: output(
        "datanorm.charset",
        z.array(z.enum(["utf8", "windows1252", "dos"])),
      ),
      categoryCount: output("datanorm.categories", z.number().int()),
      /** Price lines for articles this supplier has not sent before. */
      unknownCount: output("datanorm.unknown", z.number().int()),
      withoutPriceCount: output("datanorm.withoutPrice", z.number().int()),
      withoutListPriceCount: output(
        "datanorm.withoutListPrice",
        z.number().int(),
      ),
      withoutDiscountCount: output(
        "datanorm.withoutDiscount",
        z.number().int(),
      ),
      missingDiscountGroups: output(
        "datanorm.missingGroups",
        z.array(z.string()),
      ),
      unreadableCount: output("datanorm.unreadable", z.number().int()),
      unreadable: output("datanorm.unreadable", z.array(z.string())),
      rows: output("datanorm.articles", z.array(importRowSchema)),
    },
  }),

  errorTypes: vendorPriceErrorTypes,

  successTypes: {
    title: "datanorm.success.title" as const,
    description: "datanorm.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: VENDOR_PRICE_EXAMPLE_IDS.company,
        vendorId: VENDOR_PRICE_EXAMPLE_IDS.vendor,
        files: [{ filename: "DATANORM.001", file: "VjswNTA=" }],
        enter: false,
      },
    },
    responses: {
      default: {
        entered: false,
        version: 5,
        currency: "EUR",
        articleCount: 1,
        newCount: 1,
        updatedCount: 0,
        unchangedCount: 0,
        archivedCount: 0,
        tierCount: 0,
        renumberedCount: 0,
        charsets: ["dos"],
        categoryCount: 0,
        unknownCount: 0,
        withoutPriceCount: 0,
        withoutListPriceCount: 1,
        withoutDiscountCount: 0,
        missingDiscountGroups: [],
        unreadableCount: 0,
        unreadable: [],
        rows: [
          {
            number: "2TOP",
            oldNumber: null,
            name: "OMEGA UDOs 330 TopGrip 1,5m x 30 m",
            unit: "MTK",
            listPrice: null,
            price: 8.94,
            change: "changeNew",
          },
        ],
      },
    },
  },
});

export type DatanormImportRequestOutput = typeof POST.types.RequestOutput;
export type DatanormImportResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
