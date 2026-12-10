import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  objectOptionalField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  assetRoles,
  exampleAssetId,
  exampleCompanyId,
} from "../endpoint-fields";
import {
  assetAmountSchema,
  assetCurrencySchema,
  assetDateSchema,
  assetIdSchema,
} from "../schema";
import { scopedTranslation } from "./i18n";
import { blockerCodes, bookMonthSchema, tokenSchema } from "./model";

const ReviewWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DepreciationReviewWidget })),
);
const ConfirmWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DepreciationConfirmWidget })),
);

const companyId = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  label: "company",
  schema: assetIdSchema,
  includeInCacheKey: true,
  listEndpoint: async () =>
    (await import("@/companies/list/definition")).default.GET,
  labelField: "name",
});
const assetId = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  label: "asset",
  schema: assetIdSchema,
  includeInCacheKey: true,
  listEndpoint: async (): Promise<CreateApiEndpointAny> =>
    (await import("../list/definition")).default.GET,
  labelField: "name",
});
const month = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TEXT,
  label: "month",
  description: "monthHelp",
  schema: bookMonthSchema,
  includeInCacheKey: true,
});

type Key = (typeof scopedTranslation)["ScopedTranslationKey"];
type ResponseText<K extends Key, T extends z.ZodType> = {
  type: WidgetType.TEXT;
  label: K;
  schema: T;
  usage: { response: true };
  schemaType: "primitive";
};
function output<K extends Key, T extends z.ZodType>(
  label: K,
  schema: T,
): ResponseText<K, T> {
  return responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label,
    schema,
  });
}

const charge = objectOptionalField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.GRID,
  usage: { response: true },
  children: {
    from: output("from", assetDateSchema),
    through: output("through", assetDateSchema),
    amount: output("amount", assetAmountSchema),
    currency: output("currency", assetCurrencySchema),
    debit: output("debit", z.string()),
    credit: output("credit", z.string()),
    approvalReference: output("approvalReference", z.string()),
  },
});
const receiptFields = {
  amount: output("receiptAmount", assetAmountSchema),
  currency: output("currency", assetCurrencySchema),
  reversed: output("reversed", z.boolean()),
  entries: responseArrayField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    child: objectField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      layoutType: LayoutType.GRID,
      usage: { response: true },
      children: {
        entryId: output("journal", assetIdSchema),
        entryNumber: output("journal", z.string()),
        date: output("bookingDate", assetDateSchema),
      },
    }),
  }),
};

const errors = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation",
    description: "errors.validation",
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.signIn",
    description: "errors.signIn",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden",
    description: "errors.forbidden",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound",
    description: "errors.notFound",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.stale",
    description: "errors.stale",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server",
    description: "errors.server",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network",
    description: "errors.network",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.server",
    description: "errors.server",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsaved",
    description: "errors.unsaved",
  },
} as const;

const path = ["assets", "post-depreciation"] as const;
const exampleScope = {
  companyId: exampleCompanyId,
  assetId: exampleAssetId,
  month: "2026-01",
};
const exampleToken = "f".repeat(64);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path,
  aliases: ["assets-depreciation-review"],
  allowedRoles: assetRoles,
  ui: { kind: "report", scope: "company" },
  title: "title",
  titleShort: "title",
  description: "description",
  category: "assets",
  icon: "scale",
  tags: ["title"],
  fields: customWidgetObject({
    usage: { request: "data", response: true },
    render: ReviewWidget,
    children: {
      companyId,
      assetId,
      month,
      companyScope: { ...output("company", assetIdSchema), hidden: true },
      assetScope: { ...output("asset", assetIdSchema), hidden: true },
      assetName: output("asset", z.string()),
      inventoryNumber: output("asset", z.string()),
      monthScope: output("month", bookMonthSchema),
      bookingDate: output("bookingDate", assetDateSchema),
      charge,
      blocker: output("blocked", z.enum(blockerCodes).nullable()),
      previewToken: output("token", tokenSchema.nullable()),
      receipt: objectOptionalField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID,
        usage: { response: true },
        children: receiptFields,
      }),
    },
  }),
  options: { formOptions: { persistForm: false } },
  errorTypes: errors,
  successTypes: { title: "title", description: "description" },
  examples: {
    requests: { default: exampleScope },
    responses: {
      default: {
        companyScope: exampleCompanyId,
        assetScope: exampleAssetId,
        assetName: "Workshop drill",
        inventoryNumber: "FA-001",
        monthScope: "2026-01",
        bookingDate: "2026-01-31",
        charge: {
          from: "2026-01-05",
          through: "2026-01-31",
          amount: "28.3400",
          currency: "EUR",
          debit: "551",
          credit: "082",
          approvalReference: "FA-001/BOOK-2026",
        },
        blocker: null,
        previewToken: exampleToken,
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path,
  aliases: ["assets-depreciation-post"],
  allowedRoles: [
    ...assetRoles,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ] as const,
  ui: { kind: "action", scope: "company" },
  requiresConfirmation: true,
  title: "post",
  titleShort: "post",
  description: "confirmHelp",
  category: "assets",
  icon: "lock",
  tags: ["title"],
  fields: customWidgetObject({
    usage: { request: "data", response: true },
    render: ConfirmWidget,
    children: {
      companyId: { ...companyId, hidden: true },
      assetId: { ...assetId, hidden: true },
      month: { ...month, hidden: true },
      previewToken: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "token",
        hidden: true,
        schema: tokenSchema,
      }),
      confirm: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "confirm",
        schema: z.boolean().refine((value) => value),
      }),
      ...receiptFields,
    },
  }),
  options: { formOptions: { persistForm: false } },
  errorTypes: errors,
  successTypes: { title: "posted", description: "receipt" },
  examples: {
    requests: {
      default: { ...exampleScope, previewToken: exampleToken, confirm: true },
    },
    responses: {
      default: {
        amount: "28.3400",
        currency: "EUR",
        reversed: false,
        entries: [
          {
            entryId: "00000000-0000-4000-8000-000000000003",
            entryNumber: "JE-2026-0001",
            date: "2026-01-31",
          },
        ],
      },
    },
  },
});

export type DepreciationScope = typeof GET.types.RequestOutput;
export type DepreciationPreview = typeof GET.types.ResponseOutput;
export type DepreciationConfirm = typeof POST.types.RequestOutput;
export type DepreciationReceipt = typeof POST.types.ResponseOutput;

const definitions = { GET, POST } as const;
export default definitions;
