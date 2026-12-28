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
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  acquisitionFields,
  assetCompanyField,
  assetErrorTypes,
  assetIdField,
  assetRoles,
  assetStatusField,
  assetTextInput,
  assetTextOutput,
  assetWriteResult,
  assignmentFields,
  exampleAcquisition,
  exampleAssetId,
  exampleCompanyId,
  revisionField,
} from "../endpoint-fields";
import {
  AssetStatus,
  BOOK_POLICY,
  TaxVerification,
  TaxVerificationOptions,
  TaxVerificationValues,
} from "../enum";
import { scopedTranslation } from "../i18n";
import {
  acquisitionCostSchema,
  assetCurrencySchema,
  assetDateSchema,
  assetIdSchema,
} from "../schema";

const detailWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetDetailWidget })),
);
const editWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AssetEditWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["assets", "[assetId]"],
  aliases: ["assets-detail"],
  allowedRoles: assetRoles,
  title: "detail.title",
  titleShort: "detail.title",
  description: "detail.description",
  icon: "file-text",
  category: "assets",
  tags: ["list.title"],
  ui: { kind: "record", recordOf: "fixed-asset", scope: "company" },
  fields: customWidgetObject({
    render: detailWidget,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      companyId: assetCompanyField(assetIdSchema),
      assetId: assetIdField,
      id: assetTextOutput("fields.id", assetIdSchema),
      assetCompanyId: assetTextOutput("fields.companyId", assetIdSchema),
      inventoryNumber: assetTextOutput("fields.inventoryNumber", z.string()),
      name: assetTextOutput("fields.name", z.string()),
      acquisitionCost: assetTextOutput("fields.acquisitionCost", z.string()),
      currency: assetTextOutput("fields.currency", z.string()),
      acquiredOn: assetTextOutput("fields.acquiredOn", assetDateSchema),
      location: assetTextOutput("fields.location", z.string()),
      responsiblePerson: assetTextOutput(
        "fields.responsiblePerson",
        z.string(),
      ),
      status: assetStatusField,
      revision: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.number().int(),
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      commissionedOn: assetTextOutput(
        "fields.commissionedOn",
        assetDateSchema.nullable(),
      ),
      depreciationStartOn: assetTextOutput(
        "fields.depreciationStartOn",
        assetDateSchema.nullable(),
      ),
      usefulLifeMonths: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.usefulLifeMonths",
        schema: z.number().int().nullable(),
      }),
      residualValue: assetTextOutput(
        "fields.residualValue",
        z.string().nullable(),
      ),
      retiredOn: assetTextOutput(
        "fields.retiredOn",
        assetDateSchema.nullable(),
      ),
      retirementReason: assetTextOutput(
        "fields.retirementReason",
        z.string().nullable(),
      ),
      bookPolicy: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.literal(BOOK_POLICY).nullable(),
      }),
      depreciableBase: assetTextOutput(
        "fields.depreciableBase",
        z.string().nullable(),
      ),
      terminalNetBookValue: assetTextOutput(
        "fields.terminalNetBookValue",
        z.string().nullable(),
      ),
      countryProfile: assetTextOutput("fields.countryProfile", z.string()),
      taxVerification: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        label: "fields.taxVerification",
        enumOptions: TaxVerificationOptions,
        schema: z.enum(TaxVerificationValues),
      }),
      periods: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID,
          usage: { response: true },
          children: {
            periodStart: assetTextOutput("fields.periodStart", z.iso.date()),
            periodEnd: assetTextOutput("fields.periodEnd", z.iso.date()),
            fiscalYearStartOn: assetTextOutput(
              "fields.fiscalYearStartOn",
              z.iso.date(),
            ),
            depreciation: assetTextOutput("fields.depreciation", z.string()),
            accumulatedDepreciation: assetTextOutput(
              "fields.accumulatedDepreciation",
              z.string(),
            ),
            netBookValue: assetTextOutput("fields.netBookValue", z.string()),
          },
        }),
      }),
    },
  }),
  options: { formOptions: { autoSubmit: true, persistForm: false } },
  errorTypes: assetErrorTypes,
  successTypes: { title: "feedback.loaded", description: "detail.description" },
  examples: {
    urlPathParams: { default: { assetId: exampleAssetId } },
    requests: { default: { companyId: exampleCompanyId } },
    responses: {
      default: {
        ...exampleAcquisition,
        id: exampleAssetId,
        assetCompanyId: exampleCompanyId,
        bookPolicy: null,
        revision: 1,
        canManage: true,
        status: AssetStatus.ACQUIRED,
        commissionedOn: null,
        depreciationStartOn: null,
        usefulLifeMonths: null,
        residualValue: null,
        retiredOn: null,
        retirementReason: null,
        depreciableBase: null,
        terminalNetBookValue: null,
        countryProfile: "SK",
        taxVerification: TaxVerification.NEEDS_VERIFICATION,
        periods: [],
      },
    },
  },
});

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["assets", "[assetId]"],
  aliases: ["assets-edit"],
  allowedRoles: assetRoles,
  title: "edit.title",
  titleShort: "edit.title",
  description: "edit.description",
  icon: "edit",
  category: "assets",
  tags: ["list.title"],
  ui: { kind: "action", recordOf: "fixed-asset", scope: "company" },
  fields: customWidgetObject({
    render: editWidget,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      companyId: assetCompanyField(assetIdSchema),
      assetId: assetIdField,
      revision: revisionField,
      ...assignmentFields,
      inventoryNumber: acquisitionFields.inventoryNumber,
      acquisitionCost: assetTextInput(
        "fields.acquisitionCost",
        acquisitionCostSchema.optional(),
        "format.amount",
      ),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency",
        schema: assetCurrencySchema.optional(),
      }),
      acquiredOn: assetTextInput(
        "fields.acquiredOn",
        assetDateSchema.optional(),
      ),
      id: assetWriteResult,
    },
  }),
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger, requestData, pathParams }) => {
        const { refreshAssetViews } = await import("../cache");
        await refreshAssetViews(
          logger,
          requestData.companyId,
          pathParams.assetId,
        );
      },
    },
  },
  errorTypes: assetErrorTypes,
  successTypes: { title: "feedback.done", description: "edit.title" },
  examples: {
    urlPathParams: { default: { assetId: exampleAssetId } },
    requests: {
      default: {
        companyId: exampleCompanyId,
        revision: 1,
        ...exampleAcquisition,
      },
    },
    responses: { default: { id: exampleAssetId } },
  },
});

export type AssetDetailResponse = typeof GET.types.ResponseOutput;
export type AssetEditRequest = typeof PATCH.types.RequestOutput;

const definitions = { GET, PATCH } as const;
export default definitions;
